import { Client, Vehicle, ServiceRecord, MaintenanceReminder, WorkshopSettings, ReminderStatus } from '../types';

/**
 * Normaliza e formata número de telefone brasileiro para padrão WhatsApp
 * Ex: (11) 98888-7777 ou 11988887777 -> 5511988887777
 */
export function formatWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  return `55${digits}`;
}

/**
 * Calcula a taxa diária de rodagem estimada do veículo com base no histórico
 */
export function calculateVehicleDailyKm(
  currentKm: number,
  services: ServiceRecord[],
  defaultDailyKm: number = 35
): number {
  if (!services || services.length === 0) {
    return defaultDailyKm;
  }

  // Ordena serviços por data descendente
  const sorted = [...services].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sorted.length >= 2) {
    const latest = sorted[0];
    const previous = sorted[1];
    const diffKm = latest.kmAtService - previous.kmAtService;
    const diffDays = Math.max(
      1,
      Math.round((new Date(latest.date).getTime() - new Date(previous.date).getTime()) / (1000 * 60 * 60 * 24))
    );
    if (diffKm > 0 && diffDays > 0) {
      const rate = diffKm / diffDays;
      // Filtra valores anômalos (entre 5km e 300km por dia)
      if (rate >= 5 && rate <= 300) {
        return Math.round(rate);
      }
    }
  }

  // Se tem apenas 1 serviço e o KM atual é maior
  if (sorted.length === 1) {
    const latest = sorted[0];
    const diffKm = currentKm - latest.kmAtService;
    const diffDays = Math.max(
      1,
      Math.round((Date.now() - new Date(latest.date).getTime()) / (1000 * 60 * 60 * 24))
    );
    if (diffKm > 0 && diffDays > 0) {
      const rate = diffKm / diffDays;
      if (rate >= 5 && rate <= 300) {
        return Math.round(rate);
      }
    }
  }

  return defaultDailyKm;
}

/**
 * Calcula a data estimada de vencimento cruzando tempo (meses) e quilometragem
 * A data de retorno é a MENOR entre o limite de calendário e o limite de KM
 */
export function calculateEstimatedDueDate(
  serviceDateStr: string,
  serviceKm: number,
  targetKm: number | undefined,
  intervalMonths: number,
  dailyKm: number
): { calendarDate: string; estimatedDate: string; isKmDrivenEarlier: boolean } {
  const serviceDate = new Date(serviceDateStr + 'T12:00:00');

  // Limite por calendário (Ex: +6 meses)
  const calendarDueDate = new Date(serviceDate);
  calendarDueDate.setMonth(calendarDueDate.getMonth() + intervalMonths);
  const calendarDateStr = calendarDueDate.toISOString().split('T')[0];

  // Se não tem KM alvo, vale apenas o calendário
  if (!targetKm || targetKm <= serviceKm || dailyKm <= 0) {
    return {
      calendarDate: calendarDateStr,
      estimatedDate: calendarDateStr,
      isKmDrivenEarlier: false,
    };
  }

  // Dias até atingir a KM prevista
  const kmDelta = targetKm - serviceKm;
  const daysUntilKm = Math.round(kmDelta / dailyKm);
  const kmDueDate = new Date(serviceDate);
  kmDueDate.setDate(kmDueDate.getDate() + daysUntilKm);
  const kmDateStr = kmDueDate.toISOString().split('T')[0];

  // A data estimada de retorno é a que vencer primeiro
  const isKmEarlier = kmDueDate.getTime() < calendarDueDate.getTime();
  const estimatedDateStr = isKmEarlier ? kmDateStr : calendarDateStr;

  return {
    calendarDate: calendarDateStr,
    estimatedDate: estimatedDateStr,
    isKmDrivenEarlier: isKmEarlier,
  };
}

/**
 * Calcula os dias restantes até a data estimada e avalia o status
 */
