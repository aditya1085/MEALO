// AI-assisted draft - reviewed by team
// Staff sold-out management screen: large high-contrast on/off toggles for each canteen item.

import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem } from '../lib/types';

interface StaffSoldOutTabProps {
  items: MenuItem[];
  isLoading: boolean;
  errorMessage: string | null;
  togglingItemId: number | null;
  onToggleAvailability: (item: MenuItem) => void;
}

export function StaffSoldOutTab({
  items,
  isLoading,
  errorMessage,
  togglingItemId,
  onToggleAvailability,
}: StaffSoldOutTabProps) {
  const { language, t } = useLanguage();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('staffSoldOutTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('staffSoldOutHelper')}</p>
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

      {isLoading && items.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((slot) => (
            <div key={slot} className="h-20 bg-white border border-[#E2DBD0] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-[#E2DBD0] rounded-lg p-6 text-sm text-[#5C5B57]">
          {t('menuEmpty')}
        </div>
      ) : (
        <div className="bg-white border border-[#E2DBD0] rounded-lg divide-y divide-[#E2DBD0] shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
          {items.map((item) => {
            const isAvailable = item.is_available === 1;
            const isBusy = togglingItemId === item.id;
            const displayName = language === 'hi' ? item.name_hi : item.name_en;
            const displayCategory = language === 'hi' ? item.category_hi : item.category_en;

            return (
              <div
                key={item.id}
                className={`p-4 flex items-center justify-between gap-4 transition-colors ${
                  isAvailable ? '' : 'bg-[#F5F1E9]'
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-base font-semibold truncate ${isAvailable ? 'text-[#2B2B2B]' : 'text-[#5C5B57]'}`}>
                    {displayName}
                  </p>
                  <p className="text-xs text-[#5C5B57] tabular-nums mt-0.5">
                    <span>{displayCategory}</span>
                    <span aria-hidden="true"> · </span>
                    <span>₹{item.price}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={`font-semibold ${isAvailable ? 'text-[#1F4D3A]' : 'text-[#B3402F]'}`}>
                      {isAvailable ? t('staffStatusAvailable') : t('staffStatusSoldOut')}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isAvailable}
                  aria-label={`${displayName}: ${isAvailable ? t('staffStatusAvailable') : t('staffStatusSoldOut')}`}
                  disabled={isBusy}
                  onClick={() => onToggleAvailability(item)}
                  className="min-h-[48px] px-3 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] inline-flex items-center gap-3 shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      isAvailable ? 'text-[#1F4D3A]' : 'text-[#B3402F]'
                    }`}
                  >
                    {isAvailable ? t('staffStatusAvailable') : t('staffStatusSoldOut')}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mealo-switch-track relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150 ease-out ${
                      isAvailable ? 'bg-[#1F4D3A]' : 'bg-[#B3402F]/30'
                    }`}
                  >
                    <span
                      className={`mealo-switch-thumb inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-out ${
                        isAvailable ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
