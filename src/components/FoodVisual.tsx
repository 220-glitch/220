import { useState } from 'react';
import {
  Flame,
  Soup,
  Utensils,
  Cookie,
  Coffee,
  Wheat,
  ChefHat,
  Sandwich,
} from 'lucide-react';
import type { CategoryId } from '../types/food';

interface FoodVisualProps {
  src?: string;
  alt: string;
  thaiLabel: string;
  categoryId: CategoryId;
  className?: string;
  aspectClass?: string;
  plateTone?: string;
  plateAccent?: string;
}

const CATEGORY_VISUAL_META: Record<
  CategoryId,
  { bg: string; fg: string; label: string }
> = {
  'made-to-order': { bg: '#F1F5F0', fg: '#14532D', label: 'A La Carte' },
  curries: { bg: '#EFF3ED', fg: '#1E4D2F', label: 'Curry' },
  'stir-fry': { bg: '#F5F2EC', fg: '#684323', label: 'Wok' },
  fried: { bg: '#F7F2EA', fg: '#854D1E', label: 'Crisp' },
  steamed: { bg: '#EEF3F2', fg: '#23534B', label: 'Steamed' },
  soups: { bg: '#F7F0ED', fg: '#8B2E22', label: 'Broth' },
  noodles: { bg: '#F3F1EC', fg: '#5B4932', label: 'Noodles' },
  snacks: { bg: '#F5F2EC', fg: '#69522F', label: 'Street Bite' },
  desserts: { bg: '#F8F5EC', fg: '#7A5B16', label: 'Sweet' },
};

function renderCategoryIcon(categoryId: CategoryId, className: string) {
  switch (categoryId) {
    case 'made-to-order':
      return <ChefHat className={className} strokeWidth={1.5} />;
    case 'curries':
      return <Soup className={className} strokeWidth={1.5} />;
    case 'stir-fry':
      return <Flame className={className} strokeWidth={1.5} />;
    case 'fried':
      return <Utensils className={className} strokeWidth={1.5} />;
    case 'steamed':
      return <Coffee className={className} strokeWidth={1.5} />;
    case 'soups':
      return <Soup className={className} strokeWidth={1.5} />;
    case 'noodles':
      return <Wheat className={className} strokeWidth={1.5} />;
    case 'snacks':
      return <Sandwich className={className} strokeWidth={1.5} />;
    case 'desserts':
      return <Cookie className={className} strokeWidth={1.5} />;
    default:
      return <Utensils className={className} strokeWidth={1.5} />;
  }
}

export function FoodVisual({
  src,
  alt,
  thaiLabel,
  categoryId,
  className = '',
  aspectClass = 'aspect-[4/3]',
  plateTone,
  plateAccent,
}: FoodVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = CATEGORY_VISUAL_META[categoryId];
  const bg = plateTone ?? meta.bg;
  const fg = plateAccent ?? meta.fg;

  if (src && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F5F6F4] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden p-5 text-center ${aspectClass} ${className}`}
      style={{ backgroundColor: bg, color: fg }}
      role="img"
      aria-label={alt}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border"
        style={{ borderColor: `${fg}26`, backgroundColor: `${fg}0D` }}
      >
        {renderCategoryIcon(categoryId, 'h-5 w-5')}
      </div>
      <span className="font-display text-xl font-medium tracking-tight leading-snug opacity-95">
        {thaiLabel}
      </span>
      <span className="mt-1 text-xs font-medium opacity-70">{meta.label}</span>
    </div>
  );
}
