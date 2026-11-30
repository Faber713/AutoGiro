import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Car, User, Wrench, FileText, ArrowRight } from 'lucide-react';
import { Client, Vehicle } from '../types';
import { PlateBadge } from './PlateBadge';

interface UniversalSearchProps {
  vehicles: Vehicle[];
  clients: Client[];
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenNewService: (vehicleId: string) => void;
  onOpenDigitalRecord: (vehicle: Vehicle) => void;
}

export const UniversalSearch: React.FC<UniversalSearchProps> = ({
  vehicles,
  clients,
  onSelectVehicle,
  onOpenNewService,
  onOpenDigitalRecord,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cleanQuery = query.toLowerCase().trim().replace(/[-\s]/g, '');

  const filteredResults = query.trim().length >= 1
    ? vehicles.map((v) => {
        const client = clients.find((c) => c.id === v.clientId);
        const plateClean = v.plate.toLowerCase().replace(/[-\s]/g, '');
        const clientNameClean = (client?.name || '').toLowerCase();
        const clientPhoneClean = (client?.phone || '').replace(/\D/g, '');
        const modelClean = `${v.brand} ${v.model}`.toLowerCase();

        const matchesPlate = plateClean.includes(cleanQuery);
        const matchesClient = clientNameClean.includes(query.toLowerCase());
        const matchesPhone = clientPhoneClean.includes(cleanQuery);
        const matchesModel = modelClean.includes(query.toLowerCase());

        const score = matchesPlate ? 10 : matchesClient ? 8 : matchesPhone ? 6 : matchesModel ? 4 : 0;

        return {
          vehicle: v,
          client,
          matches: matchesPlate || matchesClient || matchesPhone || matchesModel,
          score,
        };
      })
      .filter((r) => r.matches)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
    : [];

  return (
    <div ref={containerRef} className="relative w-full max-w-xl mx-auto">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Buscar por placa (ex: BRA2E19) ou nome do cliente..."
          className="w-full h-11 pl-10 pr-9 rounded-xl text-sm font-medium transition-all outline-hidden border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 shadow-xs"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl backdrop-blur-md">
          {filteredResults.length === 0 ? (
            <div className="py-6 px-4 text-center">
              <Car className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Nenhum veículo ou cliente encontrado para &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tente buscar apenas os 3 primeiros dígitos da placa ou o primeiro nome.
              </p>
            </div>
          ) : (
            <div className="py-1 divide-y divide-slate-100 dark:divide-slate-800/80">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Resultados encontrados ({filteredResults.length})
              </div>
              {filteredResults.map(({ vehicle, client }) => (
                <div
                  key={vehicle.id}
                  className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div
                    onClick={() => {
                      onSelectVehicle(vehicle);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                  >
                    <PlateBadge plate={vehicle.plate} size="sm" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {vehicle.brand} {vehicle.model}
                        <span className="ml-1.5 text-xs font-normal text-slate-500">
                          {vehicle.year} · {vehicle.currentKm.toLocaleString('pt-BR')} km
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        <User className="w-3 h-3 shrink-0" />
                        <span className="truncate">{client?.name || 'Sem cliente'}</span>
                        {client?.phone && (
                          <>
                            <span>·</span>
                            <span>{client.phone}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Ações rápidas */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Prontuário Digital do Veículo"
                      onClick={() => {
                        onOpenDigitalRecord(vehicle);
                        setIsOpen(false);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Registrar Novo Serviço"
                      onClick={() => {
                        onOpenNewService(vehicle.id);
                        setIsOpen(false);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors"
                    >
                      <Wrench className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectVehicle(vehicle);
                        setIsOpen(false);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
