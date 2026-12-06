// AI-assisted draft - reviewed by team
// Staff walk-in counter order page: pick items, adjust quantities, and save as walk_in with no user.

import { AlertCircle, CheckCircle2, ClipboardCheck, Minus, Plus, PlusSquare } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem, OrderRecord } from '../lib/types';

interface StaffWalkInTabProps {
  items: MenuItem[];
  isSaving: boolean;
  errorMessage: string | null;
  savedOrder: OrderRecord | null;
  onSaveWalkInOrder: (quantities: Record<number, number>) => Promise<boolean>;
  onResetSaved: () => void;
  onViewQueue: () => void;
}

export function StaffWalkInTab({
  items,
  isSaving,
  errorMessage,
  savedOrder,
  onSaveWalkInOrder,
  onResetSaved,
  onViewQueue,
}: StaffWalkInTabProps) {
  const { language, t } = useLanguage();
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  function changeQty(itemId: number, delta: number) {
    setQuantities((prev) => {
      const next = (prev[itemId] ?? 0) + delta;
      if (next <= 0) {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      }
      return { ...prev, [itemId]: Math.min(next, 50) };
    });
  }

  const selectedLines = useMemo(() => {
    return items
      .filter((item) => (quantities[item.id] ?? 0) > 0)
      .map((item) => ({ item, quantity: quantities[item.id] }));
  }, [items, quantities]);

  const totalAmount = useMemo(
    () => selectedLines.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
    [selectedLines]
  );

  async function handleSave() {
    const ok = await onSaveWalkInOrder(quantities);
    if (ok) {
      setQuantities({});
    }
  }

  if (savedOrder) {
    return (
      <div className="space-y-5">
        <section className="bg-white border border-[#1F4D3A]/30 rounded-lg p-6 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#1F4D3A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('staffWalkInSavedTitle')}</h1>
              <p className="text-sm text-[#5C5B57] mt-1">
                {t('orderTypeWalkIn')} · #{savedOrder.id}
              </p>
            </div>
          </div>

          <div className="bg-[#DCE5DC]/60 border border-[#C6D4C6] rounded-lg p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5C5B57]">{t('orderNumberLabel')}</p>
              <p className="text-3xl font-bold text-[#1F4D3A] tabular-nums">#{savedOrder.id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#5C5B57]">{t('cartTotalLabel')}</p>
              <p className="text-xl font-bold text-[#2B2B2B] tabular-nums">₹{savedOrder.total_amount}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onViewQueue}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-lg bg-[#C8963E] hover:bg-[#B88732] text-[#2B2B2B] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              <span>{t('staffWalkInViewQueue')}</span>
            </button>
            <button
              type="button"
              onClick={onResetSaved}
              className="min-h-[48px] px-4 py-2.5 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] text-[#1F4D3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <PlusSquare className="w-5 h-5" aria-hidden="true" />
              <span>{t('staffWalkInNewOrder')}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('staffWalkInTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('staffWalkInHelper')}</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Item Picker */}
        <div className="lg:col-span-2 bg-white border border-[#E2DBD0] rounded-lg divide-y divide-[#E2DBD0] shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
          {items.map((item) => {
            const isSoldOut = item.is_available === 0;
            const qty = quantities[item.id] ?? 0;
            const displayName = language === 'hi' ? item.name_hi : item.name_en;

            return (
              <div
                key={item.id}
                className={`p-4 flex items-center justify-between gap-3 ${isSoldOut ? 'bg-[#F3EFE6] opacity-70' : ''}`}
              >
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#2B2B2B] truncate">{displayName}</p>
                  <p className="text-sm text-[#1F4D3A] font-medium tabular-nums">
                    ₹{item.price}
                    {isSoldOut && <span className="text-[#B3402F] ml-2">· {t('soldOut')}</span>}
                  </p>
                </div>

                {isSoldOut ? (
                  <button
                    type="button"
                    disabled
                    className="min-h-[48px] px-4 py-2 rounded-lg border border-[#D4CCC0] bg-[#E6E0D4] text-[#5C5B57] text-xs font-semibold cursor-not-allowed"
                  >
                    {t('soldOut')}
                  </button>
                ) : qty > 0 ? (
                  <div className="inline-flex items-center border border-[#1F4D3A] rounded-lg bg-[#FAF6EE] shrink-0">
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, -1)}
                      aria-label={`${displayName} -`}
                      className="min-h-[48px] min-w-[48px] flex items-center justify-center text-[#1F4D3A] hover:bg-[#DCE5DC] rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-base font-bold tabular-nums min-w-[32px] text-center">{qty}</span>
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, 1)}
                      aria-label={`${displayName} +`}
                      className="min-h-[48px] min-w-[48px] flex items-center justify-center text-[#1F4D3A] hover:bg-[#DCE5DC] rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => changeQty(item.id, 1)}
                    className="min-h-[48px] px-4 py-2 rounded-lg bg-[#1F4D3A] hover:bg-[#173B2C] text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t('addButton')}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Walk-in Order Summary */}
        <aside className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4">
          {selectedLines.length === 0 ? (
            <p className="text-sm text-[#5C5B57]">{t('staffWalkInSelectHint')}</p>
          ) : (
            <div className="space-y-2 border-b border-[#E2DBD0] pb-3">
              {selectedLines.map(({ item, quantity }) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="text-[#2B2B2B]">
                    {language === 'hi' ? item.name_hi : item.name_en} × {quantity}
                  </span>
                  <span className="font-semibold tabular-nums">₹{item.price * quantity}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5C5B57]">{t('cartTotalLabel')}</span>
            <span className="text-2xl font-bold text-[#1F4D3A] tabular-nums">₹{totalAmount}</span>
          </div>

          <button
            type="button"
            disabled={isSaving || selectedLines.length === 0}
            onClick={() => void handleSave()}
            className="w-full min-h-[52px] px-4 py-3 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-50 text-[#2B2B2B] text-base font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <PlusSquare className="w-5 h-5" aria-hidden="true" />
            <span>{isSaving ? t('staffWalkInSaving') : t('staffWalkInSaveButton')}</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
