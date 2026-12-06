// AI-assisted draft - reviewed by team
// Student cart view with quantity controls, Pay at pickup notice, order submission, and confirmation screen.

import {
  AlertCircle,
  ClipboardList,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CartLine, OrderRecord } from '../lib/types';
import { FoodImage } from './FoodImage';

interface StudentCartTabProps {
  cartLines: CartLine[];
  totalAmount: number;
  isPlacing: boolean;
  errorMessage: string | null;
  confirmedOrder: OrderRecord | null;
  onChangeQuantity: (itemId: number, delta: number) => void;
  onRemoveItem: (itemId: number) => void;
  onPlaceOrder: () => void;
  onGoToMenu: () => void;
  onTrackOrder: () => void;
}

export function StudentCartTab({
  cartLines,
  totalAmount,
  isPlacing,
  errorMessage,
  confirmedOrder,
  onChangeQuantity,
  onRemoveItem,
  onPlaceOrder,
  onGoToMenu,
  onTrackOrder,
}: StudentCartTabProps) {
  const { language, t } = useLanguage();

  if (confirmedOrder) {
    return (
      <div key="confirmed" className="space-y-6 mealo-page-fade">
        <section className="bg-white border border-[#1F4D3A]/30 rounded-lg p-6 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-5">
          <div className="flex items-start gap-3">
            <svg
              viewBox="0 0 32 32"
              className="w-8 h-8 shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <circle
                cx="16"
                cy="16"
                r="13"
                fill="none"
                stroke="#1F4D3A"
                strokeWidth="2.2"
                className="mealo-check-circle"
              />
              <path
                d="M9.5 16.5 L14 21 L22.5 11.5"
                fill="none"
                stroke="#1F4D3A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mealo-check-mark"
              />
            </svg>
            <div>
              <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('orderConfirmedTitle')}</h1>
              <p className="text-sm text-[#5C5B57] mt-1">{t('orderConfirmedHelper')}</p>
            </div>
          </div>

          <div className="bg-[#DCE5DC]/60 border border-[#C6D4C6] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5C5B57]">{t('orderNumberLabel')}</p>
              <p className="text-3xl font-bold text-[#1F4D3A] tabular-nums">#{confirmedOrder.id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-[#5C5B57]">{t('cartTotalLabel')}</p>
              <p className="text-xl font-bold text-[#2B2B2B] tabular-nums">₹{confirmedOrder.total_amount}</p>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#E2DBD0] pt-4">
            {confirmedOrder.items.map((line) => {
              const displayName = language === 'hi' ? line.name_hi : line.name_en;
              return (
                <div key={line.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 shrink-0">
                      <FoodImage src={line.image_path} alt={displayName} compact />
                    </div>
                    <span className="text-[#2B2B2B] truncate">
                      {displayName} × {line.quantity}
                    </span>
                  </div>
                  <span className="font-medium text-[#2B2B2B] tabular-nums shrink-0">
                    ₹{line.unit_price * line.quantity}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-sm text-[#5C5B57] border-t border-[#E2DBD0] pt-4">
            <Wallet className="w-4 h-4 text-[#1F4D3A] shrink-0" aria-hidden="true" />
            <span>
              {t('paymentModeLabel')}: <strong className="text-[#2B2B2B]">{t('payAtPickup')}</strong>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onTrackOrder}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-lg bg-[#C8963E] hover:bg-[#B88732] text-[#2B2B2B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              <span>{t('trackOrderButton')}</span>
            </button>
            <button
              type="button"
              onClick={onGoToMenu}
              className="min-h-[48px] px-4 py-2.5 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-[#1F4D3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
              <span>{t('orderMoreButton')}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div key="cart" className="space-y-6 mealo-page-fade">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('cartTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('cartHelper')}</p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm text-[#B3402F]"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {cartLines.length === 0 ? (
        <div className="bg-white border border-[#E2DBD0] rounded-lg p-6 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4">
          <p className="text-sm text-[#5C5B57]">{t('cartEmpty')}</p>
          <button
            type="button"
            onClick={onGoToMenu}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#C8963E] hover:bg-[#B88732] text-[#2B2B2B] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
            <span>{t('goToMenuButton')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-white border border-[#E2DBD0] rounded-lg divide-y divide-[#E2DBD0] shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
            {cartLines.map(({ item, quantity }) => {
              const displayName = language === 'hi' ? item.name_hi : item.name_en;
              return (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 shrink-0">
                      <FoodImage src={item.image_path} alt={displayName} compact />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[#2B2B2B] truncate">{displayName}</h2>
                      <p className="text-xs text-[#5C5B57] tabular-nums mt-0.5">
                        ₹{item.price} × {quantity} = <strong className="text-[#1F4D3A]">₹{item.price * quantity}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center border border-[#E2DBD0] rounded-lg bg-[#FAF6EE]">
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(item.id, -1)}
                        aria-label={`${displayName} -`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#2B2B2B] hover:bg-[#DCE5DC]/60 rounded-l-lg transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span
                        key={quantity}
                        className="px-2.5 text-sm font-bold tabular-nums min-w-[28px] text-center mealo-qty-fade"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQuantity(item.id, 1)}
                        aria-label={`${displayName} +`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#2B2B2B] hover:bg-[#DCE5DC]/60 rounded-r-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="min-h-[44px] px-3 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-[#B3402F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('cartRemove')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary & Checkout Card */}
          <aside className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-3">
              <span className="text-sm font-medium text-[#5C5B57]">{t('cartTotalLabel')}</span>
              <span className="text-2xl font-bold text-[#1F4D3A] tabular-nums">₹{totalAmount}</span>
            </div>

            <div className="bg-[#DCE5DC]/60 border border-[#C6D4C6] rounded-lg p-3 flex items-start gap-2.5">
              <Wallet className="w-4 h-4 text-[#1F4D3A] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <p className="text-[#5C5B57]">{t('paymentModeLabel')}</p>
                <p className="font-semibold text-[#1F4D3A] text-sm">{t('payAtPickup')}</p>
              </div>
            </div>

            <button
              type="button"
              disabled={isPlacing}
              onClick={onPlaceOrder}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-60 text-[#2B2B2B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{isPlacing ? t('placingOrder') : t('placeOrderButton')}</span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
