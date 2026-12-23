import React, { useState } from 'react';
import { Download, X, Share } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  tone?: 'default' | 'calm';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return null;
  }

  const primaryBtnClass =
    'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F7F3EB] bg-[#2C425B] hover:bg-[#1E3147] dark:bg-[#6F8AA6] dark:hover:bg-[#849FB9] dark:text-[#0D1522] rounded-full shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer';

  const secondaryBtnClass =
    'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#16243B] dark:text-[#DCE6F0] bg-[#FFFDF9]/90 dark:bg-[#182538] hover:bg-[#EAE4D9] dark:hover:bg-[#22324A] border border-[#D8D1C4] dark:border-[#2B3E59] rounded-full shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer';

  const iconAccentClass = 'text-[#4F6A85] dark:text-[#93ABC4]';
  const badgeNumClass = 'bg-[#3A536D]';

  // Chromium / Android / Desktop native install prompt
  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={primaryBtnClass}>
        <Download className="w-3.5 h-3.5" />
        <span>Instalar</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={secondaryBtnClass}
        >
          <Download className={`w-3.5 h-3.5 ${iconAccentClass}`} />
          <span>Instalar</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0D1522]/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD9CE] dark:border-[#253750] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bricolage text-base font-bold text-[#16243B] dark:text-[#E9EFF6]">
                  Instalar en tu dispositivo
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 text-slate-400 hover:text-[#16243B] dark:hover:text-white rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs text-[#334863] dark:text-[#B9CADB] leading-relaxed">
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#1B293D] border border-[#E2DBD0] dark:border-[#2B3E59]">
                  <span
                    className={`w-5 h-5 rounded-full ${badgeNumClass} text-white flex items-center justify-center font-bold shrink-0 text-[11px]`}
                  >
                    1
                  </span>
                  <p>
                    Pulsa el botón <strong>Compartir</strong>{' '}
                    <Share className="w-3.5 h-3.5 inline mx-0.5 text-sky-600" /> en la barra de Safari.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F4EFE6] dark:bg-[#1B293D] border border-[#E2DBD0] dark:border-[#2B3E59]">
                  <span
                    className={`w-5 h-5 rounded-full ${badgeNumClass} text-white flex items-center justify-center font-bold shrink-0 text-[11px]`}
                  >
                    2
                  </span>
                  <p>
                    Elige <strong>&quot;Añadir a pantalla de inicio&quot;</strong>.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback generic button — strictly labeled "Instalar"
  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        className={secondaryBtnClass}
      >
        <Download className={`w-3.5 h-3.5 ${iconAccentClass}`} />
        <span>Instalar</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0D1522]/70 backdrop-blur-sm p-4 whitespace-normal text-left"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD9CE] dark:border-[#253750] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bricolage text-base font-bold text-[#16243B] dark:text-[#E9EFF6]">
                Instalar en tu dispositivo
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 text-slate-400 hover:text-[#16243B] dark:hover:text-white rounded-lg cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#334863] dark:text-[#B9CADB] leading-relaxed font-normal">
              Abre el menú de tu navegador y selecciona <strong>&quot;Instalar aplicación&quot;</strong> o <strong>&quot;Añadir a pantalla de inicio&quot;</strong> para abrirlo como app.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full text-center py-2.5 rounded-xl bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
