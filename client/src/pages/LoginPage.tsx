// AI-assisted draft - reviewed by team
// Login screen with language switch, hashed-credential sign-in, and prototype demo accounts.

import { AlertCircle, LogIn, UserCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { ApiError, AuthUser } from '../lib/api';

interface DemoAccount {
  roleKey: 'roleStudent' | 'roleStaff' | 'roleAdmin';
  name: string;
  email: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { roleKey: 'roleStudent', name: 'Aarav Sharma', email: 'aarav@mealo.edu', password: 'student123' },
  { roleKey: 'roleStudent', name: 'Priya Verma', email: 'priya@mealo.edu', password: 'student123' },
  { roleKey: 'roleStaff', name: 'Ramesh Kumar', email: 'staff@mealo.edu', password: 'staff123' },
  { roleKey: 'roleAdmin', name: 'Meera Deshmukh', email: 'admin@mealo.edu', password: 'admin123' },
];

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { login } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage(t('errorMissingCredentials'));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage(t('errorInvalidEmail'));
      return;
    }

    setIsSubmitting(true);
    try {
      const signedInUser = await login(trimmedEmail, password);
      onLoginSuccess(signedInUser);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'invalid_credentials') {
        setErrorMessage(t('errorInvalidCredentials'));
      } else if (apiErr.code === 'invalid_email') {
        setErrorMessage(t('errorInvalidEmail'));
      } else if (apiErr.code === 'missing_credentials') {
        setErrorMessage(t('errorMissingCredentials'));
      } else if (apiErr.status === undefined) {
        setErrorMessage(t('errorNetwork'));
      } else {
        setErrorMessage(t('errorGeneric'));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function fillDemoAccount(account: DemoAccount) {
    setEmail(account.email);
    setPassword(account.password);
    setErrorMessage(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#2B2B2B]">
      {/* Top Bar with brand wordmark and language switch */}
      <header className="h-14 bg-white border-b border-[#E2DBD0] px-4 sm:px-6 flex items-center justify-between gap-4">
        <span className="text-lg font-bold tracking-tight text-[#1F4D3A] whitespace-nowrap shrink-0">
          {t('appName')}
        </span>
        <LanguageSwitch />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Primary Sign-In Card */}
          <section className="bg-white border border-[#E2DBD0] rounded-lg p-6 sm:p-8 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
            <p className="text-xs font-semibold text-[#1F4D3A] mb-1">{t('tagline')}</p>
            <h1 className="text-2xl font-bold text-[#2B2B2B] mb-1.5">{t('loginTitle')}</h1>
            <p className="text-sm text-[#5C5B57] mb-6">{t('loginHelper')}</p>

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 p-3 rounded-lg border border-[#B3402F]/30 bg-[#B3402F]/5 text-sm text-[#B3402F]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#2B2B2B] mb-1.5">
                  {t('emailLabel')}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('emailPlaceholder')}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg text-[#2B2B2B] placeholder:text-[#5C5B57]/60 focus:outline-none focus:border-[#1F4D3A] focus:ring-1 focus:ring-[#1F4D3A]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-[#2B2B2B] mb-1.5">
                  {t('passwordLabel')}
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#E2DBD0] rounded-lg text-[#2B2B2B] placeholder:text-[#5C5B57]/60 focus:outline-none focus:border-[#1F4D3A] focus:ring-1 focus:ring-[#1F4D3A]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#C8963E] hover:bg-[#B88732] disabled:opacity-60 text-[#2B2B2B] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? t('signingIn') : t('signInButton')}</span>
              </button>
            </form>
          </section>

          {/* Prototype Demo Credentials Card */}
          <aside className="bg-white border border-[#E2DBD0] rounded-lg p-6 shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
            <h2 className="text-base font-bold text-[#1F4D3A] mb-1">{t('demoHeading')}</h2>
            <p className="text-xs text-[#5C5B57] mb-4">{t('demoNote')}</p>

            <ul className="divide-y divide-[#E2DBD0]">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.email} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#2B2B2B] truncate">
                      {t(account.roleKey)}
                      <span className="text-[#5C5B57] font-normal"> · {account.name}</span>
                    </div>
                    <div className="text-xs text-[#5C5B57] tabular-nums truncate">
                      {account.email} / {account.password}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount(account)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E2DBD0] bg-[#FAF6EE] hover:bg-[#DCE5DC] text-xs font-semibold text-[#1F4D3A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('demoUseAccount')}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
}