export function evaluateReminderStatus(
  reminder: MaintenanceReminder,
  vehicleCurrentKm: number
): { status: ReminderStatus; daysRemaining: number; kmRemaining?: number } {
  if (reminder.status === 'completed' || reminder.status === 'contacted') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(reminder.estimatedDueDate + 'T00:00:00');
    const days = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return { status: reminder.status, daysRemaining: days };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(reminder.estimatedDueDate + 'T00:00:00');
  const daysRemaining = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let kmRemaining: number | undefined;
  if (reminder.targetKm) {
    kmRemaining = reminder.targetKm - vehicleCurrentKm;
  }

  // Critérios de atraso: dias negativos OU KM ultrapassado
  if (daysRemaining < 0 || (kmRemaining !== undefined && kmRemaining <= 0)) {
    return { status: 'overdue', daysRemaining, kmRemaining };
  }

  // Critérios de vencendo em breve: faltam 30 dias ou menos OU faltam menos de 1.000 km
  if (daysRemaining <= 30 || (kmRemaining !== undefined && kmRemaining <= 1000)) {
    return { status: 'due_soon', daysRemaining, kmRemaining };
  }

  return { status: 'pending', daysRemaining, kmRemaining };
}

/**
 * Gera mensagem personalizada para WhatsApp
 */
export type WhatsAppTemplateType = 'friendly' | 'preventive' | 'post_service' | 'prontuario';

export function generateWhatsAppMessage(
  type: WhatsAppTemplateType,
  client: Client,
  vehicle: Vehicle,
  reminder?: MaintenanceReminder,
  settings?: WorkshopSettings
): string {
  const workshopName = settings?.workshopName || 'Oficina Mecânica';
  const mechanicName = settings?.mechanicName || 'Equipe';
  const firstName = client.name.split(' ')[0] || client.name;
  const carInfo = `${vehicle.brand} ${vehicle.model} (Placa ${vehicle.plate})`;
  const dueDateFormatted = reminder
    ? new Date(reminder.estimatedDueDate + 'T12:00:00').toLocaleDateString('pt-BR')
    : '';

  switch (type) {
    case 'friendly':
      return (
        `Olá, *${firstName}*! Tudo bem? Aqui é o *${mechanicName}* da *${workshopName}*.\n\n` +
        `Passando para lembrar que, pela nossa estimativa de rodagem do seu *${carInfo}*, está chegando o momento da revisão preventiva:\n` +
        `🔧 *Serviço previsto:* ${reminder?.title || 'Revisão periódica'}\n` +
        `📅 *Previsão de retorno:* aproximadamente em *${dueDateFormatted}*\n\n` +
        `Fazer a revisão no prazo evita desgaste prematuro e previne surpresas no bolso. Deseja que eu reserve um horário para você esta semana?`
      );

    case 'preventive':
      return (
        `⚠️ *Aviso de Revisão Preventiva*\n\n` +
        `Olá, *${firstName}*! Aqui é da *${workshopName}*.\n\n` +
        `Verificamos no prontuário do seu *${carInfo}* que o item *${reminder?.title || 'Revisão essencial'}* está atingindo a quilometragem recomendada para troca/inspeção.\n\n` +
        `Rodar além do limite pode colocar em risco a segurança e a integridade de outros componentes.\n\n` +
        `Podemos agendar a sua revisão para os próximos dias? Responda aqui para garantir sua vaga!`
      );

    case 'post_service':
      return (
        `Olá, *${firstName}*! Agradecemos pela confiança em trazer seu *${carInfo}* na *${workshopName}*! 🚗💨\n\n` +
        `O serviço foi concluído com sucesso e o prontuário digital do seu carro já está atualizado com as peças e garantias registradas.\n\n` +
        `Qualquer dúvida ou barulho diferente, estamos à disposição. Um abraço e boa viagem!`
      );

    case 'prontuario':
      return (
        `Olá, *${firstName}*! Segue o comprovante do *Prontuário Digital de Manutenção* do seu *${carInfo}* realizado na *${workshopName}*.\n\n` +
        `Você pode guardar este registro para acompanhar o histórico e valorizar seu veículo na revenda!\n\n` +
        `Obrigado pela preferência e conte sempre com o *${mechanicName}*.`
      );
  }
}

/**
 * Cria a URL universal do WhatsApp
 */
export function buildWhatsAppLink(phone: string, text: string): string {
  const cleanPhone = formatWhatsAppPhone(phone);
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}
