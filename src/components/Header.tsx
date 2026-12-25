import { Bookmark } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenSaved: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  savedCount,
  onOpenSaved,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="w-full border-b border-[#E2E5E0] bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display text-xl font-semibold tracking-tight text-[#141816] whitespace-nowrap shrink-0 cursor-pointer"
        >
          SiamTable
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525B56]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('categories-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141816] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('dishes-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141816] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Menu Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('neighborhoods-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141816] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Areas
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('phrasebook-section')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141816] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            Phrasebook
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>My List</span>
            {savedCount > 0 && (
              <span className="tabular-nums text-white/90">({savedCount})</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
