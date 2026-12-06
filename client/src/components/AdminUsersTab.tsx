// AI-assisted draft - reviewed by team
// Admin users page: lists all canteen accounts and updates user roles cleanly.

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { AuthUser, UserRole } from '../lib/api';

interface AdminUsersTabProps {
  users: AuthUser[];
  isLoading: boolean;
  errorMessage: string | null;
  onChangeUserRole: (userId: number, role: UserRole) => Promise<boolean>;
}

export function AdminUsersTab({
  users,
  isLoading,
  errorMessage,
  onChangeUserRole,
}: AdminUsersTabProps) {
  const { user: currentUser } = useAuth();
  const { t } = useLanguage();
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  async function handleRoleChange(userId: number, nextRole: UserRole) {
    setUpdatingId(userId);
    try {
      const ok = await onChangeUserRole(userId, nextRole);
      if (ok) {
        setSavedNotice(true);
        window.setTimeout(() => setSavedNotice(false), 3000);
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1F4D3A]">{t('adminUsersTitle')}</h1>
        <p className="text-sm text-[#5C5B57] mt-1">{t('adminUsersHelper')}</p>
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

      {savedNotice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-[#1F4D3A]/30 bg-[#DCE5DC] text-sm font-semibold text-[#1F4D3A]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('adminRoleUpdated')}</span>
        </div>
      )}

      <div className="bg-white border border-[#E2DBD0] rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(43,43,43,0.05)]">
        {isLoading && users.length === 0 ? (
          <div className="p-6 text-sm text-[#5C5B57]">{t('loading')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2DBD0] bg-[#FAF6EE] text-xs font-bold text-[#5C5B57]">
                  <th className="py-3 px-4">{t('userColName')}</th>
                  <th className="py-3 px-4">{t('userColEmail')}</th>
                  <th className="py-3 px-4">{t('userColLanguage')}</th>
                  <th className="py-3 px-4">{t('userColRole')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DBD0]">
                {users.map((entry) => {
                  const isSelf = currentUser?.id === entry.id;
                  return (
                    <tr key={entry.id} className="hover:bg-[#FAF6EE]/50">
                      <td className="py-3 px-4 font-semibold text-[#2B2B2B]">
                        {entry.name}
                        {isSelf && (
                          <span className="ml-2 text-xs font-normal text-[#5C5B57]">
                            ({t('adminSelfRoleNote')})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#5C5B57] tabular-nums">{entry.email}</td>
                      <td className="py-3 px-4 text-[#5C5B57]">
                        {entry.preferred_language === 'hi' ? t('languageHindi') : t('languageEnglish')}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`${entry.name} ${t('userColRole')}`}
                          value={entry.role}
                          disabled={isSelf || updatingId === entry.id}
                          onChange={(e) => void handleRoleChange(entry.id, e.target.value as UserRole)}
                          className="min-h-[38px] px-3 py-1 text-sm font-semibold bg-white border border-[#E2DBD0] rounded-md text-[#2B2B2B] disabled:opacity-60 focus:outline-none focus:border-[#1F4D3A]"
                        >
                          <option value="student">{t('roleStudent')}</option>
                          <option value="staff">{t('roleStaff')}</option>
                          <option value="admin">{t('roleAdmin')}</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
