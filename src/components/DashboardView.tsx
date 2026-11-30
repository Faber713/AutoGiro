import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  MessageCircle,
  FileText,
  Calendar,
  Gauge,
  User,
  Check,
  Plus
} from 'lucide-react';
import {
  MaintenanceReminder,
  Vehicle,
  Client,
  WorkshopSettings,
  ReminderStatus
} from '../types';
import { PlateBadge } from './PlateBadge';
import { evaluateReminderStatus } from '../services/predictiveEngine';

interface DashboardViewProps {
  reminders: MaintenanceReminder[];
  vehicles: Vehicle[];
  clients: Client[];
  settings: WorkshopSettings;
  onOpenWhatsAppModal: (reminder: MaintenanceReminder) => void;
  onOpenDigitalRecord: (vehicle: Vehicle) => void;
  onOpenNewService: (vehicleId?: string) => void;
  onMarkContacted: (reminderId: string) => void;
  onMarkCompleted: (reminderId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  reminders,
  vehicles,
  clients,
  settings,
  onOpenWhatsAppModal,
  onOpenDigitalRecord,
  onOpenNewService,
  onMarkContacted,
  onMarkCompleted,
}) => {
  const [filter, setFilter] = useState<'all' | 'due_soon' | 'overdue' | 'pending' | 'contacted'>('due_soon');

  // Enriquece os lembretes com status avaliado e dados do veículo/cliente
  const enrichedReminders = reminders.map((r) => {
    const vehicle = vehicles.find((v) => v.id === r.vehicleId);
    const client = clients.find((c) => c.id === (r.clientId || vehicle?.clientId));
    const evaluation = evaluateReminderStatus(r, vehicle?.currentKm || 0);

    return {
      reminder: r,
      vehicle,
      client,
      currentStatus: r.status === 'contacted' || r.status === 'completed' ? r.status : evaluation.status,
      daysRemaining: evaluation.daysRemaining,
      kmRemaining: evaluation.kmRemaining,
    };
  });

  // Métricas
  const overdueCount = enrichedReminders.filter((item) => item.currentStatus === 'overdue').length;
  const dueSoonCount = enrichedReminders.filter((item) => item.currentStatus === 'due_soon').length;
  const contactedCount = enrichedReminders.filter((item) => item.currentStatus === 'contacted').length;
  const totalVehicles = vehicles.length;

  const avgKmTotal = vehicles.length > 0
    ? Math.round(vehicles.reduce((acc, v) => acc + (v.avgDailyKm || settings.defaultDailyKm), 0) / vehicles.length)
    : settings.defaultDailyKm;

  // Filtragem da lista
  const filteredList = enrichedReminders.filter((item) => {
    if (filter === 'all') return true;
    return item.currentStatus === filter;
  }).sort((a, b) => a.daysRemaining - b.daysRemaining);

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Vencendo em 30 Dias (Destaque Principal) */}
        <div
          onClick={() => setFilter('due_soon')}
          className={`cursor-pointer p-4 rounded-2xl border transition-all ${
            filter === 'due_soon'
              ? 'border-amber-500 bg-amber-500/10 shadow-md ring-2 ring-amber-500/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-500/50'
          }`}
        >
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Vencem em 30d</span>
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {dueSoonCount}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Clientes prontos para contato
          </p>
        </div>

        {/* Card 2: Atrasados / Urgentes */}
        <div
          onClick={() => setFilter('overdue')}
          className={`cursor-pointer p-4 rounded-2xl border transition-all ${
            filter === 'overdue'
              ? 'border-red-500 bg-red-500/10 shadow-md ring-2 ring-red-500/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-red-500/50'
          }`}
        >
          <div className="flex items-center justify-between text-red-600 dark:text-red-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Atrasados</span>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {overdueCount}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Passaram do KM ou prazo
          </p>
        </div>

        {/* Card 3: Veículos Cadastrados */}
        <div
          onClick={() => setFilter('all')}
          className={`cursor-pointer p-4 rounded-2xl border transition-all ${
            filter === 'all'
              ? 'border-blue-500 bg-blue-500/10 shadow-md ring-2 ring-blue-500/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500/50'
          }`}
        >
          <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Frota Ativa</span>
            <Gauge className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {totalVehicles}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Veículos com histórico
          </p>
        </div>

        {/* Card 4: KM Médio Preditivo */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Média Diária</span>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {avgKmTotal} <span className="text-sm font-semibold text-slate-400">km/dia</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Cálculo preditivo de rodagem
          </p>
        </div>
      </div>

      {/* Seção da Central de Pós-Venda */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        {/* Barra de Filtros Segmentada */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-500" />
              Central de Lembretes & Pós-Venda
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Envie mensagens personalizadas de WhatsApp no momento exato em que o cliente precisa voltar.
            </p>
          </div>

          {/* Abas de Filtro */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilter('due_soon')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filter === 'due_soon'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Próximos 30d ({dueSoonCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('overdue')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filter === 'overdue'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Atrasados ({overdueCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('contacted')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filter === 'contacted'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Contatados ({contactedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Todos ({enrichedReminders.length})
            </button>
          </div>
        </div>

        {/* Lista de Lembretes */}
        {filteredList.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3 opacity-80" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Tudo em dia nesta categoria!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
              Não há veículos pendentes para este filtro. Registre novas ordens de serviço para gerar alertas preditivos automaticamente.
            </p>
            <button
              type="button"
              onClick={() => onOpenNewService()}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-orange-600 text-white hover:bg-orange-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Registrar Novo Atendimento
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredList.map(({ reminder, vehicle, client, currentStatus, daysRemaining, kmRemaining }) => {
              if (!vehicle) return null;

              const isOverdue = currentStatus === 'overdue';
              const isDueSoon = currentStatus === 'due_soon';
              const isContacted = currentStatus === 'contacted';

              const formattedDate = new Date(reminder.estimatedDueDate + 'T12:00:00').toLocaleDateString('pt-BR');

              return (
                <div
                  key={reminder.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Informações do Veículo e Cliente */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <PlateBadge plate={vehicle.plate} size="md" />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base text-slate-900 dark:text-white truncate">
                          {vehicle.brand} {vehicle.model}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          ({vehicle.year})
                        </span>

                        {/* Status visual sem pill estático clichê */}
                        {isOverdue && (
                          <span className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>
                            Atrasado há {Math.abs(daysRemaining)} dias
                          </span>
                        )}
                        {isDueSoon && (
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
                            Vence em {daysRemaining} dias
                          </span>
                        )}
                        {isContacted && (
                          <span className="text-xs font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            Contatado {reminder.lastNotifiedAt ? new Date(reminder.lastNotifiedAt).toLocaleDateString('pt-BR') : ''}
                          </span>
                        )}
                      </div>

                      {/* Serviço / Motivo do Lembrete */}
                      <div className="mt-1 font-semibold text-sm text-slate-800 dark:text-slate-200">
                        {reminder.title}
                      </div>

                      {/* Sub-informações Preditivas */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          <strong className="text-slate-700 dark:text-slate-300 font-medium">
                            {client?.name || 'Cliente não identificado'}
                          </strong>
                          {client?.phone && `(${client.phone})`}
                        </span>

                        <span>·</span>

                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Previsão: <strong className="text-slate-700 dark:text-slate-300 font-medium">{formattedDate}</strong>
                        </span>

                        {reminder.targetKm && (
                          <>
                            <span>·</span>
                            <span>
                              Meta: <strong className="text-slate-700 dark:text-slate-300 font-medium">{reminder.targetKm.toLocaleString('pt-BR')} km</strong>
                              {kmRemaining !== undefined && (
                                <span className={kmRemaining <= 0 ? 'text-red-500 font-bold ml-1' : 'ml-1'}>
                                  ({kmRemaining <= 0 ? `ultrapassou ${Math.abs(kmRemaining)} km` : `faltam ~${kmRemaining} km`})
                                </span>
                              )}
                            </span>
                          </>
                        )}

                        <span>·</span>
                        <span>Média: ~{vehicle.avgDailyKm || settings.defaultDailyKm} km/dia</span>
                      </div>
                    </div>
                  </div>

                  {/* Ações Rápidas: Enviar WhatsApp & Prontuário */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {/* Botão Prontuário */}
                    <button
                      type="button"
                      title="Ver Prontuário Digital do Carro"
                      onClick={() => onOpenDigitalRecord(vehicle)}
                      className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span className="hidden sm:inline">Prontuário</span>
                    </button>

                    {/* Botão Nova O.S. para este carro */}
                    <button
                      type="button"
                      title="Registrar Serviço e Renovar Lembretes"
                      onClick={() => onOpenNewService(vehicle.id)}
                      className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-4 h-4 text-orange-500" />
                      <span className="hidden sm:inline">Nova O.S.</span>
                    </button>

                    {/* Botão de Disparo WhatsApp (1 clique) */}
                    <button
                      type="button"
                      onClick={() => onOpenWhatsAppModal(reminder)}
                      className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-sm shadow-emerald-600/30 active:scale-95 transition-all"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                      <span>Disparar WhatsApp</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
