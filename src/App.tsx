import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  ArrowRight,
  MapPin,
  RotateCcw,
  Bookmark,
} from 'lucide-react';
import { DISHES, FOOD_CATEGORIES, HERO_IMAGE } from './data/thaiFoodData';
import type { ActiveTab, CategoryId, CurrencyCode, SavedFoodItem } from './types/food';
import { formatPrice, formatPriceRange, getSpiceShortLabel } from './utils/format';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FoodVisual } from './components/FoodVisual';
import { DishDetailSheet } from './components/DishDetailSheet';
import { SavedListDrawer } from './components/SavedListDrawer';
import { PhrasebookSection } from './components/PhrasebookSection';

const STORAGE_KEY = 'siamtable_saved_spots_v1';
const CURRENCY_KEY = 'siamtable_currency_v1';

function loadSavedItems(): SavedFoodItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(CURRENCY_KEY);
    return raw === 'USD' ? 'USD' : 'THB';
  } catch {
    return 'THB';
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mildOnly, setMildOnly] = useState(false);
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(loadCurrency);
  const [savedItems, setSavedItems] = useState<SavedFoodItem[]>(loadSavedItems);
  const [activeDishId, setActiveDishId] = useState<string | null>(null);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<ActiveTab>('explore');
  const [heroImgError, setHeroImgError] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  // Derived summary metrics from dataset
  const stats = useMemo(() => {
    const allPrices = DISHES.flatMap((d) => d.restaurants.map((r) => r.priceTHB));
    const uniqueSpots = new Set(DISHES.flatMap((d) => d.restaurants.map((r) => r.name)));
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    return {
      categoryCount: FOOD_CATEGORIES.length,
      dishCount: DISHES.length,
      spotCount: uniqueSpots.size,
      minPrice,
      maxPrice,
    };
  }, []);

  // Derived neighborhood overview
  const neighborhoods = useMemo(() => {
    const map = new Map<string, { area: string; count: number; totalTHB: number; dishes: Set<string> }>();
    for (const dish of DISHES) {
      for (const spot of dish.restaurants) {
        const current = map.get(spot.neighborhood) ?? {
          area: spot.neighborhood,
          count: 0,
          totalTHB: 0,
          dishes: new Set<string>(),
        };
        current.count += 1;
        current.totalTHB += spot.priceTHB;
        current.dishes.add(dish.name);
        map.set(spot.neighborhood, current);
      }
    }
    return Array.from(map.values())
      .map((entry) => ({
        area: entry.area,
        spotCount: entry.count,
        avgPriceTHB: Math.round(entry.totalTHB / entry.count),
        sampleDish: Array.from(entry.dishes)[0] ?? '',
      }))
      .sort((a, b) => b.spotCount - a.spotCount);
  }, []);

  const filteredDishes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DISHES.filter((dish) => {
      if (selectedCategory !== 'all' && dish.categoryId !== selectedCategory) return false;
      if (mildOnly && dish.spiceLevel > 1) return false;
      if (recommendedOnly && !dish.recommended) return false;
      if (
        selectedArea !== 'all' &&
        !dish.restaurants.some((r) => r.neighborhood === selectedArea)
      ) {
        return false;
      }
      if (!query) return true;
      const haystacks = [
        dish.name,
        dish.thaiName,
        dish.pronunciation,
        dish.shortDesc,
        dish.dietary,
        ...dish.restaurants.flatMap((r) => [r.name, r.neighborhood, r.address]),
      ];
      return haystacks.some((text) => text.toLowerCase().includes(query));
    });
  }, [selectedCategory, selectedArea, searchQuery, mildOnly, recommendedOnly]);

  const activeDish = useMemo(
    () => DISHES.find((d) => d.id === activeDishId) ?? null,
    [activeDishId]
  );

  const activeCategoryObj = activeDish
    ? FOOD_CATEGORIES.find((c) => c.id === activeDish.categoryId)
    : undefined;

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedArea !== 'all' ||
    searchQuery.trim().length > 0 ||
    mildOnly ||
    recommendedOnly;

  const handleToggleSave = (dishId: string, restaurantId: string) => {
    setSavedItems((prev) => {
      const exists = prev.some(
        (item) => item.dishId === dishId && item.restaurantId === restaurantId
      );
      if (exists) {
        return prev.filter(
          (item) => !(item.dishId === dishId && item.restaurantId === restaurantId)
        );
      }
      return [...prev, { dishId, restaurantId, addedAt: Date.now() }];
    });
  };

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSelectedArea('all');
    setSearchQuery('');
    setMildOnly(false);
    setRecommendedOnly(false);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePickCategory = (categoryId: CategoryId | 'all', shouldScroll = false) => {
    setSelectedCategory(categoryId);
    if (shouldScroll) {
      scrollToSection('dishes-section');
    }
  };

  const handlePickArea = (area: string) => {
    setSelectedArea(area);
    setSelectedCategory('all');
    scrollToSection('dishes-section');
  };

  const handleMobileTab = (tab: ActiveTab) => {
    setActiveMobileTab(tab);
    if (tab === 'saved') {
      setIsSavedOpen(true);
      return;
    }
    if (tab === 'phrases') {
      scrollToSection('phrasebook-section');
      return;
    }
    if (tab === 'search') {
      scrollToSection('dishes-section');
      window.setTimeout(() => searchInputRef.current?.focus(), 350);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[#141816] pb-16 md:pb-0">
      <Header
        savedCount={savedItems.length}
        onOpenSaved={() => setIsSavedOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <main>
        {/* Hero Split Section */}
        <section className="border-b border-[#E2E5E0] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium text-[#14532D]">
                  Bangkok Street Food &amp; Dish Guide
                </p>
                <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#141816] sm:text-5xl">
                  Discover Thai food, prices, and where to eat
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#525B56] sm:text-[17px]">
                  Browse nine classic food categories from made-to-order wok plates to late-night
                  desserts. Tap any dish to see trusted local stalls, real prices, Thai ordering
                  phrases, and direct map directions.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('categories-section')}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#14532D] px-6 py-3 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Browse Categories</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecommendedOnly(true);
                      setSelectedCategory('all');
                      scrollToSection('dishes-section');
                    }}
                    className="inline-flex min-h-[48px] items-center px-3 py-3 text-sm font-medium text-[#141816] hover:text-[#14532D] hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View Must-Try Dishes
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F5F6F4] lg:h-full lg:min-h-[340px]">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Spread of authentic Thai street food dishes including Tom Yum soup, Pad Kra Pao, green curry, fresh herbs, and jasmine rice on a Bangkok market table"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#F1F5F0] p-8 text-center text-[#14532D]">
                      <p className="font-display text-3xl font-semibold">อาหารไทย</p>
                      <p className="mt-2 text-sm text-[#525B56]">
                        Authentic street stalls and neighborhood kitchens across Bangkok
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 4-column summary strip below hero split */}
            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E2E5E0] pt-8 sm:mt-12 md:grid-cols-4 md:gap-8">
              <div>
                <p className="font-display text-2xl font-semibold text-[#141816] tabular-nums sm:text-3xl">
                  {stats.categoryCount}
                </p>
                <p className="mt-1 text-sm text-[#525B56]">Food categories</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141816] tabular-nums sm:text-3xl">
                  {stats.dishCount}
                </p>
                <p className="mt-1 text-sm text-[#525B56]">Signature dishes</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141816] tabular-nums sm:text-3xl">
                  {stats.spotCount}+
                </p>
                <p className="mt-1 text-sm text-[#525B56]">Recommended spots</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141816] tabular-nums sm:text-3xl">
                  {formatPrice(stats.minPrice, currency)} – {formatPrice(150, currency)}
                </p>
                <p className="mt-1 text-sm text-[#525B56]">Typical solo meal</p>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section
          id="categories-section"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#14532D]">Start Here</p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#141816] sm:text-4xl">
                Browse by food style
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#525B56]">
              Pick a category to jump straight to its dishes, recommended stalls, and local prices.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {FOOD_CATEGORIES.map((category) => {
              const dishCount = DISHES.filter((d) => d.categoryId === category.id).length;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handlePickCategory(category.id, true)}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#14532D] bg-[#F1F5F0]'
                      : 'border-[#E2E5E0] bg-white hover:border-[#B9C1B8]'
                  }`}
                >
                  <FoodVisual
                    src={category.image}
                    alt={`${category.name} — Thai food category`}
                    thaiLabel={category.thaiName}
                    categoryId={category.id}
                    aspectClass="aspect-[16/9]"
                    plateTone={category.plateTone}
                    plateAccent={category.plateAccent}
                  />
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#141816] group-hover:text-[#14532D] transition-colors">
                        {category.name}
                      </h3>
                      <span className="shrink-0 text-xs text-[#6E7772]">{category.thaiName}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#525B56]">
                      {category.subtitle}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E8EBE7] pt-3 text-xs font-medium text-[#525B56]">
                      <span className="tabular-nums">
                        {dishCount} dishes · {category.typicalPriceRange}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#14532D]">
                        Explore
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Menu & Dishes Directory */}
        <section
          id="dishes-section"
          className="border-t border-[#E2E5E0] bg-[#FAFBF9] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-[#14532D]">Menu Directory</p>
                <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#141816] sm:text-4xl">
                  {selectedCategory === 'all'
                    ? 'Dishes & recommended spots'
                    : FOOD_CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? 'Dishes'}
                </h2>
                <p className="mt-2 text-sm text-[#525B56] tabular-nums">
                  Showing {filteredDishes.length}{' '}
                  {filteredDishes.length === 1 ? 'dish' : 'dishes'}
                  {selectedArea !== 'all' && ` in ${selectedArea}`}
                  {' · Tap any dish for prices & locations'}
                </p>
              </div>

              {/* Currency segmented switch */}
              <div className="flex items-center gap-1 self-start rounded-lg bg-[#EBEDE9] p-1 md:self-auto">
                <button
                  type="button"
                  onClick={() => setCurrency('THB')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    currency === 'THB'
                      ? 'bg-white text-[#141816] shadow-sm'
                      : 'text-[#525B56] hover:text-[#141816]'
                  }`}
                >
                  THB (฿)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-white text-[#141816] shadow-sm'
                      : 'text-[#525B56] hover:text-[#141816]'
                  }`}
                >
                  USD ($)
                </button>
              </div>
            </div>

            {/* Search & Filters Toolbar */}
            <div className="mt-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7772]"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dish, Thai name, restaurant, or neighborhood..."
                    aria-label="Search dishes, restaurants, or neighborhoods"
                    className="h-11 w-full rounded-lg border border-[#D4D9D2] bg-white pl-10 pr-10 text-sm text-[#141816] placeholder:text-[#6E7772] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#6E7772] hover:bg-[#F5F6F4] hover:text-[#141816] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRecommendedOnly((v) => !v)}
                    aria-pressed={recommendedOnly}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      recommendedOnly
                        ? 'border-[#14532D] bg-[#14532D] text-white'
                        : 'border-[#D4D9D2] bg-white text-[#141816] hover:bg-[#F5F6F4]'
                    }`}
                  >
                    Must-Try Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setMildOnly((v) => !v)}
                    aria-pressed={mildOnly}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      mildOnly
                        ? 'border-[#14532D] bg-[#14532D] text-white'
                        : 'border-[#D4D9D2] bg-white text-[#141816] hover:bg-[#F5F6F4]'
                    }`}
                  >
                    Not / Mild Spicy
                  </button>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#525B56] hover:bg-[#EBEDE9] hover:text-[#141816] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Interactive Category Tabs */}
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
                role="tablist"
                aria-label="Filter dishes by category"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`min-h-[40px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[#141816] text-white'
                      : 'bg-[#EBEDE9] text-[#3F4843] hover:bg-[#DFE3DC]'
                  }`}
                >
                  All Categories
                </button>
                {FOOD_CATEGORIES.map((category) => {
                  const active = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`min-h-[40px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#141816] text-white'
                          : 'bg-[#EBEDE9] text-[#3F4843] hover:bg-[#DFE3DC]'
                      }`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>

              {/* Active area indicator if selected */}
              {selectedArea !== 'all' && (
                <div className="flex items-center gap-2 text-xs text-[#525B56]">
                  <span>
                    Filtering by neighborhood:{' '}
                    <strong className="font-semibold text-[#141816]">{selectedArea}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArea('all')}
                    className="font-medium text-[#14532D] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Show all areas
                  </button>
                </div>
              )}
            </div>

            {/* Dish Cards Grid */}
            {filteredDishes.length === 0 ? (
              <div className="mt-10 rounded-xl border border-[#E2E5E0] bg-white px-6 py-14 text-center">
                <h3 className="font-display text-xl font-semibold text-[#141816]">
                  No dishes match those filters
                </h3>
                <p className="mt-2 text-sm text-[#525B56]">
                  Try clearing your search or switching back to all food categories.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0F3F22] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Show All Dishes</span>
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDishes.map((dish) => {
                  const category = FOOD_CATEGORIES.find((c) => c.id === dish.categoryId);
                  const prices = dish.restaurants.map((r) => r.priceTHB);
                  const minP = Math.min(...prices);
                  const maxP = Math.max(...prices);
                  const savedCountForDish = savedItems.filter(
                    (item) => item.dishId === dish.id
                  ).length;
                  const topAreas = Array.from(
                    new Set(dish.restaurants.map((r) => r.neighborhood))
                  ).slice(0, 2);

                  return (
                    <article
                      key={dish.id}
                      onClick={() => setActiveDishId(dish.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveDishId(dish.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`View ${dish.name} restaurants, prices, and locations`}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E5E0] bg-white text-left transition-all duration-150 hover:border-[#B2BCB1] hover:shadow-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-[#14532D]"
                    >
                      <FoodVisual
                        src={dish.image}
                        alt={dish.name}
                        thaiLabel={dish.thaiName}
                        categoryId={dish.categoryId}
                        aspectClass="aspect-[4/3]"
                        plateTone={category?.plateTone}
                        plateAccent={category?.plateAccent}
                      />

                      <div className="flex flex-1 flex-col p-5">
                        {/* Quiet unboxed metadata kicker */}
                        <div className="flex items-center justify-between gap-2 text-xs text-[#6E7772]">
                          <span className="truncate">
                            {category?.name}
                            <span aria-hidden="true"> · </span>
                            <span
                              className={
                                dish.spiceLevel >= 2 ? 'text-[#9F2A1D] font-medium' : ''
                              }
                            >
                              {getSpiceShortLabel(dish.spiceLevel)}
                            </span>
                            {dish.recommended && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="font-medium text-[#14532D]">Must-try</span>
                              </>
                            )}
                          </span>
                          {savedCountForDish > 0 && (
                            <Bookmark
                              className="h-3.5 w-3.5 shrink-0 text-[#14532D]"
                              fill="currentColor"
                              aria-label="Saved in your list"
                            />
                          )}
                        </div>

                        <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#141816] group-hover:text-[#14532D] transition-colors">
                          {dish.name}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-[#525B56]">{dish.thaiName}</p>

                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#525B56]">
                          {dish.shortDesc}
                        </p>

                        <div className="mt-4 flex items-center gap-1.5 text-xs text-[#6E7772]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {dish.restaurants.length} spots · {topAreas.join(', ')}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#E8EBE7] pt-3.5">
                          <span className="text-base font-semibold text-[#141816] tabular-nums">
                            {formatPriceRange(minP, maxP, currency)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D]">
                            <span>Prices &amp; Maps</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Neighborhood Overview */}
        <section
          id="neighborhoods-section"
          className="border-t border-[#E2E5E0] bg-white py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#14532D]">Eat By Area</p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#141816] sm:text-4xl">
                Popular Bangkok food neighborhoods
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#525B56]">
                Already staying near a Skytrain or MRT station? Select an area to see nearby dishes
                and average prices per plate.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-8 border-t border-[#E2E5E0] sm:grid-cols-2 lg:grid-cols-3">
              {neighborhoods.slice(0, 9).map((hood) => (
                <button
                  key={hood.area}
                  type="button"
                  onClick={() => handlePickArea(hood.area)}
                  className="group flex items-center justify-between gap-4 border-b border-[#E2E5E0] py-4 text-left hover:bg-[#FAFBF9] -mx-2 px-2 rounded-md transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#141816] group-hover:text-[#14532D] transition-colors">
                      {hood.area}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#6E7772] tabular-nums">
                      {hood.spotCount} recommended {hood.spotCount === 1 ? 'spot' : 'spots'} · Known
                      for {hood.sampleDish}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-[#141816] tabular-nums">
                      ~{formatPrice(hood.avgPriceTHB, currency)}
                    </p>
                    <p className="text-xs text-[#6E7772]">avg dish</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Practical Phrasebook */}
        <PhrasebookSection />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#E2E5E0] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-lg font-semibold text-[#141816]">SiamTable</p>
            <p className="mt-0.5 text-xs text-[#6E7772]">
              Approximate exchange rate: 1 USD ≈ ฿34 THB. Prices reflect typical walk-in street stall
              and shophouse menus.
            </p>
          </div>
          <p className="text-xs text-[#6E7772]">
            Your saved food list stays privately in your browser.
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeMobileTab}
        savedCount={savedItems.length}
        onSelectTab={handleMobileTab}
      />

      {/* Dish Detail Sheet / Modal */}
      <DishDetailSheet
        dish={activeDish}
        category={activeCategoryObj}
        currency={currency}
        savedItems={savedItems}
        onClose={() => setActiveDishId(null)}
        onToggleSave={handleToggleSave}
      />

      {/* Saved Trip Food List Drawer */}
      <SavedListDrawer
        isOpen={isSavedOpen}
        savedItems={savedItems}
        dishes={DISHES}
        currency={currency}
        onClose={() => {
          setIsSavedOpen(false);
          setActiveMobileTab('explore');
        }}
        onRemoveItem={handleToggleSave}
        onClearAll={() => setSavedItems([])}
        onSelectDish={(dishId) => setActiveDishId(dishId)}
      />
    </div>
  );
}
