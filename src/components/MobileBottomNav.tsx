import { Compass, Search, Bookmark, MessageSquareText } from 'lucide-react';
import type { ActiveTab } from '../types/food';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  savedCount: number;
  onSelectTab: (tab: ActiveTab) => void;
}

export function MobileBottomNav({
  activeTab,
  savedCount,
  onSelectTab,
}: MobileBottomNavProps) {
  const items: { id: ActiveTab; label: string; icon: typeof Compass }[] = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'saved', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved', icon: Bookmark },
    { id: 'phrases', label: 'Phrases', icon: MessageSquareText },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E2E5E0] bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#14532D]' : 'text-[#6E7772] hover:text-[#141816]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.2 : 1.7} />
              <span className="text-[11px] font-medium whitespace-nowrap tabular-nums">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
