import {
  Client,
  Vehicle,
  ServiceRecord,
  MaintenanceReminder,
  WorkshopSettings,
  AppBackupData
} from '../types';

const STORAGE_KEYS = {
  CLIENTS: 'autogiro_clients_v1',
  VEHICLES: 'autogiro_vehicles_v1',
  SERVICES: 'autogiro_services_v1',
  REMINDERS: 'autogiro_reminders_v1',
  SETTINGS: 'autogiro_settings_v1',
};

export const DEFAULT_SETTINGS: WorkshopSettings = {
  workshopName: 'AutoGiro Mecânica Especializada',
  mechanicName: 'Mestre Paulinho',
  phone: '11987654321',
  address: 'Av. dos Bandeirantes, 1420 - Vila Nova',
  city: 'São Paulo',
  state: 'SP',
  cnpj: '34.567.890/0001-12',
  defaultDailyKm: 35,
  oilIntervalMonths: 6,
  oilIntervalKm: 10000,
  timingBeltYears: 3,
  timingBeltKm: 50000,
  brakeCheckMonths: 12,
  brakeCheckKm: 10000,
  theme: 'dark',
};

// Dados de demonstração realistas para inicialização instantânea
export const INITIAL_DEMO_DATA: {
  clients: Client[];
  vehicles: Vehicle[];
  services: ServiceRecord[];
  reminders: MaintenanceReminder[];
} = {
  clients: [
    {
      id: 'cli-1',
      name: 'Carlos Eduardo Silveira',
      phone: '11981234567',
      document: '284.195.408-22',
      notes: 'Cliente fiel desde 2022. Usa o carro para trabalhar na região metropolitana.',
      createdAt: '2025-04-10T10:00:00.000Z',
    },
    {
      id: 'cli-2',
      name: 'Mariana Lopes Rocha',
      phone: '11972345678',
      document: '312.449.818-05',
      notes: 'Roda pouco, média de 18 km/dia. Prioriza revisões por tempo.',
      createdAt: '2025-06-15T14:30:00.000Z',
    },
    {
      id: 'cli-3',
      name: 'Roberto Miranda Almeida',
      phone: '11993456789',
      document: '189.563.228-91',
      notes: 'Motorista de aplicativo. Roda cerca de 95 km/dia.',
      createdAt: '2025-08-01T09:15:00.000Z',
    },
    {
      id: 'cli-4',
      name: 'Juliana Barbosa Ferreira',
      phone: '11964567890',
      document: '402.771.638-34',
      notes: 'Sempre solicita nota fiscal e prontuário digital detalhado.',
      createdAt: '2025-09-20T16:00:00.000Z',
    },
  ],
  vehicles: [
    {
      id: 'veh-1',
      clientId: 'cli-1',
      plate: 'BRA2E19',
      brand: 'Fiat',
      model: 'Strada Freedom 1.3 Firefly',
      year: '2021/2022',
      currentKm: 48600,
      avgDailyKm: 42,
      lastServiceDate: '2026-05-10',
      color: 'Branco Banchisa',
      notes: 'Troca de óleo sempre com filtro original.',
      createdAt: '2025-04-10T10:05:00.000Z',
    },
    {
      id: 'veh-2',
      clientId: 'cli-2',
      plate: 'RIO9F42',
      brand: 'Volkswagen',
      model: 'Gol 1.6 MSI TotalFlex',
      year: '2019/2020',
      currentKm: 34200,
      avgDailyKm: 18,
      lastServiceDate: '2026-04-15',
      color: 'Prata Sirius',
      notes: 'Veículo de passeio particular.',
      createdAt: '2025-06-15T14:35:00.000Z',
    },
    {
      id: 'veh-3',
      clientId: 'cli-3',
      plate: 'KLY-4821',
      brand: 'Chevrolet',
      model: 'Onix Plus LTZ 1.0 Turbo',
      year: '2020/2021',
      currentKm: 89400,
      avgDailyKm: 95,
      lastServiceDate: '2026-08-05',
      color: 'Preto Ouro Negro',
      notes: 'Uso intenso diário. Atenção à correia dentada banhada a óleo.',
      createdAt: '2025-08-01T09:20:00.000Z',
    },
    {
      id: 'veh-4',
      clientId: 'cli-4',
      plate: 'MER3H55',
      brand: 'Toyota',
      model: 'Corolla XEi 2.0 Dynamic Force',
      year: '2022/2022',
      currentKm: 52100,
      avgDailyKm: 30,
      lastServiceDate: '2026-07-12',
      color: 'Cinza Celestial',
      notes: 'Todas as revisões preventivas em dia.',
      createdAt: '2025-09-20T16:05:00.000Z',
    },
  ],
  services: [
    {
      id: 'srv-1',
      vehicleId: 'veh-1',
      clientId: 'cli-1',
      date: '2026-05-10',
      kmAtService: 42000,
      items: [
        { id: 'item-1', description: 'Óleo Sintético 0W20 Mopar (4L)', type: 'part', quantity: 4, unitPrice: 65, totalPrice: 260 },
        { id: 'item-2', description: 'Filtro de Óleo Fram', type: 'part', quantity: 1, unitPrice: 45, totalPrice: 45 },
        { id: 'item-3', description: 'Filtro de Combustível', type: 'part', quantity: 1, unitPrice: 38, totalPrice: 38 },
        { id: 'item-4', description: 'Mão de obra troca de óleo e filtros', type: 'labor', quantity: 1, unitPrice: 100, totalPrice: 100 },
      ],
      totalAmount: 443,
      warrantyInfo: 'Garantia de 90 dias ou 5.000 km',
      notes: 'Freios e suspensão inspecionados sem folgas.',
      createdAt: '2026-05-10T11:00:00.000Z',
    },
    {
      id: 'srv-2',
      vehicleId: 'veh-2',
      clientId: 'cli-2',
      date: '2026-04-15',
      kmAtService: 31000,
      items: [
        { id: 'item-5', description: 'Óleo 5W40 Castrol Magnatec (4L)', type: 'part', quantity: 4, unitPrice: 58, totalPrice: 232 },
        { id: 'item-6', description: 'Filtro de Ar do Motor', type: 'part', quantity: 1, unitPrice: 40, totalPrice: 40 },
        { id: 'item-7', description: 'Filtro de Cabine (Ar-Condicionado) + Higienização', type: 'part', quantity: 1, unitPrice: 95, totalPrice: 95 },
        { id: 'item-8', description: 'Mão de obra de revisão periódica', type: 'labor', quantity: 1, unitPrice: 120, totalPrice: 120 },
      ],
      totalAmount: 487,
      warrantyInfo: '90 dias peças e serviços',
      notes: 'Bateria com 85% de vida útil.',
      createdAt: '2026-04-15T15:30:00.000Z',
    },
    {
      id: 'srv-3',
      vehicleId: 'veh-3',
      clientId: 'cli-3',
      date: '2026-08-05',
      kmAtService: 81500,
      items: [
        { id: 'item-9', description: 'Óleo Dexos1 Gen3 0W20 Sintético (4L)', type: 'part', quantity: 4, unitPrice: 68, totalPrice: 272 },
        { id: 'item-10', description: 'Filtro de Óleo Original GM', type: 'part', quantity: 1, unitPrice: 52, totalPrice: 52 },
        { id: 'item-11', description: 'Jogo de Pastilhas de Freio Cobreq Cerâmica', type: 'part', quantity: 1, unitPrice: 220, totalPrice: 220 },
        { id: 'item-12', description: 'Mão de obra substituição freios dianteiros', type: 'labor', quantity: 1, unitPrice: 150, totalPrice: 150 },
      ],
      totalAmount: 694,
      warrantyInfo: '180 dias ou 10.000 km',
      notes: 'Discos retificados dentro da espessura de segurança.',
      createdAt: '2026-08-05T10:00:00.000Z',
    },
  ],
  reminders: [
    {
      id: 'rem-1',
      vehicleId: 'veh-3',
      clientId: 'cli-3',
      serviceRecordId: 'srv-3',
      title: 'Troca de Óleo e Filtro (Óleo Dexos1 0W20)',
      category: 'oil',
      targetKm: 91500,
      targetDate: '2026-11-05',
      estimatedDueDate: '2026-11-04', // Vence em cerca de 6 dias pela rodagem de 95km/dia!
      status: 'due_soon',
      createdAt: '2026-08-05T10:05:00.000Z',
    },
    {
      id: 'rem-2',
      vehicleId: 'veh-2',
      clientId: 'cli-2',
      serviceRecordId: 'srv-2',
      title: 'Revisão Periódica por Tempo (Troca de Óleo e Filtros)',
      category: 'oil',
      targetKm: 41000,
      targetDate: '2026-10-15', // Venceu há 14 dias!
      estimatedDueDate: '2026-10-15',
      status: 'overdue',
      createdAt: '2026-04-15T15:35:00.000Z',
    },
    {
      id: 'rem-3',
      vehicleId: 'veh-1',
      clientId: 'cli-1',
      serviceRecordId: 'srv-1',
      title: 'Troca de Óleo e Revisão Preventiva (10.000 km)',
      category: 'oil',
      targetKm: 52000,
      targetDate: '2026-11-10',
      estimatedDueDate: '2026-11-10', // Vence em 12 dias
      status: 'due_soon',
      createdAt: '2026-05-10T11:05:00.000Z',
    },
    {
      id: 'rem-4',
      vehicleId: 'veh-1',
      clientId: 'cli-1',
      serviceRecordId: 'srv-1',
      title: 'Revisão de Pastilhas e Fluido de Freio DOT 4',
      category: 'brakes',
      targetKm: 52000,
      targetDate: '2026-11-20',
      estimatedDueDate: '2026-11-20',
      status: 'due_soon',
      createdAt: '2026-05-10T11:06:00.000Z',
    },
    {
      id: 'rem-5',
      vehicleId: 'veh-4',
      clientId: 'cli-4',
      title: 'Revisão dos 60.000 km (Fluidos, Velas Iridium e Filtros)',
      category: 'general',
      targetKm: 60000,
      targetDate: '2027-01-15',
      estimatedDueDate: '2027-01-15',
      status: 'pending',
      createdAt: '2025-09-20T16:10:00.000Z',
    },
    {
      id: 'rem-6',
      vehicleId: 'veh-3',
      clientId: 'cli-3',
      title: 'Inspeção da Correia Dentada e Bomba d\'Água (90.000 km)',
      category: 'timing_belt',
      targetKm: 90000,
      targetDate: '2026-10-25',
      estimatedDueDate: '2026-10-25',
      status: 'contacted',
      lastNotifiedAt: '2026-10-24T14:20:00.000Z',
      contactNotes: 'Cliente informou que trará o carro na próxima terça-feira.',
      createdAt: '2026-08-05T10:10:00.000Z',
    },
  ],
};

