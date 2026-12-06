// AI-assisted draft - reviewed by team
// Staff waste logging screen: short form (item, quantity, reason) and today's recorded entries.

import { AlertCircle, CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem, WasteReason, WasteRecord } from '../lib/types';

interface StaffWasteTabProps {
  items: MenuItem[];
  entries: WasteRecord[];
  isLoading: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  onLogWaste: (payload: { itemId: number; quantity: number; reason: WasteReason }) => Promise<boolean>;
}

const WASTE_REASONS: Array<{
  value: WasteReason;
  labelKey:
    | 'wasteReasonOvercooked'
    | 'wasteReasonUnsold'
    | 'wasteReasonExpired'
    | 'wasteReasonSpoiled'
    | 'wasteReasonOther';
}> = [
  { value: 'unsold', labelKey: 'wasteReasonUnsold' },
  { value: 'overcooked', labelKey: 'wasteReasonOvercooked' },
  { value: 'expired', labelKey: 'wasteReasonExpired' },
  { value: 'spoiled', labelKey: 'wasteReasonSpoiled' },
  { value: 'other', labelKey: 'wasteReasonOther' },
];

export function getWasteReasonLabelKey(reason: WasteReason) {
  switch (reason) {
    case 'overcooked':
      return 'wasteReasonOvercooked' as const;
    case 'unsold':
      return 'wasteReasonUnsold' as const;
    case 'expired':
      return 'wasteReasonExpired' as const;
    case 'spoiled':
      return 'wasteReasonSpoiled' as const;
    case 'other':
      return 'wasteReasonOther' as const;
  }
}

export function StaffWasteTab({
  items,
  entries,
  isLoading,
  isSaving,
  errorMessage,
  onLogWaste,
}: StaffWasteTabProps) {
  const { language, t } = useLanguage();
  const [itemId, setItemId] = useState<number>(items[0]?.id ?? 0);
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState<WasteReason>('unsold');
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (itemId === 0 && items.length > 0) {
      setItemId(items[0].id);
    }
  }, [items, itemId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    if (!itemId || !Number.isInteger(quantity) || quantity <= 0 || quantity > 500) {
      setValidationError(t('wasteValidationError'));
      return;
    }

    const ok = await onLogWaste({ itemId, quantity, reason });
    if (ok) {
      setQuantity(1);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('staffWasteTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('staffWasteHelper')}</p>
      </div>

      {(errorMessage || validationError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm text-[#B3402F]"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{validationError ?? errorMessage}</span>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-[#1F4D3A]/30 bg-[#DCE5DC] text-sm font-semibold text-[#1F4D3A]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('wasteSavedNotice')}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="waste-item" className="block text-sm font-medium text-[#2B2B2B] mb-1.5">
              {t('wasteItemLabel')}
            </label>
            <select
              id="waste-item"
              value={itemId}
              onChange={(e) => setItemId(Number(e.target.value))}
              className="w-full min-h-[48px] px-3.5 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg text-[#2B2B2B] focus:outline-none focus:border-[#1F4D3A]"
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {language === 'hi' ? item.name_hi : item.name_en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="waste-quantity" className="block text-sm font-medium text-[#2B2B2B] mb-1.5">
              {t('wasteQuantityLabel')}
            </label>
            <div className="inline-flex w-full items-center border border-[#E2DBD0] rounded-lg bg-[#FAF6EE]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={t('decreaseQty')}
                className="min-h-[48px] min-w-[48px] flex items-center justify-center text-[#2B2B2B] hover:bg-[#DCE5DC]/60 rounded-l-lg cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                id="waste-quantity"
                type="number"
                min={1}
                max={500}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full min-h-[48px] bg-transparent text-center text-base font-bold tabular-nums text-[#2B2B2B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(500, q + 1))}
                aria-label={t('increaseQty')}
                className="min-h-[48px] min-w-[48px] flex items-center justify-center text-[#2B2B2B] hover:bg-[#DCE5DC]/60 rounded-r-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="waste-reason" className="block text-sm font-medium text-[#2B2B2B] mb-1.5">
              {t('wasteReasonLabel')}
            </label>
            <select
              id="waste-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as WasteReason)}
              className="w-full min-h-[48px] px-3.5 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg text-[#2B2B2B] focus:outline-none focus:border-[#1F4D3A]"
            >
              {WASTE_REASONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isSaving || items.length === 0}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-60 text-[#2B2B2B] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{isSaving ? t('wasteSaving') : t('wasteSaveButton')}</span>
          </button>
        </div>
      </form>

      <section aria-labelledby="today-waste-list" className="space-y-3">
        <h2 id="today-waste-list" className="text-base font-bold text-[#1F4D3A]">
          {t('wasteListHeading')}
        </h2>

        {isLoading && entries.length === 0 ? (
          <div className="h-24 bg-white border border-[#E2DBD0] rounded-lg animate-pulse" />
        ) : entries.length === 0 ? (
          <div className="bg-white border border-[#E2DBD0] rounded-lg p-5 text-sm text-[#5C5B57]">
            {t('wasteListEmpty')}
          </div>
        ) : (
          <div className="bg-white border border-[#E2DBD0] rounded-lg divide-y divide-[#E2DBD0] shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
            {entries.map((entry) => (
              <div key={entry.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#2B2B2B] truncate">
                    {language === 'hi' ? entry.name_hi : entry.name_en}
                  </p>
                  <p className="text-xs text-[#5C5B57] mt-0.5">
                    <span>{t(getWasteReasonLabelKey(entry.reason))}</span>
                    {entry.logged_by_name && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {t('wasteLoggedBy')}: {entry.logged_by_name}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <span className="text-base font-bold text-[#B3402F] tabular-nums shrink-0">
                  × {entry.quantity}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
