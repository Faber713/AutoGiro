import { Wrench, Sun, Moon, Database, Plus, Smartphone } from 'lucide-react';
import { WorkshopSettings } from '../types';

interface HeaderProps {
  settings: WorkshopSettings;
  onToggleTheme: () => void;
  onOpenBackupModal: () => void;
  onOpenNewService: () => void;
  onOpenAndroidModal: () => void;
  activeTab: 'dashboard' | 'vehicles' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'vehicles' | 'settings') => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onToggleTheme,
  onOpenBackupModal,
  onOpenNewService,
  onOpenAndroidModal,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <Wrench className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  Auto<span className="text-orange-500">Giro</span>
                </span>
                <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-sm bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-400">
                  Pós-Venda
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none truncate max-w-[140px] sm:max-w-[200px]">
                {settings.workshopName}
              </p>
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Lembretes & Revisões
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vehicles')}
            className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'vehicles'
                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Clientes & Veículos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Oficina & Backup
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Alternador de Tema */}
          <button
            type="button"
            title={settings.theme === 'dark' ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>

          {/* Instalar no Celular Android */}
          <button
            type="button"
            title="Instalar no Celular Android"
            onClick={onOpenAndroidModal}
            className="h-10 px-3 rounded-xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">Instalar App</span>
          </button>

          {/* Backup & Portabilidade */}
          <button
            type="button"
            title="Backup e Dados JSON"
            onClick={onOpenBackupModal}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Database className="w-5 h-5" />
          </button>

          {/* Botão Nova O.S. (Desktop) */}
          <button
            type="button"
            onClick={onOpenNewService}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-sm font-semibold bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-600/25 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nova O.S.</span>
          </button>
        </div>
      </div>
    </header>
  );
};
