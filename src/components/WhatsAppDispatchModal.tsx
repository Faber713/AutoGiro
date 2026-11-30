import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Copy, Check, ExternalLink, Sparkles, Send } from 'lucide-react';
import { MaintenanceReminder, Vehicle, Client, WorkshopSettings } from '../types';
import {
  generateWhatsAppMessage,
  buildWhatsAppLink,
  WhatsAppTemplateType
} from '../services/predictiveEngine';

interface WhatsAppDispatchModalProps {
  reminder: MaintenanceReminder;
  vehicle?: Vehicle;
  client?: Client;
  settings: WorkshopSettings;
  onClose: () => void;
  onMarkContacted: (reminderId: string, notes?: string) => void;
}

export const WhatsAppDispatchModal: React.FC<WhatsAppDispatchModalProps> = ({
  reminder,
  vehicle,
  client,
  settings,
  onClose,
  onMarkContacted,
}) => {
  if (!vehicle || !client) return null;

  const [templateType, setTemplateType] = useState<WhatsAppTemplateType>('friendly');
  const [customMessage, setCustomMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [contactNotes, setContactNotes] = useState<string>('');

  useEffect(() => {
    const text = generateWhatsAppMessage(templateType, client, vehicle, reminder, settings);
    setCustomMessage(text);
  }, [templateType, client, vehicle, reminder, settings]);

  const handleCopy = () => {
    navigator.clipboard.writeText(customMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = () => {
    const link = buildWhatsAppLink(client.phone, customMessage);
    window.open(link, '_blank');
    onMarkContacted(reminder.id, contactNotes || 'Mensagem enviada via WhatsApp');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 fill-emerald-600 dark:fill-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Disparo de Mensagem WhatsApp
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pós-venda para {client.name} · {vehicle.plate} ({vehicle.model})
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

        {/* Corpo do Modal */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Seletor de Modelo de Mensagem */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Escolha o Tom da Mensagem:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTemplateType('friendly')}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                  templateType === 'friendly'
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>Lembrete Amistoso</div>
                <div className="text-[10px] font-normal text-slate-500 mt-0.5">Tom consultivo</div>
              </button>

              <button
                type="button"
                onClick={() => setTemplateType('preventive')}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                  templateType === 'preventive'
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>Alerta Preventivo</div>
                <div className="text-[10px] font-normal text-slate-500 mt-0.5">Segurança / Freio</div>
              </button>

              <button
                type="button"
                onClick={() => setTemplateType('post_service')}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all col-span-2 sm:col-span-1 ${
                  templateType === 'post_service'
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>Pós-Atendimento</div>
                <div className="text-[10px] font-normal text-slate-500 mt-0.5">Agradecimento</div>
              </button>
            </div>
          </div>

          {/* Prévia Editável da Mensagem */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Texto da Mensagem (Você pode editar antes de enviar):
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
              </button>
            </div>

            <textarea
              rows={8}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-white font-sans leading-relaxed focus:outline-hidden focus:border-emerald-500"
            />
          </div>

          {/* Nota interna opcional */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Nota interna da oficina (opcional):
            </label>
            <input
              type="text"
              value={contactNotes}
              onChange={(e) => setContactNotes(e.target.value)}
              placeholder="Ex: Cliente disse que vai agendar para a próxima quarta"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Footer com Botão de Disparo */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
          <div className="text-xs text-slate-500">
            Destinatário: <span className="font-mono font-bold text-slate-900 dark:text-white">{client.phone}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 shadow-md shadow-emerald-600/30 active:scale-95 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Abrir no WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
