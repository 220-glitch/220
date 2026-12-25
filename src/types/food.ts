export type CategoryId =
  | 'made-to-order'
  | 'curries'
  | 'stir-fry'
  | 'fried'
  | 'steamed'
  | 'soups'
  | 'noodles'
  | 'snacks'
  | 'desserts';

export type SpiceLevel = 0 | 1 | 2 | 3;

export interface FoodCategory {
  id: CategoryId;
  name: string;
  thaiName: string;
  subtitle: string;
  typicalPriceRange: string;
  image?: string;
  plateTone: string;
  plateAccent: string;
}

export interface RestaurantSpot {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  transit: string;
  hours: string;
  priceTHB: number;
  priceNote?: string;
  tip: string;
  payment: 'Cash only' | 'Cash & QR' | 'Cash & Card';
  mapsQuery: string;
}

export interface Dish {
  id: string;
  categoryId: CategoryId;
  name: string;
  thaiName: string;
  pronunciation: string;
  shortDesc: string;
  fullDesc: string;
  spiceLevel: SpiceLevel;
  dietary: string;
  recommended: boolean;
  image?: string;
  bestTime: string;
  orderThai: string;
  orderPhonetic: string;
  orderMeaning: string;
  restaurants: RestaurantSpot[];
}

export interface SavedFoodItem {
  dishId: string;
  restaurantId: string;
  addedAt: number;
}

export interface PhraseItem {
  id: string;
  english: string;
  thai: string;
  phonetic: string;
  context: string;
}

export type CurrencyCode = 'THB' | 'USD';

export type ActiveTab = 'explore' | 'search' | 'saved' | 'phrases';
