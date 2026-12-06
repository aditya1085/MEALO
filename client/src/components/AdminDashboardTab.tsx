// AI-assisted draft - reviewed by team
// Admin reports dashboard with date filter, status breakdown, top 5 items, waste summary, 7-day bar chart, and CSV export.

import { AlertCircle, Calendar, Download } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { AdminReportData, OrderStatus } from '../lib/types';
import { getWasteReasonLabelKey } from './StaffWasteTab';

interface AdminDashboardTabProps {
  report: AdminReportData | null;
  selectedDate: string;
  isLoading: boolean;
  errorMessage: string | null;
  onDateChange: (nextDate: string) => void;
  onResetToday: () => void;
  onExportCsv: (kind: 'orders' | 'waste') => Promise<void>;
}

const STATUS_ROWS: Array<{
  status: OrderStatus;
  labelKey: 'statusReceived' | 'statusPreparing' | 'statusReady' | 'statusCollected' | 'statusCancelled';
  barColor: string;
  textColor: string;
}> = [
  { status: 'received', labelKey: 'statusReceived', barColor: 'bg-[#6B7280]', textColor: 'text-[#6B7280]' },
  { status: 'preparing', labelKey: 'statusPreparing', barColor: 'bg-[#C8963E]', textColor: 'text-[#9A6E1E]' },
  { status: 'ready', labelKey: 'statusReady', barColor: 'bg-[#1F4D3A]', textColor: 'text-[#1F4D3A]' },
  { status: 'collected', labelKey: 'statusCollected', barColor: 'bg-[#9CB39C]', textColor: 'text-[#1F4D3A]' },
  { status: 'cancelled', labelKey: 'statusCancelled', barColor: 'bg-[#B3402F]', textColor: 'text-[#B3402F]' },
];

