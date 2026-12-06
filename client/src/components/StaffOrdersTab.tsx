// AI-assisted draft - reviewed by team
// Staff live order queue: oldest first, 4 status tabs, large forward-only buttons, >10m gold warning, and new-order highlight.

import { AlertCircle, ArrowRight, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { OrderRecord, OrderStatus } from '../lib/types';
import { FoodImage } from './FoodImage';

type QueueTab = 'new' | 'preparing' | 'ready' | 'done';

interface StaffOrdersTabProps {
  orders: OrderRecord[];
  isLoading: boolean;
  errorMessage: string | null;
  highlightedIds: Set<number>;
  pulsingNewIds: Set<number>;
  busyOrderId: number | null;
  onRefresh: () => void;
  onAdvanceOrder: (orderId: number) => void;
  onCancelOrder: (orderId: number) => void;
}

function parseSqliteUtcMs(timestamp: string): number {
  const iso = timestamp.includes('T') ? timestamp : `${timestamp.replace(' ', 'T')}Z`;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? Date.now() : ms;
}

function formatTime(timestamp: string, locale: 'en' | 'hi'): string {
  const ms = parseSqliteUtcMs(timestamp);
  return new Date(ms).toLocaleTimeString(locale === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusColorClass(status: OrderStatus): string {
  switch (status) {
    case 'received':
      return 'text-[#6B7280]';
    case 'preparing':
      return 'text-[#9A6E1E]';
    case 'ready':
      return 'text-[#1F4D3A]';
    case 'collected':
      return 'text-[#1F4D3A]';
    case 'cancelled':
      return 'text-[#B3402F]';
  }
}

function getStatusLabelKey(status: OrderStatus) {
  switch (status) {
    case 'received':
      return 'statusReceived' as const;
    case 'preparing':
      return 'statusPreparing' as const;
    case 'ready':
      return 'statusReady' as const;
    case 'collected':
      return 'statusCollected' as const;
    case 'cancelled':
      return 'statusCancelled' as const;
  }
}

export function StaffOrdersTab({
  orders,
  isLoading,
  errorMessage,
  highlightedIds,
  pulsingNewIds,
  busyOrderId,
  onRefresh,
  onAdvanceOrder,
  onCancelOrder,
}: StaffOrdersTabProps) {
  const { language, t } = useLanguage();
  const [activeQueueTab, setActiveQueueTab] = useState<QueueTab>('new');
  const [confirmingCancelId, setConfirmingCancelId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Tick every 30s so elapsed waiting minutes update smoothly between API polls.
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const buckets = useMemo(() => {
    const newOrders: OrderRecord[] = [];
    const preparingOrders: OrderRecord[] = [];
    const readyOrders: OrderRecord[] = [];
    const doneOrders: OrderRecord[] = [];

    for (const order of orders) {
      if (order.status === 'received') {
        newOrders.push(order);
      } else if (order.status === 'preparing') {
        preparingOrders.push(order);
      } else if (order.status === 'ready') {
        readyOrders.push(order);
      } else {
        doneOrders.push(order);
      }
    }

    // Keep active tabs oldest-first; show newest completed/cancelled orders first in Done.
    doneOrders.reverse();

    return { newOrders, preparingOrders, readyOrders, doneOrders };
  }, [orders]);

  const queueTabs: Array<{ id: QueueTab; label: string; count: number }> = [
    { id: 'new', label: t('staffTabNew'), count: buckets.newOrders.length },
    { id: 'preparing', label: t('staffTabPreparing'), count: buckets.preparingOrders.length },
    { id: 'ready', label: t('staffTabReady'), count: buckets.readyOrders.length },
    { id: 'done', label: t('staffTabDone'), count: buckets.doneOrders.length },
  ];

  const visibleOrders =
    activeQueueTab === 'new'
      ? buckets.newOrders
      : activeQueueTab === 'preparing'
        ? buckets.preparingOrders
        : activeQueueTab === 'ready'
          ? buckets.readyOrders
          : buckets.doneOrders;

  const emptyMessage =
    activeQueueTab === 'new'
      ? t('staffEmptyNew')
      : activeQueueTab === 'preparing'
        ? t('staffEmptyPreparing')
        : activeQueueTab === 'ready'
          ? t('staffEmptyReady')
          : t('staffEmptyDone');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('staffTitle')}</h1>
          <p className="text-sm text-[#5C5B57] mt-1">{t('staffHelper')}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#5C5B57]">{t('autoRefreshNote')}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#DCE5DC]/40 text-xs font-semibold text-[#1F4D3A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{t('refreshOrdersButton')}</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs (high contrast, >= 48px height) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist">
        {queueTabs.map((tab) => {
          const active = tab.id === activeQueueTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setConfirmingCancelId(null);
                setActiveQueueTab(tab.id);
              }}
              className={`min-h-[48px] px-3 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#1F4D3A] border-[#1F4D3A] text-white'
                  : 'bg-white border-[#E2DBD0] text-[#2B2B2B] hover:bg-[#DCE5DC]/40'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`tabular-nums ${active ? 'text-[#DCE5DC]' : 'text-[#5C5B57]'}`}>
                ({tab.count})
              </span>
            </button>
          );
        })}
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

      {isLoading && orders.length === 0 ? (
        <div className="space-y-3">
          <div className="h-40 bg-white border border-[#E2DBD0] rounded-lg animate-pulse" />
          <div className="h-40 bg-white border border-[#E2DBD0] rounded-lg animate-pulse" />
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="bg-white border border-[#E2DBD0] rounded-lg p-6 text-sm text-[#5C5B57]">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const elapsedMin = Math.max(0, Math.floor((nowMs - parseSqliteUtcMs(order.created_at)) / 60000));
            const isActiveOrder =
              order.status === 'received' || order.status === 'preparing' || order.status === 'ready';
            const isWaitingLong = isActiveOrder && elapsedMin > 10;
            const isNewHighlight = order.status === 'received' && highlightedIds.has(order.id);
            const isPulsingNew = isNewHighlight && pulsingNewIds.has(order.id);
            const isBusy = busyOrderId === order.id;
            const isConfirmingCancel = confirmingCancelId === order.id;

            const forwardAction =
              order.status === 'received'
                ? {
                    label: t('staffStartPreparing'),
                    buttonClass: 'bg-[#C8963E] hover:bg-[#B88732] active:bg-[#A37424] text-[#2B2B2B]',
                  }
                : order.status === 'preparing'
                  ? {
                      label: t('staffMarkReady'),
                      buttonClass: 'bg-[#1F4D3A] hover:bg-[#173B2C] active:bg-[#102B20] text-white',
                    }
                  : order.status === 'ready'
                    ? {
                        label: t('staffMarkCollected'),
                        buttonClass: 'bg-[#1F4D3A] hover:bg-[#173B2C] active:bg-[#102B20] text-white',
                      }
                    : null;

            return (
              <article
                key={order.id}
                className={`rounded-lg border p-5 shadow-[0_1px_2px_rgba(43,43,43,0.05)] space-y-4 ${
                  isNewHighlight
                    ? 'mealo-order-slide bg-[#FDF8EE] border-[#C8963E]'
                    : 'bg-white border-[#E2DBD0]'
                }`}
              >
                {/* Header row: Order #, Type/Customer, Time, Status & Alerts */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-xl font-bold text-[#2B2B2B] tabular-nums">#{order.id}</span>
                      <span aria-hidden="true" className="text-[#5C5B57]">·</span>
                      <span className="font-medium text-[#5C5B57]">
                        {order.order_type === 'walk_in' ? t('orderTypeWalkIn') : t('orderTypeOnline')}
                        {order.customer_name ? ` (${order.customer_name})` : ''}
                      </span>
                      <span aria-hidden="true" className="text-[#5C5B57]">·</span>
                      <span className={`font-bold ${getStatusColorClass(order.status)}`}>
                        {t(getStatusLabelKey(order.status))}
                      </span>
                      {isNewHighlight && (
                        <span
                          className={`px-2 py-0.5 rounded-md bg-[#C8963E] text-[#2B2B2B] text-xs font-bold whitespace-nowrap ${
                            isPulsingNew ? 'mealo-new-pulse' : ''
                          }`}
                        >
                          {t('newOrderBadge')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C5B57] tabular-nums">
                      <span>
                        {t('orderPlacedAt')}: {formatTime(order.created_at, language)} (
                        {elapsedMin === 0 ? t('justNowLabel') : `${elapsedMin} ${t('minutesAgoSuffix')}`})
                      </span>
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="text-lg font-bold text-[#1F4D3A] tabular-nums">₹{order.total_amount}</p>
                    {isWaitingLong && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C8963E]/20 border border-[#C8963E] text-xs font-bold text-[#2B2B2B]">
                        <Clock className="w-3.5 h-3.5 text-[#9A6E1E]" aria-hidden="true" />
                        <span>{t('waitingLongWarning')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Items with 48px recognition thumbnails */}
                <ul className="border-t border-[#E2DBD0] pt-3 space-y-2.5">
                  {order.items.map((line) => {
                    const displayName = language === 'hi' ? line.name_hi : line.name_en;
                    return (
                      <li key={line.id} className="flex items-center justify-between gap-3 text-base">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 shrink-0">
                            <FoodImage src={line.image_path} alt={displayName} compact />
                          </div>
                          <span className="font-semibold text-[#2B2B2B] truncate">{displayName}</span>
                        </div>
                        <span className="font-bold text-[#1F4D3A] tabular-nums shrink-0">× {line.quantity}</span>
                      </li>
                    );
                  })}
                </ul>

                {/* Action Buttons: Instant colour feedback on tap, no delay transition */}
                {isActiveOrder && forwardAction && (
                  <div className="border-t border-[#E2DBD0] pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setConfirmingCancelId(null);
                        onAdvanceOrder(order.id);
                      }}
                      className={`flex-1 min-h-[52px] px-5 py-3 rounded-lg text-base font-bold inline-flex items-center justify-center gap-2 transition-none cursor-pointer disabled:opacity-60 ${forwardAction.buttonClass}`}
                    >
                      {order.status === 'ready' ? (
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="w-5 h-5" aria-hidden="true" />
                      )}
                      <span>{isBusy ? t('staffUpdating') : forwardAction.label}</span>
                    </button>

                    {isConfirmingCancel ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmingCancelId(null);
                            onCancelOrder(order.id);
                          }}
                          className="min-h-[48px] px-4 py-2 rounded-lg bg-[#B3402F] hover:bg-[#993324] active:bg-[#7A2519] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-none cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>{t('confirmCancelButton')}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmingCancelId(null)}
                          className="min-h-[48px] px-4 py-2 rounded-lg border border-[#E2DBD0] bg-white hover:bg-[#FAF6EE] active:bg-[#EFEAE0] text-[#2B2B2B] text-sm font-semibold transition-none cursor-pointer"
                        >
                          {t('keepOrderButton')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmingCancelId(order.id)}
                        className="min-h-[48px] px-4 py-2 rounded-lg border border-[#B3402F]/40 bg-white hover:bg-[#B3402F]/5 active:bg-[#B3402F]/15 text-[#B3402F] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-none cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>{t('cancelOrderButton')}</span>
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
