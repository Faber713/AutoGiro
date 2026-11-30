import React from 'react';
import {
  X,
  Printer,
  Calendar,
  Gauge,
  ShieldCheck,
  Wrench,
  User,
  MessageCircle
} from 'lucide-react';
import { Vehicle, Client, ServiceRecord, MaintenanceReminder, WorkshopSettings } from '../types';
import { PlateBadge } from './PlateBadge';
import { buildWhatsAppLink, generateWhatsAppMessage } from '../services/predictiveEngine';

interface DigitalRecordModalProps {
  vehicle: Vehicle;
  client?: Client;
  services: ServiceRecord[];
  reminders: MaintenanceReminder[];
  settings: WorkshopSettings;
  onClose: () => void;
}

/**
 * Gera um documento HTML autônomo com estilização CSS limpa e focada em PDF/A4
 */
function generateProntuarioHtml(
  vehicle: Vehicle,
  client: Client | undefined,
  sortedServices: ServiceRecord[],
  vehicleReminders: MaintenanceReminder[],
  settings: WorkshopSettings
): string {
  const cleanPlate = vehicle.plate.toUpperCase().trim();
  const isMercosul = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(cleanPlate.replace(/[-\s]/g, ''));
  const todayFormatted = new Date().toLocaleDateString('pt-BR');

  const servicesHtml = sortedServices.length === 0
    ? `<div style="padding: 24px; text-align: center; color: #64748b; border: 1px dashed #cbd5e1; border-radius: 8px;">Nenhum atendimento registrado até o momento.</div>`
    : sortedServices.map((srv, idx) => {
        const srvDate = new Date(srv.date + 'T12:00:00').toLocaleDateString('pt-BR');
        const itemsRows = srv.items.map((item) => `
          <tr>
            <td style="padding: 4px 0; color: #334155;">&bull; ${item.description} (${item.quantity}x)</td>
            <td style="padding: 4px 0; text-align: right; font-family: monospace; color: #64748b;">R$ ${Number(item.totalPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
          </tr>
        `).join('');

        return `
          <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 12px; page-break-inside: avoid; background: #ffffff;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px; margin-bottom: 6px;">
              <div>
                <strong style="color: #0f172a; font-size: 13px;">#${sortedServices.length - idx} &mdash; Atendimento em ${srvDate}</strong>
                <span style="color: #64748b; font-family: monospace; font-size: 12px; margin-left: 8px;">&middot; ${srv.kmAtService.toLocaleString('pt-BR')} km</span>
              </div>
              <div style="font-weight: 800; color: #059669; font-family: monospace; font-size: 13px;">
                R$ ${Number(srv.totalAmount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
              ${itemsRows}
            </table>
            ${(srv.warrantyInfo || srv.notes) ? `
              <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #e2e8f0; font-size: 11px; color: #64748b;">
                ${srv.warrantyInfo ? `<span><strong>Garantia:</strong> ${srv.warrantyInfo}</span>` : ''}
                ${srv.notes ? `<span style="margin-left: 12px; font-style: italic;"><strong>Obs:</strong> ${srv.notes}</span>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

  const remindersHtml = vehicleReminders.length === 0 ? '' : `
    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 16px; margin-top: 20px; page-break-inside: avoid;">
      <h4 style="margin: 0 0 8px 0; color: #1d4ed8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px;">
        Próximas Revisões Recomendadas
      </h4>
      <div style="font-size: 12px; color: #1e293b;">
        ${vehicleReminders.map((r) => `
          <div style="display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px solid #dbeafe;">
            <span>${r.title}</span>
            <span style="font-family: monospace; color: #475569;">
              Previsão: ${new Date(r.estimatedDueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
              ${r.targetKm ? ` (~${r.targetKm.toLocaleString('pt-BR')} km)` : ''}
            </span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Prontuario_${cleanPlate}_${vehicle.brand}_${vehicle.model}</title>
  <style>
    @page { margin: 10mm; size: A4 portrait; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 30px 16px;
      font-size: 13px;
      line-height: 1.5;
      background: #f1f5f9;
      display: flex;
      justify-content: center;
    }
    .prontuario-container {
      width: 100%;
      max-width: 820px;
      background: #ffffff;
      padding: 36px 42px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 18px;
      border-bottom: 2px solid #e2e8f0;
      margin-bottom: 20px;
      gap: 16px;
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      background: #ea580c;
      color: #ffffff;
      font-weight: 900;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
    }
    .workshop-name {
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .workshop-meta {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
      line-height: 1.4;
    }
    .auth-badge {
      background: #dcfce7;
      color: #166534;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 4px 10px;
      border-radius: 6px;
      display: inline-block;
      margin-bottom: 4px;
    }
    .car-card {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 22px;
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 20px;
      align-items: center;
    }
    .plate-box {
      border: 2px solid #000;
      border-radius: 6px;
      background: #fff;
      width: 108px;
      text-align: center;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      flex-shrink: 0;
    }
    .plate-blue {
      background: #003399;
      color: #fff;
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 2px;
      padding: 2px 4px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .plate-chars {
      font-family: monospace;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 1.5px;
      padding: 4px 0;
      color: #000;
    }
    .car-info {
      padding-left: 4px;
    }
    .car-title {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
    }
    .car-meta {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }
    .car-stats {
      text-align: right;
      font-size: 12px;
      color: #475569;
      border-left: 1px solid #e2e8f0;
      padding-left: 16px;
    }
    .section-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #1e293b;
      margin: 22px 0 12px 0;
    }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 40px;
      text-align: center;
      page-break-inside: avoid;
    }
    .sign-line {
      border-top: 1px solid #94a3b8;
      padding-top: 6px;
      font-size: 11px;
      font-weight: 600;
      color: #334155;
    }
    @media print {
      body {
        background: #ffffff !important;
        padding: 0 !important;
      }
      .prontuario-container {
        max-width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="prontuario-container">
    <div class="header">
      <div class="brand-group">
        <div class="brand-icon">AG</div>
        <div>
          <h1 class="workshop-name">${settings.workshopName}</h1>
          <div class="workshop-meta">
            Responsável Técnico: <strong>${settings.mechanicName}</strong> &middot; Tel: ${settings.phone}<br>
            ${settings.address} &mdash; ${settings.city}/${settings.state}
          </div>
        </div>
      </div>
      <div style="text-align: right;">
        <span class="auth-badge">Histórico Autenticado</span><br>
        <span style="font-size: 11px; color: #64748b;">Emitido em: ${todayFormatted}</span>
      </div>
    </div>

    <div class="car-card">
      <div class="plate-box">
        ${isMercosul ? `
          <div class="plate-blue">
            <span>BRASIL</span>
            <span>&#9679;</span>
          </div>
        ` : `
          <div style="background:#cbd5e1; font-size:8px; font-weight:700; color:#334155; padding:2px 0;">BRASIL</div>
        `}
        <div class="plate-chars">${cleanPlate}</div>
      </div>

      <div class="car-info">
        <div class="car-title">${vehicle.brand} ${vehicle.model}</div>
        <div class="car-meta">
          Ano Fab/Mod: <strong style="color:#0f172a;">${vehicle.year}</strong> &middot; ${vehicle.color || 'Cor não informada'}
        </div>
        <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
          Proprietário: <strong style="color: #0f172a;">${client?.name || 'Cliente'}</strong> ${client?.phone ? `&middot; ${client.phone}` : ''}
        </div>
      </div>

      <div class="car-stats">
        <div>Quilometragem: <strong style="color: #0f172a; font-family: monospace; font-size: 13px;">${vehicle.currentKm.toLocaleString('pt-BR')} km</strong></div>
        <div style="font-size: 11px; color: #64748b; margin-top: 2px;">Total de ${sortedServices.length} revisões realizadas</div>
      </div>
    </div>

    <div class="section-title">Histórico Cronológico de Serviços & Peças Substituídas</div>
    ${servicesHtml}
    ${remindersHtml}

    <div class="signatures">
      <div>
        <div class="sign-line">${settings.mechanicName}</div>
        <div style="font-size: 10px; color: #64748b;">${settings.workshopName} &middot; Responsável Técnico</div>
      </div>
      <div>
        <div class="sign-line">${client?.name || 'Proprietário do Veículo'}</div>
        <div style="font-size: 10px; color: #64748b;">Assinatura do Proprietário</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export const DigitalRecordModal: React.FC<DigitalRecordModalProps> = ({
  vehicle,
  client,
  services,
  reminders,
  settings,
  onClose,
}) => {
  // Ordena serviços do mais recente ao mais antigo
  const sortedServices = [...services]
    .filter((s) => s.vehicleId === vehicle.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const vehicleReminders = reminders.filter((r) => r.vehicleId === vehicle.id);

  /**
   * Abre nova janela limpa com o HTML do prontuário e dispara print() instantaneamente
   */
  const handlePrint = () => {
    try {
      const htmlDoc = generateProntuarioHtml(vehicle, client, sortedServices, vehicleReminders, settings);

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(htmlDoc);
        printWindow.document.close();
        printWindow.focus();

        // Dispara a impressão imediatamente na nova janela
        setTimeout(() => {
          try {
            printWindow.print();
          } catch (printErr) {
            console.warn('Erro ao disparar print na nova janela:', printErr);
          }
        }, 150);
        return;
      }
    } catch (e) {
      console.warn('Falha ao abrir nova janela, disparando fallback nativo no documento:', e);
    }

    // Fallback nativo no documento atual caso popup seja bloqueado
    try {
      window.print();
    } catch (err) {
      console.error('Falha no window.print():', err);
    }
  };

  const handleShareWhatsApp = () => {
    if (!client) return;
    const msg = generateWhatsAppMessage('prontuario', client, vehicle, undefined, settings);
    const link = buildWhatsAppLink(client.phone, msg);
    window.open(link, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto modal-backdrop-print">
      <div className="w-full max-w-3xl my-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Barra Superior de Ações */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 no-print shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold text-sm text-slate-900 dark:text-white">
              Prontuário Digital do Veículo
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Enviar ao Cliente</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conteúdo do Prontuário (Área Imprimível na Tela e Fallback de Impressão) */}
        <div id="prontuario-print-area" className="p-6 sm:p-8 space-y-6 overflow-y-auto print-card">
          {/* Cabeçalho da Oficina */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
                  AG
                </div>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {settings.workshopName}
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Responsável Técnico: {settings.mechanicName} · Telefone: {settings.phone}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {settings.address} — {settings.city}/{settings.state}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                Histórico Autenticado
              </span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Emitido em: {new Date().toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          {/* Cartão de Identificação do Carro e Proprietário */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="flex items-center gap-3">
              <PlateBadge plate={vehicle.plate} size="md" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {vehicle.brand} {vehicle.model}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Ano Fab/Mod: <strong className="text-slate-700 dark:text-slate-300 font-mono">{vehicle.year}</strong> · {vehicle.color || 'Cor padrão'}
                </span>
              </div>
            </div>

            <div className="text-xs space-y-1 sm:border-l sm:border-slate-200 dark:sm:border-slate-800 sm:pl-4">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <User className="w-3.5 h-3.5" />
                <span>Proprietário:</span>
              </div>
              <div className="font-semibold text-slate-900 dark:text-white">
                {client?.name || 'Cliente'}
              </div>
              <div className="text-slate-500 font-mono">
                {client?.phone || 'Sem telefone'}
              </div>
            </div>

            <div className="text-xs space-y-1 sm:border-l sm:border-slate-200 dark:sm:border-slate-800 sm:pl-4">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Gauge className="w-3.5 h-3.5" />
                <span>Quilometragem Registrada:</span>
              </div>
              <div className="font-bold text-base text-slate-900 dark:text-white font-mono">
                {vehicle.currentKm.toLocaleString('pt-BR')} km
              </div>
              <div className="text-slate-500">
                Total de {sortedServices.length} revisões registradas
              </div>
            </div>
          </div>

          {/* Linha do Tempo das Manutenções Realizadas */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-orange-500" />
              Histórico Cronológico de Serviços
            </h3>

            {sortedServices.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                Nenhum serviço registrado ainda para este veículo.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedServices.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs print-card"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-bold flex items-center justify-center font-mono">
                          #{sortedServices.length - idx}
                        </span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          Atendimento em {new Date(srv.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          · {srv.kmAtService.toLocaleString('pt-BR')} km
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                        R$ {srv.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Lista de Peças e Serviços */}
                    <div className="space-y-1 text-xs">
                      {srv.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-1 text-slate-700 dark:text-slate-300"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block"></span>
                            {item.description}
                            <span className="text-slate-400">({item.quantity}x)</span>
                          </span>
                          <span className="font-mono text-slate-500">
                            R$ {item.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Garantia e Notas */}
                    {(srv.warrantyInfo || srv.notes) && (
                      <div className="mt-3 pt-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap gap-x-4 gap-y-1">
                        {srv.warrantyInfo && (
                          <span>Garantia: <strong className="text-slate-700 dark:text-slate-300">{srv.warrantyInfo}</strong></span>
                        )}
                        {srv.notes && (
                          <span>Obs: <span className="italic">{srv.notes}</span></span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Próximas Revisões Recomendadas */}
          {vehicleReminders.length > 0 && (
            <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/40 dark:bg-blue-950/20 space-y-2 print-card">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Próximas Revisões Programadas
              </h4>
              <div className="divide-y divide-blue-100 dark:divide-blue-900/40 text-xs">
                {vehicleReminders.map((r) => (
                  <div key={r.id} className="py-1.5 flex items-center justify-between text-slate-800 dark:text-slate-200">
                    <span className="font-medium">{r.title}</span>
                    <span className="text-slate-500 font-mono">
                      Previsão: {new Date(r.estimatedDueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                      {r.targetKm && ` (~${r.targetKm.toLocaleString('pt-BR')} km)`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rodapé e Assinatura */}
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-8 text-center text-xs text-slate-500 print-card">
            <div>
              <div className="border-b border-slate-300 dark:border-slate-700 pb-8 mb-2"></div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{settings.mechanicName}</p>
              <p>{settings.workshopName}</p>
            </div>
            <div>
              <div className="border-b border-slate-300 dark:border-slate-700 pb-8 mb-2"></div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{client?.name || 'Cliente'}</p>
              <p>Proprietário do Veículo</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