class StorageService {
  private get<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;
      return JSON.parse(data) as T;
    } catch {
      return defaultValue;
    }
  }

  private set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Erro ao salvar no storage [${key}]:`, e);
    }
  }

  public init(): void {
    // Se não houver clientes salvos, carrega dados de demonstração
    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
      this.resetToDemo();
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      this.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    }
  }

  public getSettings(): WorkshopSettings {
    return this.get<WorkshopSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  public saveSettings(settings: WorkshopSettings): void {
    this.set(STORAGE_KEYS.SETTINGS, settings);
  }

  public getClients(): Client[] {
    return this.get<Client[]>(STORAGE_KEYS.CLIENTS, []);
  }

  public saveClient(client: Client): void {
    const clients = this.getClients();
    const index = clients.findIndex((c) => c.id === client.id);
    if (index >= 0) {
      clients[index] = client;
    } else {
      clients.unshift(client);
    }
    this.set(STORAGE_KEYS.CLIENTS, clients);
  }

  public deleteClient(clientId: string): void {
    const clients = this.getClients().filter((c) => c.id !== clientId);
    this.set(STORAGE_KEYS.CLIENTS, clients);

    // Remove veículos vinculados
    const vehiclesToRemove = this.getVehicles().filter((v) => v.clientId === clientId);
    vehiclesToRemove.forEach((v) => this.deleteVehicle(v.id));
  }

  public getVehicles(): Vehicle[] {
    const raw = this.get<Vehicle[]>(STORAGE_KEYS.VEHICLES, []);
    return raw.map((v) => {
      let yearStr = String(v.year ?? '').trim();
      // Se for apenas 4 dígitos numéricos (ex: 2018), normaliza para '2018/2019' ou '2018/2018'
      if (/^\d{4}$/.test(yearStr)) {
        yearStr = `${yearStr}/${yearStr}`;
      }
      return {
        ...v,
        year: yearStr || '2020/2021',
      };
    });
  }

  public saveVehicle(vehicle: Vehicle): void {
    const vehicles = this.getVehicles();
    const index = vehicles.findIndex((v) => v.id === vehicle.id);
    if (index >= 0) {
      vehicles[index] = vehicle;
    } else {
      vehicles.unshift(vehicle);
    }
    this.set(STORAGE_KEYS.VEHICLES, vehicles);
  }

  public deleteVehicle(vehicleId: string): void {
    const vehicles = this.getVehicles().filter((v) => v.id !== vehicleId);
    this.set(STORAGE_KEYS.VEHICLES, vehicles);

    // Remove serviços vinculados
    const services = this.getServices().filter((s) => s.vehicleId !== vehicleId);
    this.set(STORAGE_KEYS.SERVICES, services);

    // Remove lembretes vinculados
    const reminders = this.getReminders().filter((r) => r.vehicleId !== vehicleId);
    this.set(STORAGE_KEYS.REMINDERS, reminders);
  }

  public getServices(): ServiceRecord[] {
    return this.get<ServiceRecord[]>(STORAGE_KEYS.SERVICES, []);
  }

  public saveService(service: ServiceRecord): void {
    const services = this.getServices();
    const index = services.findIndex((s) => s.id === service.id);
    if (index >= 0) {
      services[index] = service;
    } else {
      services.unshift(service);
    }
    this.set(STORAGE_KEYS.SERVICES, services);

    // Atualiza KM atual do veículo e data do último serviço
    const vehicles = this.getVehicles();
    const vehicle = vehicles.find((v) => v.id === service.vehicleId);
    if (vehicle) {
      if (service.kmAtService > vehicle.currentKm) {
        vehicle.currentKm = service.kmAtService;
      }
      vehicle.lastServiceDate = service.date;
      this.saveVehicle(vehicle);
    }
  }

  public deleteService(serviceId: string): void {
    const services = this.getServices().filter((s) => s.id !== serviceId);
    this.set(STORAGE_KEYS.SERVICES, services);
  }

  public getReminders(): MaintenanceReminder[] {
    return this.get<MaintenanceReminder[]>(STORAGE_KEYS.REMINDERS, []);
  }

  public saveReminder(reminder: MaintenanceReminder): void {
    const reminders = this.getReminders();
    const index = reminders.findIndex((r) => r.id === reminder.id);
    if (index >= 0) {
      reminders[index] = reminder;
    } else {
      reminders.unshift(reminder);
    }
    this.set(STORAGE_KEYS.REMINDERS, reminders);
  }

  public markReminderContacted(reminderId: string, notes?: string): void {
    const reminders = this.getReminders();
    const reminder = reminders.find((r) => r.id === reminderId);
    if (reminder) {
      reminder.status = 'contacted';
      reminder.lastNotifiedAt = new Date().toISOString();
      if (notes) {
        reminder.contactNotes = notes;
      }
      this.saveReminder(reminder);
    }
  }

  public deleteReminder(reminderId: string): void {
    const reminders = this.getReminders().filter((r) => r.id !== reminderId);
    this.set(STORAGE_KEYS.REMINDERS, reminders);
  }

  /**
   * Exporta todos os dados da oficina em formato JSON
   */
  public exportBackup(): string {
    const backup: AppBackupData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      clients: this.getClients(),
      vehicles: this.getVehicles(),
      services: this.getServices(),
      reminders: this.getReminders(),
      settings: this.getSettings(),
    };
    return JSON.stringify(backup, null, 2);
  }

  /**
   * Importa e restaura backup a partir de JSON
   */
  public importBackup(jsonString: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonString) as Partial<AppBackupData>;
      if (!data.clients || !data.vehicles || !data.services || !data.reminders) {
        return {
          success: false,
          message: 'O arquivo JSON não possui a estrutura válida do AutoGiro.',
        };
      }

      this.set(STORAGE_KEYS.CLIENTS, data.clients);
      this.set(STORAGE_KEYS.VEHICLES, data.vehicles);
      this.set(STORAGE_KEYS.SERVICES, data.services);
      this.set(STORAGE_KEYS.REMINDERS, data.reminders);
      if (data.settings) {
        this.set(STORAGE_KEYS.SETTINGS, data.settings);
      }

      return {
        success: true,
        message: `Backup restaurado com sucesso! (${data.clients.length} clientes, ${data.vehicles.length} veículos, ${data.services.length} serviços).`,
      };
    } catch {
      return {
        success: false,
        message: 'Falha ao processar arquivo: JSON inválido ou corrompido.',
      };
    }
  }

  /**
   * Restaura os dados de demonstração
   */
  public resetToDemo(): void {
    this.set(STORAGE_KEYS.CLIENTS, INITIAL_DEMO_DATA.clients);
    this.set(STORAGE_KEYS.VEHICLES, INITIAL_DEMO_DATA.vehicles);
    this.set(STORAGE_KEYS.SERVICES, INITIAL_DEMO_DATA.services);
    this.set(STORAGE_KEYS.REMINDERS, INITIAL_DEMO_DATA.reminders);
  }

  /**
   * Limpa todos os dados
   */
  public clearAll(): void {
    this.set(STORAGE_KEYS.CLIENTS, []);
    this.set(STORAGE_KEYS.VEHICLES, []);
    this.set(STORAGE_KEYS.SERVICES, []);
    this.set(STORAGE_KEYS.REMINDERS, []);
  }
}

export const storageService = new StorageService();
