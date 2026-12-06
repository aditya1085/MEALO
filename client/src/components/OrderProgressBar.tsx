// AI-assisted draft - reviewed by team
// 4-step order progress indicator (Received -> Preparing -> Ready -> Collected) with 300ms smooth step fill and gentle gold glow.

import { Check, XCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { OrderStatus } from '../lib/types';

const STEPS: Array<{
  key: 'received' | 'preparing' | 'ready' | 'collected';
  labelKey: 'statusReceived' | 'statusPreparing' | 'statusReady' | 'statusCollected';
}> = [
  { key: 'received', labelKey: 'statusReceived' },
  { key: 'preparing', labelKey: 'statusPreparing' },
  { key: 'ready', labelKey: 'statusReady' },
  { key: 'collected', labelKey: 'statusCollected' },
];

const STEP_INDEX: Record<'received' | 'preparing' | 'ready' | 'collected', number> = {
  received: 0,
  preparing: 1,
  ready: 2,
  collected: 3,
};

function getActiveStepColors(status: 'received' | 'preparing' | 'ready' | 'collected'): string {
  switch (status) {
    case 'received':
      return 'bg-[#6B7280] border-[#6B7280] text-white';
    case 'preparing':
      return 'bg-[#C8963E] border-[#C8963E] text-[#2B2B2B]';
    case 'ready':
      return 'bg-[#1F4D3A] border-[#1F4D3A] text-white';
    case 'collected':
      return 'bg-[#DCE5DC] border-[#1F4D3A] text-[#1F4D3A]';
  }
}

function getActiveFillColor(status: 'received' | 'preparing' | 'ready' | 'collected'): string {
  switch (status) {
    case 'received':
      return 'bg-[#6B7280]';
    case 'preparing':
      return 'bg-[#C8963E]';
    case 'ready':
      return 'bg-[#1F4D3A]';
    case 'collected':
      return 'bg-[#1F4D3A]';
  }
}

export function OrderProgressBar({ status }: { status: OrderStatus }) {
  const { t } = useLanguage();

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 py-2 px-3 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm font-semibold text-[#B3402F]">
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t('statusCancelled')}</span>
      </div>
    );
  }

  const currentIndex = STEP_INDEX[status];

  return (
    <div className="w-full" aria-label={t(STEPS[currentIndex].labelKey)}>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {STEPS.map((step, index) => {
          const isCurrent = index === currentIndex;
          const isCompleted = index < currentIndex;

          let markerClasses = 'bg-[#FAF6EE] border-[#E2DBD0] text-[#5C5B57]';
          if (isCurrent) {
            markerClasses = `${getActiveStepColors(status)} mealo-gold-glow`;
          } else if (isCompleted) {
            markerClasses = 'bg-[#DCE5DC] border-[#1F4D3A]/40 text-[#1F4D3A]';
          }

          return (
            <div key={step.key} className="flex flex-col items-center text-center min-w-0">
              <div
                className={`w-full h-2 rounded-sm border bg-[#FAF6EE] overflow-hidden ${
                  isCurrent
                    ? 'border-[#C8963E]/60'
                    : isCompleted
                      ? 'border-[#1F4D3A]/35'
                      : 'border-[#E2DBD0]'
                }`}
              >
                <div
                  key={isCurrent ? `fill-${step.key}-${status}` : `bar-${step.key}`}
                  className={`h-full w-full origin-left transition-[transform,background-color] duration-300 ease-out mealo-step-fill ${
                    isCurrent
                      ? `${getActiveFillColor(status)} mealo-step-fill-enter scale-x-100`
                      : isCompleted
                        ? 'bg-[#1F4D3A]/45 scale-x-100'
                        : 'bg-transparent scale-x-0'
                  }`}
                />
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 min-w-0">
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-md border text-[11px] font-bold shrink-0 transition-shadow duration-300 ${markerClasses}`}
                >
                  {isCompleted ? <Check className="w-3 h-3" aria-hidden="true" /> : index + 1}
                </span>
                <span
                  className={`text-[11px] sm:text-xs truncate ${
                    isCurrent ? 'font-bold text-[#2B2B2B]' : isCompleted ? 'font-medium text-[#1F4D3A]' : 'text-[#5C5B57]'
                  }`}
                >
                  {t(step.labelKey)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
