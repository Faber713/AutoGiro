import React from 'react';
import { Calendar, Car, Plus, Database } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'dashboard' | 'vehicles' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'vehicles' | 'settings') => void;
  onOpenNewService: () => void;
  pendingCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewService,
  pendingCount,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 h-16 flex items-center justify-around select-none">
      {/* Tab 1: Dashboard / Lembretes */}
      <button
        type="button"
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] transition-colors relative ${
          activeTab === 'dashboard'
            ? 'text-orange-600 dark:text-orange-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Calendar className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] mt-1 tracking-tight">Lembretes</span>
        {pendingCount > 0 && (
          <span className="absolute top-2 right-1/2 translate-x-3 w-2 h-2 rounded-full bg-amber-500"></span>
        )}
      </button>

      {/* Botão Central Destacado: Nova O.S. */}
      <button
        type="button"
        onClick={onOpenNewService}
        className="flex flex-col items-center justify-center -translate-y-3 z-50 group min-w-[56px]"
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-orange-600/35 group-active:scale-95 transition-transform">
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </div>
        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 mt-1">Nova O.S.</span>
      </button>

      {/* Tab 2: Veículos & Clientes */}
      <button
        type="button"
        onClick={() => setActiveTab('vehicles')}
        className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] transition-colors ${
          activeTab === 'vehicles'
            ? 'text-orange-600 dark:text-orange-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Car className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] mt-1 tracking-tight">Veículos</span>
      </button>

      {/* Tab 3: Configurações & Backup */}
      <button
        type="button"
        onClick={() => setActiveTab('settings')}
        className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] transition-colors ${
          activeTab === 'settings'
            ? 'text-orange-600 dark:text-orange-400 font-bold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Database className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] mt-1 tracking-tight">Backup</span>
      </button>
    </div>
  );
};
