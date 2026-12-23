import React, { useState } from 'react';
import { X, KeyRound, Check, LogOut, Shield } from 'lucide-react';
import { verifyAdminPin, setAdminSession, setAdminPin } from '../lib/storage';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onAdminStateChange: (isAdmin: boolean) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  isAdmin,
  onAdminStateChange,
}) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinChangedMsg, setPinChangedMsg] = useState(false);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPin(pin)) {
      setAdminSession(true);
      onAdminStateChange(true);
      setErrorMsg('');
      setPin('');
      onClose();
    } else {
      setErrorMsg('Clave incorrecta. Intenta de nuevo.');
    }
  };

  const handleLogout = () => {
    setAdminSession(false);
    onAdminStateChange(false);
    setIsChangingPin(false);
    onClose();
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      setErrorMsg('La clave debe tener al menos 4 caracteres.');
      return;
    }
    setAdminPin(newPin.trim());
    setNewPin('');
    setIsChangingPin(false);
    setErrorMsg('');
    setPinChangedMsg(true);
    setTimeout(() => setPinChangedMsg(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-stone-950/65 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-sm bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#262630] rounded-3xl shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#F0EAE2] dark:border-[#23232D] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1715] dark:text-[#F4F1EC] font-bricolage">
                {isAdmin ? 'Panel de Autor' : 'Acceso Privado'}
              </h2>
              <p className="text-xs text-stone-500 font-code">
                {isAdmin ? 'Sesión de autor activa' : 'Ingresa tu clave'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAdmin ? (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Modo autor activo. Puedes publicar, editar y gestionar tu blog.</span>
            </div>

            {pinChangedMsg && (
              <div className="p-2.5 bg-stone-100 dark:bg-[#1C1C24] rounded-xl text-emerald-600 dark:text-emerald-400 font-medium text-center">
                ¡Clave actualizada correctamente!
              </div>
            )}

            {isChangingPin ? (
              <form onSubmit={handleSaveNewPin} className="space-y-2 pt-2 border-t border-[#F0EAE2] dark:border-[#23232D]">
                <label className="font-semibold text-stone-700 dark:text-stone-300 block">
                  Nueva clave (mínimo 4 caracteres):
                </label>
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3 py-2 bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2E2E3A] rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 font-code text-center text-sm tracking-widest"
                  autoFocus
                />
                {errorMsg && (
                  <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                    {errorMsg}
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingPin(false);
                      setErrorMsg('');
                    }}
                    className="px-3 py-1.5 text-stone-500 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 font-semibold text-white bg-gradient-to-r from-orange-500 to-rose-500 rounded-xl cursor-pointer"
                  >
                    Guardar clave
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setIsChangingPin(true)}
                  className="w-full py-2.5 px-3 text-stone-700 dark:text-stone-200 bg-stone-100 dark:bg-[#1C1C24] hover:bg-stone-200 dark:hover:bg-[#262630] rounded-xl font-medium transition-colors text-center cursor-pointer"
                >
                  Cambiar clave de acceso
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 px-3 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 rounded-xl font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Salir a Vista Pública</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                Clave de acceso:
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2E2E3A] rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 font-code tracking-widest text-center text-[#1A1715] dark:text-[#F4F1EC]"
                  autoFocus
                />
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-xl text-center">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!pin.trim()}
              className="w-full py-2.5 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 rounded-xl hover:opacity-95 transition-opacity shadow-xs disabled:opacity-40 font-code cursor-pointer"
            >
              Entrar
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
