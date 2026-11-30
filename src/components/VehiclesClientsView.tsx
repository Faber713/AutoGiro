import React, { useState } from 'react';
import {
  Car,
  User,
  Plus,
  Phone,
  Calendar,
  Gauge,
  FileText,
  Wrench,
  Trash2,
  Edit2,
  Search,
  ExternalLink
} from 'lucide-react';
import { Vehicle, Client, ServiceRecord, MaintenanceReminder } from '../types';
import { PlateBadge } from './PlateBadge';

interface VehiclesClientsViewProps {
  vehicles: Vehicle[];
  clients: Client[];
  services: ServiceRecord[];
  reminders: MaintenanceReminder[];
  onOpenNewService: (vehicleId: string) => void;
  onOpenDigitalRecord: (vehicle: Vehicle) => void;
  onSaveVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicleId: string) => void;
  onSaveClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
}

export const VehiclesClientsView: React.FC<VehiclesClientsViewProps> = ({
  vehicles,
  clients,
  services,
  reminders,
  onOpenNewService,
  onOpenDigitalRecord,
  onSaveVehicle,
  onDeleteVehicle,
  onSaveClient,
  onDeleteClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);

  // Formulário rápido para cadastro e edição conjunto de cliente e veículo
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientDoc, setClientDoc] = useState('');
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState<string>('2021/2022');
  const [km, setKm] = useState<number>(30000);
  const [avgKm, setAvgKm] = useState<number>(35);

  const cleanTerm = searchTerm.toLowerCase().trim();

  const filteredVehicles = vehicles.filter((v) => {
    const client = clients.find((c) => c.id === v.clientId);
    const text = `${v.plate} ${v.brand} ${v.model} ${v.year} ${client?.name || ''} ${client?.phone || ''}`.toLowerCase();
    return text.includes(cleanTerm);
  });

  const handleYearChange = (val: string) => {
    // Permite digitação com barra ou auto-formata após 4 dígitos
    let clean = val.replace(/[^\d/]/g, '').slice(0, 9);
    if (clean.length === 5 && !clean.includes('/')) {
      clean = `${clean.slice(0, 4)}/${clean.slice(4)}`;
    }
    setYear(clean);
  };

  const handleOpenAdd = () => {
    setEditingVehicleId(null);
    setClientName('');
    setClientPhone('');
    setClientDoc('');
    setPlate('');
    setBrand('');
    setModel('');
    setYear('2021/2022');
    setKm(30000);
    setAvgKm(35);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    const client = clients.find((c) => c.id === v.clientId);
    setEditingVehicleId(v.id);
    setPlate(v.plate);
    setBrand(v.brand);
    setModel(v.model);
    setYear(v.year || '2020/2021');
    setKm(v.currentKm);
    setAvgKm(v.avgDailyKm || 35);
    setClientName(client?.name || '');
    setClientPhone(client?.phone || '');
    setClientDoc(client?.document || '');
    setIsAddModalOpen(true);
  };

  const handleSaveVehicleAndClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !plate.trim() || !model.trim()) return;

    // Normaliza o ano (ex: se digitou 2010, converte para 2010/2010)
    let formattedYear = year.trim();
    if (/^\d{4}$/.test(formattedYear)) {
      formattedYear = `${formattedYear}/${formattedYear}`;
    }
    if (!formattedYear) {
      formattedYear = '2020/2021';
    }

    if (editingVehicleId) {
      // Edição
      const existingVehicle = vehicles.find((v) => v.id === editingVehicleId);
      if (existingVehicle) {
        const updatedVehicle: Vehicle = {
          ...existingVehicle,
          plate: plate.toUpperCase().trim(),
          brand: brand.trim() || 'Multimarcas',
          model: model.trim(),
          year: formattedYear,
          currentKm: Number(km) || 0,
          avgDailyKm: Number(avgKm) || 35,
        };
        onSaveVehicle(updatedVehicle);

        // Atualiza cliente vinculado
        const existingClient = clients.find((c) => c.id === existingVehicle.clientId);
        if (existingClient) {
          onSaveClient({
            ...existingClient,
            name: clientName.trim(),
            phone: clientPhone.trim() || existingClient.phone,
            document: clientDoc.trim() || undefined,
          });
        }
      }
    } else {
      // Criação
      const newClientId = 'cli-' + Date.now();
      const newClient: Client = {
        id: newClientId,
        name: clientName.trim(),
        phone: clientPhone.trim() || '11999999999',
        document: clientDoc.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const newVehicle: Vehicle = {
        id: 'veh-' + Date.now(),
        clientId: newClientId,
        plate: plate.toUpperCase().trim(),
        brand: brand.trim() || 'Multimarcas',
        model: model.trim(),
        year: formattedYear,
        currentKm: Number(km) || 0,
        avgDailyKm: Number(avgKm) || 35,
        createdAt: new Date().toISOString(),
      };

      onSaveClient(newClient);
      onSaveVehicle(newVehicle);
    }

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      {/* Topo com Busca Interna e Botão de Cadastro */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar por placa, modelo ou cliente..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-orange-500"
          />
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="h-11 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-orange-600/25 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Cadastrar Veículo / Cliente</span>
        </button>
      </div>

      {/* Grid de Veículos */}
      {filteredVehicles.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Car className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Nenhum veículo encontrado
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Cadastre seu primeiro veículo e cliente para começar a gerar histórico e lembretes de revisão.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVehicles.map((vehicle) => {
            const client = clients.find((c) => c.id === vehicle.clientId);
            const vehicleServices = services.filter((s) => s.vehicleId === vehicle.id);
            const vehicleReminders = reminders.filter((r) => r.vehicleId === vehicle.id);

            return (
              <div
                key={vehicle.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <PlateBadge plate={vehicle.plate} size="md" />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Editar Veículo e Cliente"
                        onClick={() => handleOpenEdit(vehicle)}
                        className="p-1.5 text-slate-400 hover:text-orange-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        title="Excluir Veículo"
                        onClick={() => {
                          if (confirm(`Deseja remover o veículo ${vehicle.plate}? Todos os serviços vinculados serão excluídos.`)) {
                            onDeleteVehicle(vehicle.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    {vehicle.brand} {vehicle.model}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Ano {vehicle.year} · {vehicle.color || 'Cor não inf.'}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        Proprietário:
                      </span>
                      <strong className="text-slate-800 dark:text-slate-200">
                        {client?.name || 'Não cadastrado'}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        WhatsApp:
                      </span>
                      <strong className="text-slate-800 dark:text-slate-200 font-mono">
                        {client?.phone || 'Sem telefone'}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-slate-400" />
                        KM Atual:
                      </span>
                      <strong className="text-slate-900 dark:text-white font-mono">
                        {vehicle.currentKm.toLocaleString('pt-BR')} km
                      </strong>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Média Preditiva:
                      </span>
                      <span className="font-mono text-slate-700 dark:text-slate-300">
                        ~{vehicle.avgDailyKm} km/dia
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ações do Veículo */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDigitalRecord(vehicle)}
                    className="flex-1 h-9 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Prontuário ({vehicleServices.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenNewService(vehicle.id)}
                    className="flex-1 h-9 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>+ Nova O.S.</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Cadastro Rápido de Cliente e Veículo */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-orange-500" />
              {editingVehicleId ? 'Editar Veículo e Cliente' : 'Cadastro de Veículo e Cliente'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Preencha os dados essenciais para iniciar o acompanhamento e os lembretes de revisão.
            </p>

            <form onSubmit={handleSaveVehicleAndClient} className="mt-4 space-y-4">
              {/* Seção Cliente */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  Dados do Cliente
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: Carlos Eduardo Silveira"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      WhatsApp (com DDD) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Ex: 11999998888"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      CPF (opcional)
                    </label>
                    <input
                      type="text"
                      value={clientDoc}
                      onChange={(e) => setClientDoc(e.target.value)}
                      placeholder="000.000.000-00"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Seção Veículo */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  Dados do Veículo
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Placa *
                    </label>
                    <input
                      type="text"
                      required
                      value={plate}
                      onChange={(e) => setPlate(e.target.value.toUpperCase())}
                      placeholder="ABC1D23"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono uppercase font-bold focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Marca
                    </label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Ex: Fiat, VW, GM"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Modelo *
                    </label>
                    <input
                      type="text"
                      required
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="Ex: Gol 1.6 MSI"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Ano Fab. / Modelo (ex: 2010/2011) *
                    </label>
                    <input
                      type="text"
                      required
                      value={year}
                      onChange={(e) => handleYearChange(e.target.value)}
                      placeholder="2010/2011"
                      maxLength={9}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono font-bold focus:outline-hidden focus:border-orange-500"
                    />
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                      Formato brasileiro Ano Fab. / Ano Mod.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Quilometragem Atual (KM) *
                    </label>
                    <input
                      type="number"
                      required
                      value={km}
                      onChange={(e) => setKm(Number(e.target.value))}
                      placeholder="Ex: 45000"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono font-semibold focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Média diária (km/dia)
                    </label>
                    <input
                      type="number"
                      value={avgKm}
                      onChange={(e) => setAvgKm(Number(e.target.value))}
                      placeholder="35"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Botões do Modal */}
              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-600/25 transition-all"
                >
                  {editingVehicleId ? 'Salvar Alterações' : 'Salvar Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
