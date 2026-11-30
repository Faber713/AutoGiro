import React, { useState, useEffect } from 'react';
import {
  Client,
  Vehicle,
  ServiceRecord,
  MaintenanceReminder,
  WorkshopSettings
} from './types';
import { storageService, DEFAULT_SETTINGS } from './services/storageService';
import { Header } from './components/Header';
import { UniversalSearch } from './components/UniversalSearch';
import { DashboardView } from './components/DashboardView';
import { VehiclesClientsView } from './components/VehiclesClientsView';
import { NewServiceModal } from './components/NewServiceModal';
import { DigitalRecordModal } from './components/DigitalRecordModal';
import { WhatsAppDispatchModal } from './components/WhatsAppDispatchModal';
import { BackupModal } from './components/BackupModal';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { BottomNav } from './components/BottomNav';
import { calculateVehicleDailyKm } from './services/predictiveEngine';

export default function App() {
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [reminders, setReminders] = useState<MaintenanceReminder[]>([]);
  const [settings, setSettings] = useState<WorkshopSettings>(DEFAULT_SETTINGS);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'vehicles' | 'settings'>('dashboard');

  // Estados dos Modais
  const [isNewServiceOpen, setIsNewServiceOpen] = useState(false);
  const [serviceTargetVehicleId, setServiceTargetVehicleId] = useState<string | undefined>();

  const [selectedRecordVehicle, setSelectedRecordVehicle] = useState<Vehicle | null>(null);
  const [selectedWhatsAppReminder, setSelectedWhatsAppReminder] = useState<MaintenanceReminder | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);

  // Inicialização do LocalStorage
  useEffect(() => {
    storageService.init();
    refreshAllData();
  }, []);

  // Aplicação do Tema na raiz HTML
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [settings.theme]);

  const refreshAllData = () => {
    setClients(storageService.getClients());
    setVehicles(storageService.getVehicles());
    setServices(storageService.getServices());
    setReminders(storageService.getReminders());
    setSettings(storageService.getSettings());
  };

  const handleToggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const updated = { ...settings, theme: newTheme as 'dark' | 'light' };
    setSettings(updated);
    storageService.saveSettings(updated);
  };

  const handleSaveSettings = (newSettings: WorkshopSettings) => {
    setSettings(newSettings);
    storageService.saveSettings(newSettings);
  };

  // Handlers de Serviços e Lembretes
  const handleOpenNewService = (vehicleId?: string) => {
    setServiceTargetVehicleId(vehicleId);
    setIsNewServiceOpen(true);
  };

  const handleSaveService = (service: ServiceRecord, newReminders: MaintenanceReminder[]) => {
    storageService.saveService(service);

    // Salva novos lembretes gerados
    newReminders.forEach((r) => storageService.saveReminder(r));

    // Recalcula rodagem média do veículo
    const vehicle = vehicles.find((v) => v.id === service.vehicleId);
    if (vehicle) {
      const allVehicleServices = [...services.filter((s) => s.vehicleId === vehicle.id), service];
      const newDailyKm = calculateVehicleDailyKm(service.kmAtService, allVehicleServices, settings.defaultDailyKm);
      vehicle.avgDailyKm = newDailyKm;
      vehicle.currentKm = Math.max(vehicle.currentKm, service.kmAtService);
      vehicle.lastServiceDate = service.date;
      storageService.saveVehicle(vehicle);
    }

    refreshAllData();
  };

  const handleMarkContacted = (reminderId: string, notes?: string) => {
    storageService.markReminderContacted(reminderId, notes);
    refreshAllData();
  };

  const handleMarkCompleted = (reminderId: string) => {
    const reminder = reminders.find((r) => r.id === reminderId);
    if (reminder) {
      reminder.status = 'completed';
      storageService.saveReminder(reminder);
      refreshAllData();
    }
  };

  // Handlers de Clientes e Veículos
  const handleSaveVehicle = (vehicle: Vehicle) => {
    storageService.saveVehicle(vehicle);
    refreshAllData();
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    storageService.deleteVehicle(vehicleId);
    refreshAllData();
  };

  const handleSaveClient = (client: Client) => {
    storageService.saveClient(client);
    refreshAllData();
  };

  const handleDeleteClient = (clientId: string) => {
    storageService.deleteClient(clientId);
    refreshAllData();
  };

  // Handlers de Backup JSON
  const handleExportBackup = () => {
    const jsonStr = storageService.exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `autogiro-backup-oficina-${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonContent: string) => {
    const res = storageService.importBackup(jsonContent);
    if (res.success) {
      refreshAllData();
    }
    return res;
  };

  const handleResetDemo = () => {
    storageService.resetToDemo();
    refreshAllData();
  };

  const handleClearAll = () => {
    storageService.clearAll();
    refreshAllData();
  };

  // Quantidade de lembretes que necessitam de atenção
  const pendingCount = reminders.filter((r) => r.status === 'due_soon' || r.status === 'overdue').length;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header Principal */}
      <Header
        settings={settings}
        onToggleTheme={handleToggleTheme}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onOpenNewService={() => handleOpenNewService()}
        onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Barra de Busca Universal Destacada na Tela Principal */}
        <div className="mb-6">
          <UniversalSearch
            vehicles={vehicles}
            clients={clients}
            onSelectVehicle={(v) => {
              setSelectedRecordVehicle(v);
            }}
            onOpenNewService={(vehicleId) => handleOpenNewService(vehicleId)}
            onOpenDigitalRecord={(v) => setSelectedRecordVehicle(v)}
          />
        </div>

        {/* Alternância de Abas */}
        {activeTab === 'dashboard' && (
          <DashboardView
            reminders={reminders}
            vehicles={vehicles}
            clients={clients}
            settings={settings}
            onOpenWhatsAppModal={(r) => setSelectedWhatsAppReminder(r)}
            onOpenDigitalRecord={(v) => setSelectedRecordVehicle(v)}
            onOpenNewService={(vId) => handleOpenNewService(vId)}
            onMarkContacted={handleMarkContacted}
            onMarkCompleted={handleMarkCompleted}
          />
        )}

        {activeTab === 'vehicles' && (
          <VehiclesClientsView
            vehicles={vehicles}
            clients={clients}
            services={services}
            reminders={reminders}
            onOpenNewService={(vId) => handleOpenNewService(vId)}
            onOpenDigitalRecord={(v) => setSelectedRecordVehicle(v)}
            onSaveVehicle={handleSaveVehicle}
            onDeleteVehicle={handleDeleteVehicle}
            onSaveClient={handleSaveClient}
            onDeleteClient={handleDeleteClient}
          />
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto pb-16">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Configurações & Backup da Oficina
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Gerencie seus dados locais com exportação e importação de arquivo JSON e ajuste os dados da oficina.
              </p>
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setIsBackupModalOpen(true)}
                  className="w-full h-12 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  Abrir Central de Backup e Parâmetros
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Navegação Inferior Mobile-First */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewService={() => handleOpenNewService()}
        pendingCount={pendingCount}
      />

      {/* Modais */}
      {isNewServiceOpen && (
        <NewServiceModal
          initialVehicleId={serviceTargetVehicleId}
          vehicles={vehicles}
          clients={clients}
          settings={settings}
          onClose={() => setIsNewServiceOpen(false)}
          onSaveService={handleSaveService}
        />
      )}

      {selectedRecordVehicle && (
        <DigitalRecordModal
          vehicle={selectedRecordVehicle}
          client={clients.find((c) => c.id === selectedRecordVehicle.clientId)}
          services={services}
          reminders={reminders}
          settings={settings}
          onClose={() => setSelectedRecordVehicle(null)}
        />
      )}

      {selectedWhatsAppReminder && (
        <WhatsAppDispatchModal
          reminder={selectedWhatsAppReminder}
          vehicle={vehicles.find((v) => v.id === selectedWhatsAppReminder.vehicleId)}
          client={clients.find((c) => c.id === selectedWhatsAppReminder.clientId)}
          settings={settings}
          onClose={() => setSelectedWhatsAppReminder(null)}
          onMarkContacted={handleMarkContacted}
        />
      )}

      {isBackupModalOpen && (
        <BackupModal
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onResetDemo={handleResetDemo}
          onClearAll={handleClearAll}
          onClose={() => setIsBackupModalOpen(false)}
        />
      )}

      {isAndroidModalOpen && (
        <AndroidInstallModal onClose={() => setIsAndroidModalOpen(false)} />
      )}
    </div>
  );
}
