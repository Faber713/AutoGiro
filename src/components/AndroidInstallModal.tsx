import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  Terminal,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Usb,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidInstallModalProps {
  onClose: () => void;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ onClose }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCommands, setCopiedCommands] = useState(false);
  const [activeTab, setActiveTab] = useState<'pwa' | 'apk'>('pwa');

  const currentAppUrl = window.location.href;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentAppUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const adbCommands = `# 1. No terminal do seu computador com o celular no cabo USB:
# Verifique se o aparelho é listado pelo ADB:
adb devices

# 2. Para empacotar este projeto como APK nativo com Capacitor:
npm install @capacitor/core @capacitor/android
npx cap init AutoGiro com.autogiro.oficina --web-dir dist
npm run build
npx cap add android

# 3. Compilar o APK e instalar diretamente no celular conectado via USB:
cd android
./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk`;

  const handleCopyCommands = () => {
    navigator.clipboard.writeText(adbCommands);
    setCopiedCommands(true);
    setTimeout(() => setCopiedCommands(false), 2000);
  };

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(currentAppUrl)}&bgcolor=0f172a&color=ffffff&margin=8`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-xl my-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-600/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Instalar AutoGiro no Android
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Instale no seu celular como app nativo ou gere o APK para USB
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

        {/* Abas */}
        <div className="p-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'pwa'
                ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Instalar Direto no Celular (Recomendado)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apk')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'apk'
                ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Usb className="w-4 h-4" />
            <span>Gerar APK & Cabo USB (ADB)</span>
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {activeTab === 'pwa' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/60 dark:bg-emerald-950/20 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-400 mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Instalação Instantânea em 1 Toque (WebAPK do Android)
                </div>
                O Android gera um aplicativo nativo completo com ícone na gaveta de apps, tela cheia sem barra de navegador, suporte offline e banco de dados local da sua oficina.
              </div>

              {/* Botão de instalação direta se o navegador permitir */}
              {isInstallable && (
                <button
                  type="button"
                  onClick={async () => {
                    await install();
                  }}
                  className="w-full h-12 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-600/30 transition-all"
                >
                  <Download className="w-5 h-5" />
                  <span>Instalar Aplicativo no Android Agora</span>
                </button>
              )}

              {isInstalled && (
                <div className="p-3 text-center rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Aplicativo já instalado neste dispositivo!
                </div>
              )}

              {/* QR Code para abrir no celular conectado */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-36 h-36 bg-slate-900 rounded-xl p-2 flex items-center justify-center shrink-0 border border-slate-700">
                  <img
                    src={qrCodeUrl}
                    alt="QR Code AutoGiro"
                    className="w-full h-full rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-2">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    Abra no seu Celular em 3 segundos:
                  </div>
                  <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1 text-left list-decimal list-inside">
                    <li>Aponte a câmera do seu Android para o QR Code ao lado.</li>
                    <li>No Google Chrome, toque nos <strong>3 pontinhos (⋮)</strong> no canto superior.</li>
                    <li>Toque em <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>.</li>
                  </ol>
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link'}</span>
                    </button>
                    <a
                      href={currentAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Abrir link</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <div className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                  <Usb className="w-4 h-4" />
                  Nota sobre o Cabo USB conectado ao seu Computador
                </div>
                <p>
                  O servidor deste ambiente roda em um container seguro de nuvem do Google Cloud. Como o cabo USB está conectado na porta física do seu computador pessoal, o comando <code className="font-mono font-bold">adb</code> deve ser executado no terminal da sua máquina para transferir o APK direto ao seu aparelho.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-orange-500" />
                    Comandos para Gerar e Instalar via USB (ADB)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCommands}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                  >
                    {copiedCommands ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCommands ? 'Comandos Copiados!' : 'Copiar'}</span>
                  </button>
                </div>

                <pre className="p-3 rounded-xl bg-slate-950 text-slate-200 font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
                  {adbCommands}
                </pre>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <strong>Dica de desenvolvedor:</strong> No celular Android, certifique-se de que a opção <strong>&ldquo;Depuração USB&rdquo;</strong> está ativa em <em>Configurações &gt; Opções do Desenvolvedor</em> para o comando <code className="font-mono">adb install</code> ter permissão de instalar o arquivo.
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
