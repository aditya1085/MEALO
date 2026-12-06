// AI-assisted draft - reviewed by team
// Shown when a signed-in user tries to open a route reserved for another role.

import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface ForbiddenViewProps {
  onGoHome: () => void;
  onLogout: () => void;
}

export function ForbiddenView({ onGoHome, onLogout }: ForbiddenViewProps) {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <AppShell
      navItems={[]}
      activeTab=""
      onTabChange={() => {}}
      onLogout={onLogout}
      variant={user?.role === 'admin' ? 'desktop-sidebar' : 'mobile-first'}
    >
      <div className="max-w-lg mx-auto mt-8 bg-white border border-[#E2DBD0] rounded-lg p-6 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
        <div className="flex items-start gap-3 mb-4">
          <ShieldAlert className="w-6 h-6 text-[#B3402F] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-bold text-[#2B2B2B]">{t('forbiddenTitle')}</h1>
            <p className="text-sm text-[#5C5B57] mt-1">{t('forbiddenHelper')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[#C8963E] hover:bg-[#B88732] text-[#2B2B2B] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('backToMyHome')}</span>
        </button>
      </div>
    </AppShell>
  );
}
