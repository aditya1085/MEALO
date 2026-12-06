// AI-assisted draft - reviewed by team
// Student menu view: search, category filter bar, 2-column mobile photo cards, sold-out state, and add/quantity controls.

import { Minus, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem } from '../lib/types';
import { FoodImage } from './FoodImage';

interface StudentMenuTabProps {
  items: MenuItem[];
  isLoading: boolean;
  error: string | null;
  cartQuantities: Record<number, number>;
  showGuide: boolean;
  animateCards?: boolean;
  cartBumpTick?: number;
  onDismissGuide: () => void;
  onAddItem: (item: MenuItem) => void;
  onChangeQuantity: (itemId: number, delta: number) => void;
  onGoToCart: () => void;
}

export function StudentMenuTab({
  items,
  isLoading,
  error,
  cartQuantities,
  showGuide,
  animateCards = false,
  cartBumpTick = 0,
  onDismissGuide,
  onAddItem,
  onChangeQuantity,
  onGoToCart,
}: StudentMenuTabProps) {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Extract ordered unique categories using English key as stable identifier.
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!map.has(item.category_en)) {
        map.set(item.category_en, language === 'hi' ? item.category_hi : item.category_en);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [items, language]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category_en !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name_en.toLowerCase().includes(q) ||
        item.name_hi.toLowerCase().includes(q) ||
        item.category_en.toLowerCase().includes(q) ||
        item.category_hi.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const groupedSections = useMemo(() => {
    const groups = new Map<string, { label: string; items: MenuItem[] }>();
    for (const item of filteredItems) {
      const key = item.category_en;
      const label = language === 'hi' ? item.category_hi : item.category_en;
      const group = groups.get(key) ?? { label, items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.entries()).map(([key, group]) => ({ key, ...group }));
  }, [filteredItems, language]);

  const totalCartCount = Object.values(cartQuantities).reduce((sum, qty) => sum + qty, 0);
  const totalCartAmount = items.reduce(
    (sum, item) => sum + (cartQuantities[item.id] ?? 0) * item.price,
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('studentTitle')}</h1>
          <p className="text-sm text-[#5C5B57] mt-1">{t('studentHelper')}</p>
        </div>

        {totalCartCount > 0 && (
          <button
            type="button"
            onClick={onGoToCart}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#C8963E] hover:bg-[#B88732] text-[#2B2B2B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              key={cartBumpTick}
              className={`inline-flex items-center gap-2 ${cartBumpTick ? 'mealo-cart-bump' : ''}`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                {t('viewCartCta')} · {totalCartCount} · ₹{totalCartAmount}
              </span>
            </span>
          </button>
        )}
      </div>

      {/* Dismissible 3-step guide for first-time users */}
      {showGuide && (
        <section
          aria-label={t('howItWorksTitle')}
          className="bg-[#DCE5DC] border border-[#C6D4C6] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <p className="text-xs font-bold text-[#1F4D3A] mb-1">{t('howItWorksTitle')}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-[#2B2B2B]">
              <span>{t('howItWorksStep1')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('howItWorksStep2')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('howItWorksStep3')}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissGuide}
            className="self-start sm:self-center min-h-[36px] px-3 py-1 rounded-lg bg-white border border-[#C6D4C6] text-xs font-semibold text-[#1F4D3A] inline-flex items-center gap-1 hover:bg-[#FAF6EE] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('dismissGuide')}</span>
          </button>
        </section>
      )}

      {/* Search Box + Category Filter Bar above the menu */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5C5B57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="w-full min-h-[44px] pl-10 pr-20 py-2 bg-white border border-[#E2DBD0] rounded-lg text-sm text-[#2B2B2B] placeholder:text-[#5C5B57]/70 focus:outline-none focus:border-[#1F4D3A] focus:ring-1 focus:ring-[#1F4D3A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 text-xs font-semibold text-[#1F4D3A] hover:bg-[#DCE5DC]/50 rounded-md cursor-pointer"
            >
              {t('clearSearch')}
            </button>
          )}
        </div>

        {categories.length > 0 && (
          <nav
            aria-label={t('categoryFilterLabel')}
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'ALL'}
              onClick={() => setSelectedCategory('ALL')}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-[#1F4D3A] border-[#1F4D3A] text-white'
                  : 'bg-white border-[#E2DBD0] text-[#2B2B2B] hover:bg-[#DCE5DC]/50'
              }`}
            >
              {t('allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                aria-pressed={selectedCategory === cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.key
                    ? 'bg-[#1F4D3A] border-[#1F4D3A] text-white'
                    : 'bg-white border-[#E2DBD0] text-[#2B2B2B] hover:bg-[#DCE5DC]/50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm text-[#B3402F]">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((slot) => (
            <div
              key={slot}
              className="bg-white border border-[#E2DBD0] rounded-lg overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-[#F2E9D8]" />
              <div className="p-3 space-y-2">
                <div className="h-4 w-3/4 bg-[#EFEAE0] rounded" />
                <div className="h-4 w-1/3 bg-[#EFEAE0] rounded" />
                <div className="h-11 w-full bg-[#EFEAE0] rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : groupedSections.length === 0 ? (
        <div className="bg-white border border-[#E2DBD0] rounded-lg p-6 text-sm text-[#5C5B57]">
          {items.length === 0 ? t('menuEmpty') : t('menuEmptySearch')}
        </div>
      ) : (
        <div className="space-y-6">
          {(() => {
            let linearCardIndex = 0;
            return groupedSections.map((section) => (
              <section key={section.key} aria-labelledby={`cat-${section.key}`}>
                <h2
                  id={`cat-${section.key}`}
                  className="text-base font-bold text-[#1F4D3A] pb-2 mb-3 border-b border-[#E2DBD0]"
                >
                  {section.label}
                </h2>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-3 gap-3">
                  {section.items.map((item) => {
                    const isSoldOut = item.is_available === 0;
                    const qty = cartQuantities[item.id] ?? 0;
                    const displayName = language === 'hi' ? item.name_hi : item.name_en;
                    const cardIndex = linearCardIndex++;
                    const entranceClass =
                      animateCards && cardIndex < 8
                        ? `mealo-card-enter mealo-stagger-${cardIndex}`
                        : '';

                    return (
                      <article
                        key={item.id}
                        className={`border rounded-lg overflow-hidden flex flex-col justify-between transition-colors ${entranceClass} ${
                          isSoldOut
                            ? 'bg-[#EFEAE0] border-[#DFD8CC]'
                            : 'bg-white border-[#E2DBD0] shadow-[0_1px_2px_rgba(43,43,43,0.05)]'
                        }`}
                      >
                      <FoodImage
                        src={item.image_path}
                        alt={displayName}
                        dimmed={isSoldOut}
                        overlayLabel={isSoldOut ? t('soldOut') : undefined}
                        frameless
                      />

                      <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3
                            className={`text-sm sm:text-base font-semibold leading-snug line-clamp-2 ${
                              isSoldOut ? 'text-[#5C5B57]' : 'text-[#2B2B2B]'
                            }`}
                          >
                            {displayName}
                          </h3>
                          <p
                            className={`text-sm font-bold tabular-nums mt-1 ${
                              isSoldOut ? 'text-[#5C5B57]' : 'text-[#1F4D3A]'
                            }`}
                          >
                            ₹{item.price}
                          </p>
                        </div>

                        {isSoldOut ? (
                          <button
                            type="button"
                            disabled
                            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D4CCC0] bg-[#E6E0D4] text-[#5C5B57] text-xs font-semibold whitespace-nowrap cursor-not-allowed"
                          >
                            {t('soldOut')}
                          </button>
                        ) : qty > 0 ? (
                          <div className="w-full min-h-[44px] inline-flex items-center justify-between border border-[#1F4D3A] rounded-lg bg-[#FAF6EE]">
                            <button
                              type="button"
                              onClick={() => onChangeQuantity(item.id, -1)}
                              aria-label={`${t('decreaseQty')}: ${displayName}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1F4D3A] hover:bg-[#DCE5DC] rounded-l-lg transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span
                              key={qty}
                              className="px-2 text-sm font-bold text-[#2B2B2B] tabular-nums text-center mealo-qty-fade"
                            >
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onChangeQuantity(item.id, 1)}
                              aria-label={`${t('increaseQty')}: ${displayName}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1F4D3A] hover:bg-[#DCE5DC] rounded-r-lg transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddItem(item)}
                            className="mealo-add-btn w-full min-h-[44px] px-3 py-2 rounded-lg bg-[#1F4D3A] hover:bg-[#173B2C] active:scale-95 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-[transform,background-color] duration-150 ease-out whitespace-nowrap cursor-pointer"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>{t('addButton')}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
            ));
          })()}
        </div>
      )}
    </div>
  );
}
