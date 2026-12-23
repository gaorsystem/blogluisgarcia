import React, { useState } from 'react';
import {
  Download,
  X,
  Share,
  MoreVertical,
  PlusSquare,
  ExternalLink,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  tone?: 'default' | 'calm';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInAppBrowser, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Hide when already running as an installed standalone mobile app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      setIsPrompting(true);
      try {
        const result = await install();
        if (result === 'unavailable') {
          setShowGuide(true);
        }
      } finally {
        setIsPrompting(false);
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    });
  };

  const btnClass = isInstallable
    ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F7F3EB] bg-[#16243B] hover:bg-[#243958] dark:bg-[#DCE6F0] dark:hover:bg-[#EBF1F7] dark:text-[#0D1522] rounded-full shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70'
    : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#16243B] dark:text-[#DCE6F0] bg-[#FFFDF9]/90 dark:bg-[#182538] hover:bg-[#EAE4D9] dark:hover:bg-[#22324A] border border-[#D8D1C4] dark:border-[#2B3E59] rounded-full shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPrompting}
        className={btnClass}
      >
        {isPrompting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download
            className={`w-3.5 h-3.5 ${
              isInstallable ? '' : 'text-[#4F6A85] dark:text-[#93ABC4]'
            }`}
          />
        )}
        <span>Instalar</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#0D1522]/70 backdrop-blur-xs p-0 sm:p-4 whitespace-normal text-left"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Instalar Adentro escampa"
        >
          <div
            className="w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-[#FFFDF9] dark:bg-[#131E2E] border-t sm:border border-[#DFD8CB] dark:border-[#24364F] shadow-2xl overflow-hidden animate-feed-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top ribbon */}
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-[#2D445E] via-[#6B86A1] to-[#98AEC2]"
            />

            <div className="p-5 sm:p-6 space-y-4">
              {/* App Identity Card */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="Adentro escampa"
                    className="w-12 h-12 rounded-2xl shrink-0 shadow-sm border border-[#DFD8CB] dark:border-[#273B56]"
                  />
                  <div className="min-w-0">
                    <h3 className="font-lora text-base font-semibold text-[#16243B] dark:text-[#EDF2F7] leading-tight truncate">
                      Adentro escampa
                    </h3>
                    <p className="font-code text-[11px] text-[#546E89] dark:text-[#8FA8C3] mt-0.5 truncate">
                      por Luis Garcia · App web
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Cerrar"
                  className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Device-Specific Real Install Steps */}
              {isInAppBrowser ? (
                <div className="space-y-2.5 text-xs text-[#334861] dark:text-[#C5D2DF] leading-relaxed font-sans">
                  <p className="text-[#16243B] dark:text-[#E9EFF6] font-medium">
                    Estás dentro del navegador de otra app. Para instalar el acceso en tu pantalla de inicio:
                  </p>
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      1
                    </span>
                    <p>
                      Toca el menú <MoreVertical className="w-3.5 h-3.5 inline mx-0.5" /> o{' '}
                      <strong>···</strong> y elige{' '}
                      <strong>&laquo;Abrir en {isIOS ? 'Safari' : 'Chrome'}&raquo;</strong>{' '}
                      <ExternalLink className="w-3 h-3 inline ml-0.5 opacity-80" />.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      2
                    </span>
                    <p>
                      Una vez ahí, pulsa <strong>Instalar</strong> y se agregará como app a tu móvil.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#EDF2F6] dark:bg-[#1A293D] border border-[#CDD9E5] dark:border-[#2A3F5B] text-[#16243B] dark:text-[#DCE6F0] text-xs font-code font-semibold cursor-pointer active:scale-[0.99]"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3B6D5C] dark:text-[#8FD1B8]" />
                        <span>Enlace copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar enlace</span>
                      </>
                    )}
                  </button>
                </div>
              ) : isIOS ? (
                <div className="space-y-2.5 text-xs text-[#334861] dark:text-[#C5D2DF] leading-relaxed font-sans">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      1
                    </span>
                    <p>
                      Pulsa el botón <strong>Compartir</strong>{' '}
                      <Share className="w-3.5 h-3.5 inline mx-0.5 text-[#4F6A85] dark:text-[#93ABC4]" />{' '}
                      en la barra de Safari.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      2
                    </span>
                    <p>
                      Desliza y toca{' '}
                      <strong>&laquo;Añadir a pantalla de inicio&raquo;</strong>{' '}
                      <PlusSquare className="w-3.5 h-3.5 inline mx-0.5 text-[#4F6A85] dark:text-[#93ABC4]" />.
                    </p>
                  </div>
                </div>
              ) : isAndroid ? (
                <div className="space-y-2.5 text-xs text-[#334861] dark:text-[#C5D2DF] leading-relaxed font-sans">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      1
                    </span>
                    <p>
                      Toca el menú <MoreVertical className="w-3.5 h-3.5 inline mx-0.5" /> arriba a la
                      derecha en tu navegador.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#19273B] border border-[#E2DBD0] dark:border-[#273B56]">
                    <span className="w-5 h-5 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] flex items-center justify-center font-bold shrink-0 text-[11px] font-code">
                      2
                    </span>
                    <p>
                      Selecciona <strong>&laquo;Instalar aplicación&raquo;</strong> o{' '}
                      <strong>&laquo;Añadir a pantalla de inicio&raquo;</strong> para crear el acceso
                      directo real.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#334861] dark:text-[#C5D2DF] leading-relaxed font-sans">
                  Abre el menú de tu navegador <MoreVertical className="w-3.5 h-3.5 inline" /> o el
                  ícono de instalar en la barra de direcciones y elige{' '}
                  <strong>&laquo;Instalar Adentro escampa&raquo;</strong> para abrirla como app.
                </p>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer font-sans"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
