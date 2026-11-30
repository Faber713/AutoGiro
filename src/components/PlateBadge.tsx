import React from 'react';

interface PlateBadgeProps {
  plate: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PlateBadge: React.FC<PlateBadgeProps> = ({ plate, size = 'md' }) => {
  const clean = plate.toUpperCase().trim();
  // Padrão Mercosul: 3 letras, 1 número, 1 letra, 2 números (ex: BRA2E19)
  const isMercosul = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(clean.replace(/[-\s]/g, ''));

  if (size === 'sm') {
    return (
      <span className="inline-flex items-center font-mono font-bold tracking-wider px-2 py-0.5 rounded border border-slate-400/40 bg-slate-900 text-slate-100 text-xs shadow-xs">
        {clean}
      </span>
    );
  }

  if (isMercosul) {
    const formatted = clean.replace(/[-\s]/g, '');
    const part1 = formatted.slice(0, 3);
    const part2 = formatted.slice(3);

    return (
      <div className={`inline-flex flex-col rounded-md border-2 border-slate-900 bg-white text-slate-950 font-mono shadow-sm overflow-hidden select-none shrink-0 ${
        size === 'lg' ? 'w-36' : 'w-28'
      }`}>
        {/* Faixa Azul Mercosul */}
        <div className="bg-[#003399] text-white flex items-center justify-between px-1.5 py-0.5">
          <span className="text-[7px] font-sans font-bold tracking-widest leading-none">BRASIL</span>
          <div className="w-2 h-1.5 bg-yellow-400 rounded-xs flex items-center justify-center">
            <div className="w-1 h-0.5 bg-blue-600 rounded-full"></div>
          </div>
        </div>
        {/* Caracteres da Placa */}
        <div className={`font-black text-center tracking-widest text-slate-900 ${
          size === 'lg' ? 'text-lg py-1' : 'text-sm py-0.5'
        }`}>
          {part1}&bull;{part2}
        </div>
      </div>
    );
  }

  // Padrão Tradicional Cinza (Ex: ABC-1234)
  return (
    <div className={`inline-flex flex-col rounded-md border-2 border-slate-600 bg-slate-200 text-slate-950 font-mono shadow-sm overflow-hidden select-none shrink-0 ${
      size === 'lg' ? 'w-36' : 'w-28'
    }`}>
      <div className="bg-slate-300 text-slate-700 text-[8px] font-sans font-semibold text-center py-0.5 uppercase tracking-wider border-b border-slate-400">
        BRASIL
      </div>
      <div className={`font-black text-center tracking-widest text-slate-900 ${
        size === 'lg' ? 'text-lg py-1' : 'text-sm py-0.5'
      }`}>
        {clean}
      </div>
    </div>
  );
};
