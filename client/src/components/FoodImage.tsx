// AI-assisted draft - reviewed by team
// Reusable 4:3 food image component with viewport-near lazy loading, cream skeleton, and missing/sold-out states.

import { UtensilsCrossed } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface FoodImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  dimmed?: boolean;
  overlayLabel?: string;
  compact?: boolean;
  frameless?: boolean;
}

export function FoodImage({
  src,
  alt,
  className = '',
  dimmed = false,
  overlayLabel,
  compact = false,
  frameless = false,
}: FoodImageProps) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState<boolean>(
    () => typeof IntersectionObserver === 'undefined'
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const safeSrc = src && src.startsWith('/images/') ? src : null;

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [safeSrc]);

  useEffect(() => {
    if (isNearViewport || !safeSrc) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isNearViewport, safeSrc]);

  const showPlaceholder = !safeSrc || hasError;
  const frameClasses = frameless
    ? 'border-b border-[#E2DBD0]'
    : 'rounded-lg border border-[#E2DBD0]';

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[4/3] w-full overflow-hidden bg-[#FAF6EE] ${frameClasses} ${className}`}
    >
      {showPlaceholder ? (
        <div
          className={`w-full h-full flex flex-col items-center justify-center gap-1 bg-[#DCE5DC]/45 text-[#1F4D3A] px-2 text-center ${
            dimmed ? 'opacity-45 grayscale' : ''
          }`}
        >
          <UtensilsCrossed
            className={compact ? 'w-4 h-4 opacity-75' : 'w-5 h-5 opacity-75'}
            aria-hidden="true"
          />
          {!compact && (
            <span className="text-[11px] font-medium text-[#5C5B57] truncate max-w-full">
              {t('imagePlaceholderLabel')}
            </span>
          )}
        </div>
      ) : (
        <>
          {(!isNearViewport || !isLoaded) && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#F2E9D8] animate-pulse"
            />
          )}
          {isNearViewport && (
            <img
              src={safeSrc}
              alt={alt}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              onError={() => {
                setHasError(true);
                setIsLoaded(true);
              }}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                isLoaded ? (dimmed ? 'opacity-45 grayscale' : 'opacity-100') : 'opacity-0'
              }`}
            />
          )}
        </>
      )}

      {overlayLabel && (
        <div className="absolute inset-0 bg-[#2B2B2B]/35 flex items-center justify-center p-2">
          <span className="px-2.5 py-1 rounded-md bg-[#2B2B2B]/90 text-white text-xs font-semibold tracking-tight whitespace-nowrap">
            {overlayLabel}
          </span>
        </div>
      )}
    </div>
  );
}
