import React, { useState } from 'react';
import { X, Lock, KeyRound, Check, LogOut, Shield } from 'lucide-react';
import { verifyAdminPin, setAdminSession, setAdminPin, getAdminPin } from '../lib/storage';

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
      setErrorMsg('PIN incorrecto. El PIN inicial por defecto es 1234.');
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
      setErrorMsg('El PIN debe tener al menos 4 caracteres.');
      return;
    }
    setAdminPin(newPin.trim());
    setNewPin('');
    setIsChangingPin(false);
    setPinChangedMsg(true);
    setTimeout(() => setPinChangedMsg(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 font-editorial-display">
                {isAdmin ? 'Panel de Autor / Admin' : 'Acceso de Autor'}
              </h2>
              <p className="text-xs text-stone-500">
                {isAdmin ? 'Sesión de autor activa' : 'Ingresa tu PIN para editar'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAdmin ? (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Estás en modo Administrador. Puedes crear, editar y borrar publicaciones.</span>
            </div>

            {pinChangedMsg && (
              <div className="p-2.5 bg-stone-100 dark:bg-stone-800 rounded-lg text-emerald-600 font-medium text-center">
                ¡PIN actualizado correctamente!
              </div>
            )}

            {isChangingPin ? (
              <form onSubmit={handleSaveNewPin} className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                <label className="font-semibold text-stone-700 dark:text-stone-300 block">
                  Nuevo PIN de acceso (mínimo 4 dígitos):
                </label>
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Ej. 5678"
                  className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono text-center text-sm"
                  autoFocus
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsChangingPin(false)}
                    className="px-3 py-1.5 text-stone-500"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg"
                  >
                    Guardar PIN
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => setIsChangingPin(true)}
                  className="w-full py-2 px-3 text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 rounded-lg font-medium transition-colors text-center"
                >
                  Cambiar mi PIN de acceso
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full py-2 px-3 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 rounded-lg font-medium transition-colors flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Salir a Vista Pública (Lector)</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                Introduce el PIN de autor:
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="PIN (por defecto: 1234)"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono tracking-widest text-center"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-stone-400">
                PIN de demostración: <code className="font-mono font-semibold">1234</code>
              </p>
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-950/30 p-2 rounded-lg">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!pin.trim()}
              className="w-full py-2.5 text-xs font-semibold text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-xl hover:bg-stone-800 dark:hover:bg-stone-200 transition-colors shadow-xs disabled:opacity-40"
            >
              Entrar como Autor
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
