import { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  TrainFront,
  ExternalLink,
  Bookmark,
  Check,
  Copy,
  Wallet,
} from 'lucide-react';
import type { CurrencyCode, Dish, FoodCategory, SavedFoodItem } from '../types/food';
import { formatPrice, getMapsUrl, getSpiceLabel } from '../utils/format';
import { FoodVisual } from './FoodVisual';

interface DishDetailSheetProps {
  dish: Dish | null;
  category?: FoodCategory;
  currency: CurrencyCode;
  savedItems: SavedFoodItem[];
  onClose: () => void;
  onToggleSave: (dishId: string, restaurantId: string) => void;
}

export function DishDetailSheet({
  dish,
  category,
  currency,
  savedItems,
  onClose,
  onToggleSave,
}: DishDetailSheetProps) {
  const [copiedPhrase, setCopiedPhrase] = useState(false);

  useEffect(() => {
    if (!dish) return;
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
  }, [dish, onClose]);

  useEffect(() => {
    setCopiedPhrase(false);
  }, [dish?.id]);

  if (!dish) return null;

  const isSaved = (restaurantId: string) =>
    savedItems.some((item) => item.dishId === dish.id && item.restaurantId === restaurantId);

  const handleCopyPhrase = async () => {
    try {
      await navigator.clipboard.writeText(dish.orderThai);
      setCopiedPhrase(true);
      window.setTimeout(() => setCopiedPhrase(false), 2000);
    } catch {
      setCopiedPhrase(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] md:items-center md:p-6 animate-panel-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-detail-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl md:max-h-[88vh] md:rounded-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex shrink-0 items-center justify-center pt-2.5 md:hidden">
          <div className="h-1 w-10 rounded-full bg-[#D2D6D0]" />
        </div>

        {/* Sticky top header inside sheet */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E2E5E0] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#525B56]">
              {category?.name ?? 'Thai Dish'}
              <span aria-hidden="true"> · </span>
              <span>{dish.bestTime}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#525B56] hover:bg-[#F5F6F4] hover:text-[#141816] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {/* Dish header + visual */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-stretch">
            <div className="sm:col-span-5">
              <FoodVisual
                src={dish.image}
                alt={dish.name}
                thaiLabel={dish.thaiName}
                categoryId={dish.categoryId}
                aspectClass="aspect-[4/3] sm:h-full sm:min-h-[176px]"
                className="rounded-xl"
                plateTone={category?.plateTone}
                plateAccent={category?.plateAccent}
              />
            </div>

            <div className="flex flex-col justify-center sm:col-span-7">
              <h2
                id="dish-detail-title"
                className="font-display text-2xl font-semibold tracking-tight text-[#141816] sm:text-3xl"
              >
                {dish.name}
              </h2>
              <p className="mt-1 text-base font-medium text-[#14532D]">{dish.thaiName}</p>
              <p className="mt-0.5 text-sm text-[#6E7772]">Pronounced: {dish.pronunciation}</p>

              <p className="mt-3 text-[15px] leading-relaxed text-[#38403C]">{dish.fullDesc}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#525B56]">
                <span className={dish.spiceLevel >= 2 ? 'text-[#9F2A1D]' : 'text-[#14532D]'}>
                  {getSpiceLabel(dish.spiceLevel)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{dish.dietary}</span>
                {dish.recommended && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#141816]">Recommended classic</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Vendor Ordering Phrase Card */}
          <div className="mt-6 rounded-xl bg-[#F5F6F4] p-4 sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#525B56]">Show this to the vendor to order</p>
                <p className="mt-1.5 text-lg font-semibold leading-snug text-[#141816] sm:text-xl">
                  {dish.orderThai}
                </p>
                <p className="mt-1 text-sm font-medium text-[#14532D]">{dish.orderPhonetic}</p>
                <p className="mt-0.5 text-xs text-[#525B56]">Meaning: “{dish.orderMeaning}”</p>
              </div>
              <button
                type="button"
                onClick={handleCopyPhrase}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4D9D2] bg-white px-3 py-2 text-xs font-medium text-[#141816] hover:bg-[#EBEDE9] transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedPhrase ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#14532D]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Recommended Restaurants & Prices */}
          <div className="mt-7">
            <div className="flex items-baseline justify-between gap-3 border-b border-[#E2E5E0] pb-2.5">
              <h3 className="font-display text-xl font-semibold text-[#141816]">
                Where to eat it
              </h3>
              <span className="text-xs font-medium text-[#525B56] tabular-nums">
                {dish.restaurants.length} recommended spots
              </span>
            </div>

            <div className="divide-y divide-[#E2E5E0]">
              {dish.restaurants.map((spot) => {
                const saved = isSaved(spot.id);
                const mapsUrl = getMapsUrl(spot.mapsQuery);
                return (
                  <article key={spot.id} className="py-5 first:pt-4 last:pb-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h4 className="text-base font-semibold text-[#141816] sm:text-lg">
                          {spot.name}
                        </h4>
                        <p className="mt-0.5 text-sm font-medium text-[#525B56]">
                          {spot.neighborhood}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-lg font-semibold text-[#141816] tabular-nums">
                          {formatPrice(spot.priceTHB, currency)}
                        </p>
                        <p className="text-xs text-[#6E7772] tabular-nums">
                          {currency === 'THB'
                            ? `≈ ${formatPrice(spot.priceTHB, 'USD')}`
                            : `≈ ${formatPrice(spot.priceTHB, 'THB')}`}
                        </p>
                      </div>
                    </div>

                    {spot.priceNote && (
                      <p className="mt-1.5 text-xs font-medium text-[#14532D]">{spot.priceNote}</p>
                    )}

                    <dl className="mt-3 space-y-1.5 text-sm text-[#3E4742]">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7772]" aria-hidden="true" />
                        <dd>{spot.address}</dd>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <TrainFront className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7772]" aria-hidden="true" />
                        <dd>{spot.transit}</dd>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7772]" aria-hidden="true" />
                        <dd>{spot.hours}</dd>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7772]" aria-hidden="true" />
                        <dd>{spot.payment}</dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-sm leading-relaxed text-[#525B56]">
                      <span className="font-medium text-[#141816]">Tip:</span> {spot.tip}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap"
                      >
                        <span>Open in Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onToggleSave(dish.id, spot.id)}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          saved
                            ? 'border-[#14532D] bg-[#14532D]/8 text-[#14532D]'
                            : 'border-[#D4D9D2] bg-white text-[#141816] hover:bg-[#F5F6F4]'
                        }`}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={saved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>{saved ? 'Saved to List' : 'Save Spot'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
