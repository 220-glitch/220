import type { CurrencyCode, SpiceLevel } from '../types/food';

export const THB_TO_USD_RATE = 34;

export function formatPrice(priceTHB: number, currency: CurrencyCode = 'THB'): string {
  if (currency === 'USD') {
    const usd = priceTHB / THB_TO_USD_RATE;
    return `$${usd.toFixed(usd < 5 ? 2 : 1)}`;
  }
  return `฿${priceTHB.toLocaleString('en-US')}`;
}

export function formatPriceRange(minTHB: number, maxTHB: number, currency: CurrencyCode = 'THB'): string {
  if (minTHB === maxTHB) {
    return formatPrice(minTHB, currency);
  }
  return `${formatPrice(minTHB, currency)} – ${formatPrice(maxTHB, currency)}`;
}

export function getMapsUrl(mapsQuery: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
}

export function getSpiceLabel(level: SpiceLevel): string {
  switch (level) {
    case 0:
      return 'Not spicy';
    case 1:
      return 'Mild spice';
    case 2:
      return 'Medium spice';
    case 3:
      return 'Thai hot';
  }
}

export function getSpiceShortLabel(level: SpiceLevel): string {
  switch (level) {
    case 0:
      return 'No spice';
    case 1:
      return 'Mild';
    case 2:
      return 'Medium';
    case 3:
      return 'Hot';
  }
}
