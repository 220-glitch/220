import { useEffect, useState } from 'react';
import { X, Trash2, ExternalLink, Copy, Check, Bookmark } from 'lucide-react';
import type { CurrencyCode, Dish, SavedFoodItem } from '../types/food';
import { formatPrice, getMapsUrl } from '../utils/format';

interface SavedListDrawerProps {
  isOpen: boolean;
  savedItems: SavedFoodItem[];
  dishes: Dish[];
  currency: CurrencyCode;
  onClose: () => void;
  onRemoveItem: (dishId: string, restaurantId: string) => void;
  onClearAll: () => void;
  onSelectDish: (dishId: string) => void;
}

interface ResolvedSavedItem {
  dishId: string;
  restaurantId: string;
  dishName: string;
  thaiName: string;
  restaurantName: string;
  neighborhood: string;
  transit: string;
  hours: string;
  priceTHB: number;
  mapsQuery: string;
}

export function SavedListDrawer({
  isOpen,
  savedItems,
  dishes,
  currency,
  onClose,
  onRemoveItem,
  onClearAll,
  onSelectDish,
}: SavedListDrawerProps) {
  const [copiedPlan, setCopiedPlan] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolved: ResolvedSavedItem[] = savedItems
    .map((saved) => {
      const dish = dishes.find((d) => d.id === saved.dishId);
      const spot = dish?.restaurants.find((r) => r.id === saved.restaurantId);
      if (!dish || !spot) return null;
      return {
        dishId: dish.id,
        restaurantId: spot.id,
        dishName: dish.name,
        thaiName: dish.thaiName,
        restaurantName: spot.name,
        neighborhood: spot.neighborhood,
        transit: spot.transit,
        hours: spot.hours,
        priceTHB: spot.priceTHB,
        mapsQuery: spot.mapsQuery,
      };
    })
    .filter((item): item is ResolvedSavedItem => item !== null);

  const totalTHB = resolved.reduce((sum, item) => sum + item.priceTHB, 0);
  const uniqueAreas = Array.from(new Set(resolved.map((i) => i.neighborhood)));

  const handleCopyItinerary = async () => {
    const lines = [
      'My Thailand Food Plan (SiamTable)',
      `Estimated total: ${formatPrice(totalTHB, 'THB')} (${formatPrice(totalTHB, 'USD')})`,
      '',
      ...resolved.map(
        (item, idx) =>
          `${idx + 1}. ${item.dishName} (${item.thaiName}) — ${item.restaurantName} (${item.neighborhood}) · ${formatPrice(item.priceTHB, 'THB')} · ${item.transit}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedPlan(true);
      window.setTimeout(() => setCopiedPlan(false), 2000);
    } catch {
      setCopiedPlan(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px] animate-panel-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-list-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-sheet-up md:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E2E5E0] px-5 py-4">
          <div>
            <h2 id="saved-list-title" className="font-display text-xl font-semibold text-[#141816]">
              My Food List
            </h2>
            <p className="text-xs text-[#525B56] tabular-nums">
              {resolved.length} saved {resolved.length === 1 ? 'stop' : 'stops'}
              {uniqueAreas.length > 0 && ` · ${uniqueAreas.length} ${uniqueAreas.length === 1 ? 'area' : 'areas'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close food list"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#525B56] hover:bg-[#F5F6F4] hover:text-[#141816] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {resolved.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F6F4] text-[#525B56]">
                <Bookmark className="h-5 w-5" strokeWidth={1.7} />
              </div>
              <h3 className="font-display text-lg font-medium text-[#141816]">
                Your tasting list is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[#525B56]">
                Tap any dish to view recommended restaurants, prices, and locations, then save your
                favorite stops here to estimate your food budget.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Explore Dishes
              </button>
            </div>
          ) : (
            <>
              {/* Overview Summary */}
              <div className="rounded-xl bg-[#F5F6F4] p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-medium text-[#525B56]">
                    Estimated meal total
                  </span>
                  <div className="text-right">
                    <p className="text-2xl font-semibold text-[#141816] tabular-nums">
                      {formatPrice(totalTHB, currency)}
                    </p>
                    <p className="text-xs text-[#6E7772] tabular-nums">
                      {currency === 'THB'
                        ? `≈ ${formatPrice(totalTHB, 'USD')} USD`
                        : `≈ ${formatPrice(totalTHB, 'THB')} THB`}
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 border-t border-[#E2E5E0] pt-2.5 text-xs text-[#525B56]">
                  Areas: {uniqueAreas.join(', ')}
                </p>
              </div>

              {/* Saved Items */}
              <ul className="mt-4 divide-y divide-[#E2E5E0]">
                {resolved.map((item) => (
                  <li key={`${item.dishId}-${item.restaurantId}`} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectDish(item.dishId);
                        }}
                        className="min-w-0 text-left hover:underline underline-offset-2 cursor-pointer"
                      >
                        <p className="text-sm font-semibold text-[#141816]">{item.dishName}</p>
                        <p className="mt-0.5 text-sm text-[#525B56]">{item.restaurantName}</p>
                        <p className="mt-0.5 text-xs text-[#6E7772]">
                          {item.neighborhood} · {item.hours}
                        </p>
                      </button>
                      <span className="shrink-0 text-sm font-semibold text-[#141816] tabular-nums">
                        {formatPrice(item.priceTHB, currency)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <a
                        href={getMapsUrl(item.mapsQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline underline-offset-4"
                      >
                        <span>Directions in Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.dishId, item.restaurantId)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[#6E7772] hover:bg-[#F5F6F4] hover:text-[#9F2A1D] transition-colors cursor-pointer"
                        aria-label={`Remove ${item.restaurantName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Footer actions */}
        {resolved.length > 0 && (
          <div className="shrink-0 border-t border-[#E2E5E0] bg-white px-5 py-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyItinerary}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                {copiedPlan ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied Plan</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Itinerary</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D4D9D2] px-4 py-2.5 text-sm font-medium text-[#525B56] hover:bg-[#F5F6F4] hover:text-[#141816] transition-colors whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
