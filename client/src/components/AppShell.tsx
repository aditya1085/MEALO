// AI-assisted draft - reviewed by team
// Shared application chrome: top bar with brand, language switch, logout, plus mobile bottom nav for Student & Staff.

import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  bumpKey?: number;
}

interface AppShellProps {
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onLogout: () => void;
  variant: 'mobile-first' | 'desktop-sidebar';
  children: ReactNode;
}

export function AppShell({
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  variant,
  children,
}: AppShellProps) {
  const { user } = useAuth();
  const { t } = useLanguage();

  const isStaff = user?.role === 'staff';
  const showBottomNav = variant === 'mobile-first' && navItems.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#2B2B2B]">
      {/* Top Bar: Brand wordmark, desktop nav (if mobile-first), language switch & logout */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2DBD0] px-4 sm:px-6 flex items-center justify-between gap-4">
        <span className="text-lg font-bold tracking-tight text-[#1F4D3A] whitespace-nowrap shrink-0">
          {t('appName')}
        </span>

        {variant === 'mobile-first' && navItems.length > 0 && (
          <nav className="hidden md:flex items-center gap-6" aria-label={t('appName')}>
            {navItems.map((item) => {
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-2 py-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1F4D3A] text-[#1F4D3A]'
                      : 'border-transparent text-[#5C5B57] hover:text-[#2B2B2B]'
                  }`}
                >
                  <span
                    key={item.bumpKey ?? 0}
                    className={`inline-flex items-center gap-2 ${item.bumpKey ? 'mealo-cart-bump' : ''}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <LanguageSwitch />
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] text-xs font-semibold rounded-lg border border-[#E2DBD0] bg-white text-[#B3402F] hover:bg-[#FAF6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {variant === 'desktop-sidebar' ? (
        <div className="flex-1 flex flex-col lg:flex-row max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 gap-6">
          <aside className="lg:w-60 shrink-0">
            <nav className="bg-white border border-[#E2DBD0] rounded-lg p-2 flex lg:flex-col gap-1 overflow-x-auto">
              {navItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1F4D3A] text-white'
                        : 'text-[#2B2B2B] hover:bg-[#DCE5DC]/50'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            {user && (
              <div className="mt-4 px-3 py-2 text-xs text-[#5C5B57]">
                <span>{t('signedInAs')} </span>
                <span className="font-semibold text-[#2B2B2B]">{user.name}</span>
              </div>
            )}
          </aside>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      ) : (
        <main className={`flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 ${showBottomNav ? 'pb-24 md:pb-8' : ''}`}>
          {children}
        </main>
      )}

      {/* Mobile Bottom Navigation for Student and Staff (height kept compact within mobile budget) */}
      {showBottomNav && (
        <nav
          aria-label={t('appName')}
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2DBD0] px-2 py-1.5"
        >
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
          >
            {navItems.map((item) => {
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    isStaff ? 'min-h-[50px] text-[11px] leading-tight px-1 py-1' : 'min-h-[44px] text-xs leading-tight px-1.5 py-1'
                  } ${
                    active
                      ? 'bg-[#1F4D3A] text-white'
                      : 'text-[#2B2B2B] hover:bg-[#DCE5DC]/50'
                  }`}
                >
                  <span
                    key={item.bumpKey ?? 0}
                    className={`flex flex-col items-center justify-center gap-0.5 max-w-full ${
                      item.bumpKey ? 'mealo-cart-bump' : ''
                    }`}
                  >
                    {item.icon}
                    <span className="max-w-full text-center break-words">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
