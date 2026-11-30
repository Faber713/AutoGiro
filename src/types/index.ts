export interface Client {
  id: string;
  name: string;
  phone: string; // WhatsApp format (Ex: 11999998888)
  document?: string; // CPF opcional
  notes?: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  clientId: string;
  plate: string; // Ex: ABC1D23 ou ABC-1234
  brand: string; // Ex: Volkswagen, Fiat, Chevrolet
  model: string; // Ex: Gol 1.6, Strada Freedom
  year: string; // Formato padrão brasileiro Ano Fabricação / Ano Modelo (Ex: 2010/2011)
  currentKm: number;
  avgDailyKm: number; // Média de KM diário calculada ou estimada (Ex: 35)
  lastServiceDate?: string;
  color?: string;
  notes?: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  description: string;
  type: 'part' | 'labor'; // Peça ou Mão de Obra
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  clientId: string;
  date: string; // YYYY-MM-DD
  kmAtService: number;
  items: ServiceItem[];
  totalAmount: number;
  notes?: string;
  warrantyInfo?: string; // Ex: "90 dias de garantia ou 5.000 km"
  createdAt: string;
}

export type ReminderCategory = 'oil' | 'timing_belt' | 'brakes' | 'filters' | 'suspension' | 'alignment' | 'general';
export type ReminderStatus = 'pending' | 'due_soon' | 'overdue' | 'contacted' | 'completed';

export interface MaintenanceReminder {
  id: string;
  vehicleId: string;
  clientId: string;
  serviceRecordId?: string;
  title: string; // Ex: "Troca de Óleo e Filtro (10.000 km)"
  category: ReminderCategory;
  targetKm?: number;
  targetDate: string; // YYYY-MM-DD por calendário
  estimatedDueDate: string; // YYYY-MM-DD calculada com base no KM diário
  status: ReminderStatus;
  lastNotifiedAt?: string;
  contactNotes?: string;
  createdAt: string;
}

export interface WorkshopSettings {
  workshopName: string;
  mechanicName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  cnpj?: string;
  defaultDailyKm: number; // Padrão: 35 km/dia
  oilIntervalMonths: number; // Padrão: 6 meses
  oilIntervalKm: number; // Padrão: 10000 km
  timingBeltYears: number; // Padrão: 3 anos
  timingBeltKm: number; // Padrão: 50000 km
  brakeCheckMonths: number; // Padrão: 12 meses
  brakeCheckKm: number; // Padrão: 10000 km
  theme: 'dark' | 'light';
}

export interface AppBackupData {
  version: string;
  exportedAt: string;
  clients: Client[];
  vehicles: Vehicle[];
  services: ServiceRecord[];
  reminders: MaintenanceReminder[];
  settings: WorkshopSettings;
}

export interface SearchMatch {
  type: 'vehicle' | 'client';
  vehicle?: Vehicle;
  client?: Client;
  subtitle: string;
  title: string;
}
