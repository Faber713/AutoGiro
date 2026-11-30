import React, { useState, useEffect } from 'react';
import { X, Wrench, Plus, Trash2, Calendar, Gauge, CheckSquare, Sparkles } from 'lucide-react';
import {
  Vehicle,
  Client,
  ServiceRecord,
  ServiceItem,
  MaintenanceReminder,
  WorkshopSettings
} from '../types';
import { PlateBadge } from './PlateBadge';
import { calculateEstimatedDueDate } from '../services/predictiveEngine';

interface NewServiceModalProps {
  initialVehicleId?: string;
  vehicles: Vehicle[];
  clients: Client[];
  settings: WorkshopSettings;
  onClose: () => void;
  onSaveService: (service: ServiceRecord, newReminders: MaintenanceReminder[]) => void;
}

export const NewServiceModal: React.FC<NewServiceModalProps> = ({
  initialVehicleId,
  vehicles,
  clients,
  settings,
  onClose,
  onSaveService,
}) => {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    initialVehicleId || (vehicles[0]?.id || '')
  );

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const client = clients.find((c) => c.id === selectedVehicle?.clientId);

  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [kmAtService, setKmAtService] = useState<number>(selectedVehicle?.currentKm || 0);
  const [warrantyInfo, setWarrantyInfo] = useState<string>('90 dias ou 5.000 km');
  const [notes, setNotes] = useState<string>('');

  // Itens da O.S.
  const [items, setItems] = useState<ServiceItem[]>([
    {
      id: 'item-1',
      description: 'Óleo de Motor Sintético 5W30 (4L)',
      type: 'part',
      quantity: 4,
      unitPrice: 65,
      totalPrice: 260,
    },
    {
      id: 'item-2',
      description: 'Filtro de Óleo Lubrificante',
      type: 'part',
      quantity: 1,
      unitPrice: 48,
      totalPrice: 48,
    },
    {
      id: 'item-3',
      description: 'Mão de obra e revisão geral',
      type: 'labor',
      quantity: 1,
      unitPrice: 120,
      totalPrice: 120,
    },
  ]);

  // Lembretes sugeridos para criação automática
  const [scheduleOil, setScheduleOil] = useState(true);
  const [scheduleBrakes, setScheduleBrakes] = useState(false);
  const [scheduleTimingBelt, setScheduleTimingBelt] = useState(false);
  const [scheduleFilters, setScheduleFilters] = useState(true);

  useEffect(() => {
    if (selectedVehicle) {
      setKmAtService(selectedVehicle.currentKm);
    }
  }, [selectedVehicleId]);

  const handleAddItem = () => {
    const newItem: ServiceItem = {
      id: 'item-' + Date.now(),
      description: '',
      type: 'part',
      quantity: 1,
      unitPrice: 0,
      totalPrice: 0,
    };
    setItems([...items, newItem]);
  };

  const handleUpdateItem = (index: number, field: keyof ServiceItem, value: any) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      item.totalPrice = Number(item.quantity || 0) * Number(item.unitPrice || 0);
    }
    updated[index] = item;
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;

    const serviceId = 'srv-' + Date.now();
    const serviceRecord: ServiceRecord = {
      id: serviceId,
      vehicleId: selectedVehicle.id,
      clientId: selectedVehicle.clientId,
      date,
      kmAtService: Number(kmAtService) || selectedVehicle.currentKm,
      items: items.filter((i) => i.description.trim().length > 0),
      totalAmount,
      warrantyInfo,
      notes,
      createdAt: new Date().toISOString(),
    };

    const dailyKm = selectedVehicle.avgDailyKm || settings.defaultDailyKm || 35;
    const newReminders: MaintenanceReminder[] = [];

    // Lembrete Óleo
    if (scheduleOil) {
      const targetKm = Number(kmAtService) + (settings.oilIntervalKm || 10000);
      const est = calculateEstimatedDueDate(date, Number(kmAtService), targetKm, settings.oilIntervalMonths || 6, dailyKm);
      newReminders.push({
        id: 'rem-' + Date.now() + '-oil',
        vehicleId: selectedVehicle.id,
        clientId: selectedVehicle.clientId,
        serviceRecordId: serviceId,
        title: `Troca de Óleo e Filtro (${targetKm.toLocaleString('pt-BR')} km)`,
        category: 'oil',
        targetKm,
        targetDate: est.calendarDate,
        estimatedDueDate: est.estimatedDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    // Lembrete Freios
    if (scheduleBrakes) {
      const targetKm = Number(kmAtService) + (settings.brakeCheckKm || 10000);
      const est = calculateEstimatedDueDate(date, Number(kmAtService), targetKm, settings.brakeCheckMonths || 12, dailyKm);
      newReminders.push({
        id: 'rem-' + Date.now() + '-brakes',
        vehicleId: selectedVehicle.id,
        clientId: selectedVehicle.clientId,
        serviceRecordId: serviceId,
        title: `Revisão de Pastilhas e Fluido de Freio (${targetKm.toLocaleString('pt-BR')} km)`,
        category: 'brakes',
        targetKm,
        targetDate: est.calendarDate,
        estimatedDueDate: est.estimatedDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    // Lembrete Correia Dentada
    if (scheduleTimingBelt) {
      const targetKm = Number(kmAtService) + (settings.timingBeltKm || 50000);
      const est = calculateEstimatedDueDate(date, Number(kmAtService), targetKm, (settings.timingBeltYears || 3) * 12, dailyKm);
      newReminders.push({
        id: 'rem-' + Date.now() + '-belt',
        vehicleId: selectedVehicle.id,
        clientId: selectedVehicle.clientId,
        serviceRecordId: serviceId,
        title: `Substituição da Correia Dentada e Tensor (${targetKm.toLocaleString('pt-BR')} km)`,
        category: 'timing_belt',
        targetKm,
        targetDate: est.calendarDate,
        estimatedDueDate: est.estimatedDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    // Lembrete Filtro de Combustível / Velas
    if (scheduleFilters) {
      const targetKm = Number(kmAtService) + 10000;
      const est = calculateEstimatedDueDate(date, Number(kmAtService), targetKm, 6, dailyKm);
      newReminders.push({
        id: 'rem-' + Date.now() + '-filters',
        vehicleId: selectedVehicle.id,
        clientId: selectedVehicle.clientId,
        serviceRecordId: serviceId,
        title: `Substituição do Filtro de Combustível e Ar (${targetKm.toLocaleString('pt-BR')} km)`,
        category: 'filters',
        targetKm,
        targetDate: est.calendarDate,
        estimatedDueDate: est.estimatedDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }

    onSaveService(serviceRecord, newReminders);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[92vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Cabeçalho do Modal */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Novo Registro de Serviço / O.S.
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gera histórico veicular e programa os lembretes preditivos de retorno
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo com Scroll */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Seleção do Veículo */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Veículo Atendido *
            </label>
            <select
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500"
            >
              {vehicles.map((v) => {
                const owner = clients.find((c) => c.id === v.clientId);
                return (
                  <option key={v.id} value={v.id}>
                    {v.plate} — {v.brand} {v.model} ({v.year}) · {owner?.name || 'Cliente'}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Dados do Atendimento: Data e KM */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Data do Serviço
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Quilometragem no Atendimento (KM) *
              </label>
              <div className="relative">
                <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="number"
                  required
                  value={kmAtService}
                  onChange={(e) => setKmAtService(Number(e.target.value))}
                  placeholder="Ex: 48000"
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Tabela Dinâmica de Peças e Serviços */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Peças Substituídas e Mão de Obra
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                >
                  <input
                    type="text"
                    required
                    placeholder="Descrição da peça ou serviço..."
                    value={item.description}
                    onChange={(e) => handleUpdateItem(index, 'description', e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                  />

                  <div className="flex items-center gap-2">
                    <select
                      value={item.type}
                      onChange={(e) => handleUpdateItem(index, 'type', e.target.value)}
                      className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <option value="part">Peça</option>
                      <option value="labor">Mão de Obra</option>
                    </select>

                    <div className="flex items-center gap-1 w-20">
                      <span className="text-[10px] text-slate-400">Qtd:</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItem(index, 'quantity', Number(e.target.value))}
                        className="w-full h-9 px-1 text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                    </div>

                    <div className="flex items-center gap-1 w-24">
                      <span className="text-[10px] text-slate-400">R$:</span>
                      <input
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateItem(index, 'unitPrice', Number(e.target.value))}
                        className="w-full h-9 px-2 text-right rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totalizador */}
            <div className="pt-2 flex justify-end items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <span className="text-slate-500 font-normal text-xs">Total do Atendimento:</span>
              <span className="text-base text-emerald-600 dark:text-emerald-400 font-mono">
                R$ {totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Lembretes Inteligentes de Próxima Revisão */}
          <div className="p-4 rounded-xl border border-orange-200 dark:border-orange-900/40 bg-orange-50/50 dark:bg-orange-950/20 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Sparkles className="w-4 h-4" />
              Lembretes Pós-Venda Automáticos (Inteligência Preditiva)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Marque os itens que o sistema deve monitorar para calcular a data prevista de retorno:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 pt-1">
              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={scheduleOil}
                  onChange={(e) => setScheduleOil(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>Troca de Óleo (6m ou 10.000 km)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={scheduleFilters}
                  onChange={(e) => setScheduleFilters(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>Filtros de Combustível/Ar (10.000 km)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={scheduleBrakes}
                  onChange={(e) => setScheduleBrakes(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>Revisão dos Freios (10.000 km)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={scheduleTimingBelt}
                  onChange={(e) => setScheduleTimingBelt(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>Correia Dentada (3 anos ou 50.000 km)</span>
              </label>
            </div>
          </div>

          {/* Garantia e Notas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Termo de Garantia
              </label>
              <input
                type="text"
                value={warrantyInfo}
                onChange={(e) => setWarrantyInfo(e.target.value)}
                placeholder="Ex: 90 dias ou 5.000 km"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Observações Técnicas para o Prontuário
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Pneus dianteiros com meia vida"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-600/25 active:scale-95 transition-all"
            >
              Salvar O.S. e Programar Lembretes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
