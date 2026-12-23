import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-stone-900/90 dark:bg-stone-100/90 text-white dark:text-stone-900 px-4 py-2 text-xs font-medium shadow-xl backdrop-blur-md animate-bounce">
      <WifiOff className="w-3.5 h-3.5 text-orange-400" />
      <span>Modo sin conexión activo — Puedes seguir leyendo y escribiendo</span>
    </div>
  );
};
