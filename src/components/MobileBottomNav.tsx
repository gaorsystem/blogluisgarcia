import React from 'react';
import { Home, Plus, Bookmark, Shield } from 'lucide-react';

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
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9]/95 dark:bg-[#131E2E]/95 backdrop-blur-lg border-t border-[#DFD8CB] dark:border-[#24364F] px-4 py-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] shadow-lg transition-colors">
      <div className="flex items-center justify-around">
        {/* Home / Feed */}
        <button
          type="button"
          onClick={() => {
            onSelectTab('all');
            onScrollToTop();
          }}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 ${
            activeTab === 'all'
              ? 'text-[#16243B] dark:text-[#E9EFF6] font-semibold'
              : 'text-[#5B7692] dark:text-[#86A0BA] hover:text-[#16243B]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium font-code">Feed</span>
        </button>

        {/* Quick Post button (ONLY when Admin is logged in) */}
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenComposer}
            className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] shadow-md active:scale-95 transition-transform"
            title="Crear nueva publicación"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        )}

        {/* Saved / Bookmarks */}
        <button
          type="button"
          onClick={() => onSelectTab('saved')}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 ${
            activeTab === 'saved'
              ? 'text-[#16243B] dark:text-[#E9EFF6] font-semibold'
              : 'text-[#5B7692] dark:text-[#86A0BA] hover:text-[#16243B]'
          }`}
        >
          <Bookmark className="w-5 h-5" />
          <span className="text-[10px] font-medium font-code">Guardados</span>
        </button>

        {/* Admin control (ONLY visible once logged in via 3-tap on avatar) */}
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminModal}
            className="flex flex-col items-center gap-1 p-2 rounded-xl transition-transform active:scale-90 text-[#354F6B] dark:text-[#9BB5CE] font-semibold"
          >
            <Shield className="w-5 h-5" />
            <span className="text-[10px] font-medium font-code">Admin</span>
          </button>
        )}
      </div>
    </div>
  );
};
