import React, { useState } from 'react';
import { Download, X, Share } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop native install prompt
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 rounded-full shadow-sm active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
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
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/80 rounded-full shadow-xs active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Instalar</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#16161C] border border-stone-200 dark:border-[#2A2A35] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bricolage text-base font-bold text-stone-900 dark:text-stone-50">
                  Instalar en tu dispositivo
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-[#1F1F27] border border-stone-200/70 dark:border-[#2E2E3A]">
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold shrink-0 text-[11px]">
                    1
                  </span>
                  <p>
                    Pulsa el botón <strong>Compartir</strong>{' '}
                    <Share className="w-3.5 h-3.5 inline mx-0.5 text-sky-500" /> en la barra de Safari.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-stone-50 dark:bg-[#1F1F27] border border-stone-200/70 dark:border-[#2E2E3A]">
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold shrink-0 text-[11px]">
                    2
                  </span>
                  <p>
                    Elige <strong>&quot;Añadir a pantalla de inicio&quot;</strong>.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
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
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-[#22222B] hover:bg-orange-50 dark:hover:bg-orange-950/50 border border-stone-200/80 dark:border-[#30303C] hover:border-orange-300 dark:hover:border-orange-700 rounded-full transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-orange-500" />
        <span>Instalar</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 whitespace-normal text-left"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#16161C] border border-stone-200 dark:border-[#2A2A35] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bricolage text-base font-bold text-stone-900 dark:text-stone-50">
                Instalar en tu dispositivo
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
              Abre el menú de tu navegador y selecciona <strong>&quot;Instalar aplicación&quot;</strong> o <strong>&quot;Añadir a pantalla de inicio&quot;</strong> para abrirlo como app.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full text-center py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
