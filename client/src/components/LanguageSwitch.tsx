// AI-assisted draft - reviewed by team
// Segmented English | हिन्दी switch visible on every screen and on the login page.

import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export function LanguageSwitch() {
  const { language, t } = useLanguage();
  const { changeLanguage } = useAuth();

  return (
    <div
      role="group"
      aria-label={t('languageEnglish')}
      className="inline-flex items-center rounded-lg border border-[#E2DBD0] bg-[#FAF6EE] p-0.5 shrink-0"
    >
      <span className="pl-2 pr-1 text-[#5C5B57] hidden sm:inline-flex items-center" aria-hidden="true">
        <Languages className="w-4 h-4" />
      </span>
      <button
        type="button"
        onClick={() => void changeLanguage('en')}
        aria-pressed={language === 'en'}
        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'en'
            ? 'bg-[#1F4D3A] text-white'
            : 'text-[#2B2B2B] hover:bg-[#DCE5DC]/60'
        }`}
      >
        {t('languageEnglish')}
      </button>
      <button
        type="button"
        onClick={() => void changeLanguage('hi')}
        aria-pressed={language === 'hi'}
        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'hi'
            ? 'bg-[#1F4D3A] text-white'
            : 'text-[#2B2B2B] hover:bg-[#DCE5DC]/60'
        }`}
      >
        {t('languageHindi')}
      </button>
    </div>
  );
}