function formatShortDay(isoDate: string, locale: 'en' | 'hi'): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function AdminDashboardTab({
  report,
  selectedDate,
  isLoading,
  errorMessage,
  onDateChange,
  onResetToday,
  onExportCsv,
}: AdminDashboardTabProps) {
  const { language, t } = useLanguage();
  const [exportingKind, setExportingKind] = useState<'orders' | 'waste' | null>(null);

  async function handleExport(kind: 'orders' | 'waste') {
    setExportingKind(kind);
    try {
      await onExportCsv(kind);
    } finally {
      setExportingKind(null);
    }
  }

  const maxDailyOrders = report
    ? Math.max(1, ...report.ordersPerDay.map((day) => day.count))
    : 1;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('adminTitle')}</h1>
          <p className="text-sm text-[#5C5B57] mt-1">{t('adminHelper')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white border border-[#E2DBD0] rounded-lg px-3 py-1.5 min-h-[44px]">
            <Calendar className="w-4 h-4 text-[#1F4D3A] shrink-0" aria-hidden="true" />
            <label htmlFor="admin-report-date" className="text-xs font-medium text-[#5C5B57] whitespace-nowrap">
              {t('adminDateFilterLabel')}
            </label>
            <input
              id="admin-report-date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onDateChange(e.target.value);
              }}
              className="text-sm font-semibold text-[#2B2B2B] bg-transparent focus:outline-none tabular-nums"
            />
          </div>

          <button
            type="button"
            onClick={onResetToday}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#DCE5DC]/40 text-xs font-semibold text-[#1F4D3A] transition-colors cursor-pointer"
          >
            {t('adminTodayButton')}
          </button>

          <button
            type="button"
            disabled={exportingKind !== null}
            onClick={() => void handleExport('orders')}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-60 text-[#2B2B2B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{exportingKind === 'orders' ? t('adminExporting') : t('adminExportOrdersCsv')}</span>
          </button>

          <button
            type="button"
            disabled={exportingKind !== null}
            onClick={() => void handleExport('waste')}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#1F4D3A] bg-white hover:bg-[#DCE5DC]/40 disabled:opacity-60 text-[#1F4D3A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{exportingKind === 'waste' ? t('adminExporting') : t('adminExportWasteCsv')}</span>
          </button>
        </div>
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

      {isLoading && !report ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((slot) => (
            <div key={slot} className="h-40 bg-white border border-[#E2DBD0] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : report ? (
        <div className="space-y-6">
          {/* Row 1: Summary Totals & Status Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#5C5B57]">{t('cardOrdersToday')}</h2>
                <p className="text-4xl font-bold text-[#1F4D3A] tabular-nums mt-2">
                  {report.ordersToday}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E2DBD0] flex items-center justify-between text-sm">
                <span className="text-[#5C5B57]">{t('cardSalesToday')}</span>
                <span className="font-bold text-[#2B2B2B] tabular-nums">₹{report.revenueToday}</span>
              </div>
            </div>

            <section className="lg:col-span-2 bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
              <h2 className="text-sm font-bold text-[#1F4D3A] mb-4">{t('cardOrdersByStatus')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {STATUS_ROWS.map((item) => (
                  <div key={item.status} className="border border-[#E2DBD0] rounded-lg p-3 bg-[#FAF6EE]/60">
                    <div className={`w-full h-1.5 rounded-sm mb-2 ${item.barColor}`} />
                    <p className={`text-xs font-semibold ${item.textColor}`}>{t(item.labelKey)}</p>
                    <p className="text-2xl font-bold text-[#2B2B2B] tabular-nums mt-1">
                      {report.statusCounts[item.status] ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Row 2: Most Ordered (Top 5) & Food Wasted and Why */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
              <h2 className="text-base font-bold text-[#1F4D3A] mb-3">{t('cardMostOrdered')}</h2>
              {report.topItems.length === 0 ? (
                <p className="text-sm text-[#5C5B57]">{t('adminNoTopItems')}</p>
              ) : (
                <ul className="divide-y divide-[#E2DBD0]">
                  {report.topItems.map((item, idx) => (
                    <li key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span className="text-xs font-bold text-[#5C5B57] tabular-nums w-5">
                          {idx + 1}.
                        </span>
                        <span className="font-semibold text-[#2B2B2B] truncate">
                          {language === 'hi' ? item.name_hi : item.name_en}
                        </span>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="font-bold text-[#1F4D3A]">
                          {item.total_quantity} {t('adminUnitsSuffix')}
                        </span>
                        <span className="text-[#5C5B57] ml-2">· ₹{item.total_sales}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
              <h2 className="text-base font-bold text-[#1F4D3A] mb-3">{t('cardFoodWasted')}</h2>
              {report.wasteByReason.length === 0 ? (
                <p className="text-sm text-[#5C5B57]">{t('adminNoWaste')}</p>
              ) : (
                <div className="space-y-4">
                  <ul className="divide-y divide-[#E2DBD0]">
                    {report.wasteByReason.map((row) => (
                      <li key={row.reason} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-[#2B2B2B]">
                          {t(getWasteReasonLabelKey(row.reason))}
                        </span>
                        <span className="tabular-nums text-[#B3402F] font-bold">
                          {row.total_quantity} {t('adminWasteUnitsSuffix')}
                          <span className="text-xs font-normal text-[#5C5B57] ml-1.5">
                            ({row.entry_count} {t('adminEntriesSuffix')})
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          {/* Row 3: Simple Bar Chart of Orders Per Day (7-day window) */}
          <section className="bg-white border border-[#E2DBD0] rounded-lg p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
            <h2 className="text-base font-bold text-[#1F4D3A] mb-5">{t('cardOrdersPerDay')}</h2>
            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-6 border-b border-[#E2DBD0]">
              {report.ordersPerDay.map((day) => {
                const heightPercent = Math.round((day.count / maxDailyOrders) * 100);
                const isSelectedDay = day.date === report.selectedDate;
                return (
                  <div key={day.date} className="h-full flex flex-col justify-end items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-[#2B2B2B] tabular-nums">{day.count}</span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end">
                      <div
                        key={`${report.selectedDate}-${day.date}-${day.count}`}
                        className={`w-full rounded-t-md mealo-bar-grow ${
                          day.count === 0
                            ? 'bg-[#DCE5DC]/60 min-h-[4px]'
                            : isSelectedDay
                              ? 'bg-[#C8963E]'
                              : 'bg-[#1F4D3A]'
                        }`}
                        style={{ height: day.count === 0 ? '4px' : `${Math.max(12, heightPercent)}%` }}
                        aria-label={`${day.date}: ${day.count}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-2">
              {report.ordersPerDay.map((day) => (
                <span
                  key={day.date}
                  className={`text-[11px] sm:text-xs text-center tabular-nums truncate ${
                    day.date === report.selectedDate ? 'font-bold text-[#1F4D3A]' : 'text-[#5C5B57]'
                  }`}
                >
                  {formatShortDay(day.date, language)}
                </span>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
