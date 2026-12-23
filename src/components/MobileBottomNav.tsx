import React from 'react';
import { Home, Search, Plus, Bookmark, User, Shield } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  isAdmin: boolean;
  onOpenComposer: () => void;
  onOpenAdminModal: () => void;
  onScrollToTop: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  isAdmin,
  onOpenComposer,
  onOpenAdminModal,
  onScrollToTop,
}) => {
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#121214]/95 backdrop-blur-lg border-t border-stone-200/80 dark:border-stone-800/80 px-4 py-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] shadow-lg transition-colors">
      <div className="flex items-center justify-around">
        {/* Home / Feed */}
        <button
          onClick={() => {
            onSelectTab('all');
            onScrollToTop();
          }}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 ${
            activeTab === 'all'
              ? 'text-orange-600 dark:text-orange-400 font-semibold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-800'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium font-code">Feed</span>
        </button>

        {/* Quick Post button (if Admin) or Saved */}
        {isAdmin ? (
          <button
            onClick={onOpenComposer}
            className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-400 text-white shadow-md active:scale-95 transition-transform"
            title="Crear nueva publicación"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        ) : null}

        {/* Saved / Bookmarks */}
        <button
          onClick={() => onSelectTab('saved')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 ${
            activeTab === 'saved'
              ? 'text-orange-600 dark:text-orange-400 font-semibold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-800'
          }`}
        >
          <Bookmark className="w-5 h-5" />
          <span className="text-[10px] font-medium font-code">Guardados</span>
        </button>

        {/* Admin / Author profile button */}
        <button
          onClick={onOpenAdminModal}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 ${
            isAdmin
              ? 'text-amber-600 dark:text-amber-400 font-semibold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-800'
          }`}
        >
          {isAdmin ? <Shield className="w-5 h-5 text-amber-600" /> : <User className="w-5 h-5" />}
          <span className="text-[10px] font-medium font-code">
            {isAdmin ? 'Admin' : 'Autor'}
          </span>
        </button>
      </div>
    </div>
  );
};
