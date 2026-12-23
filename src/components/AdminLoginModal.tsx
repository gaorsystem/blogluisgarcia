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
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#0D1522]/70 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-sm bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] rounded-3xl shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#EBE5DA] dark:border-[#21324B] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#EDF2F6] dark:bg-[#1A293D] text-[#2C425B] dark:text-[#C5D5E6]">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#16243B] dark:text-[#EDF2F7] font-lora">
                {isAdmin ? 'Panel de Autor' : 'Acceso Privado'}
              </h2>
              <p className="text-xs text-[#546E89] dark:text-[#8FA8C3] font-code">
                {isAdmin ? 'Sesión de autor activa' : 'Ingresa tu clave'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAdmin ? (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-[#E8F2EE] dark:bg-[#17302A] border border-[#C4DDD3] dark:border-[#275146] rounded-2xl text-[#1E4639] dark:text-[#9ED3BD] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>Modo autor activo. Puedes publicar, editar y gestionar tu blog.</span>
            </div>

            {pinChangedMsg && (
              <div className="p-2.5 bg-[#EDF2F6] dark:bg-[#1A293D] rounded-xl text-[#2C425B] dark:text-[#C5D5E6] font-medium text-center">
                ¡Clave actualizada correctamente!
              </div>
            )}

            {isChangingPin ? (
              <form onSubmit={handleSaveNewPin} className="space-y-2 pt-2 border-t border-[#EBE5DA] dark:border-[#21324B]">
                <label className="font-semibold text-[#334861] dark:text-[#B5C6D8] block">
                  Nueva clave (mínimo 4 caracteres):
                </label>
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3 py-2 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-code text-center text-sm tracking-widest text-[#16243B] dark:text-[#E9EFF6]"
                  autoFocus
                />
                {errorMsg && (
                  <div className="text-xs text-[#2C425B] dark:text-[#C5D5E6] font-medium">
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
                    className="px-3 py-1.5 text-[#546E89] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 font-semibold text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] rounded-xl cursor-pointer"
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
                  className="w-full py-2.5 px-3 text-[#16243B] dark:text-[#E9EFF6] bg-[#EFEAE0] dark:bg-[#19273B] hover:bg-[#E4DDD0] dark:hover:bg-[#22354E] rounded-xl font-medium transition-colors text-center cursor-pointer"
                >
                  Cambiar clave de acceso
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 px-3 text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E] rounded-xl font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
              <label className="text-xs font-semibold text-[#334861] dark:text-[#B5C6D8] block">
                Clave de acceso:
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B8098]" />
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-code tracking-widest text-center text-[#16243B] dark:text-[#E9EFF6]"
                  autoFocus
                />
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-[#2C425B] dark:text-[#D9E4EE] font-medium bg-[#EDF2F6] dark:bg-[#1A293D] border border-[#CBD8E4] dark:border-[#2A405C] p-2.5 rounded-xl text-center">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!pin.trim()}
              className="w-full py-2.5 text-xs font-bold text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] rounded-xl hover:opacity-90 transition-opacity shadow-xs disabled:opacity-40 font-code cursor-pointer"
            >
              Entrar
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
