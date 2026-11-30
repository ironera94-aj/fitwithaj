import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../context/LanguageContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingField';

export function ChangePasswordPage() {
  const { session, changePassword } = useAuth();
  const { showToast } = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All password fields are required.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    const res = changePassword({ currentPassword, newPassword });
    if (!res.ok) {
      setError(res.error);
      showToast(res.error, 'error');
      return;
    }
    showToast('Password updated successfully!');
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <PageHeader
        title={t('auth.changePasswordTitle')}
        subtitle={`Account: ${session?.username} (${session?.role})`}
      />

      {session?.mustChangePassword && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 p-4 text-sm text-orange-800 dark:text-orange-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6B2C]" strokeWidth={1.5} />
          <p>{t('auth.firstLoginNotice')}</p>
        </div>
      )}

      <Card className="p-6" gradientBorder animate>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingInput
            label={t('auth.currentPassword')}
            type={showPasswords ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <FloatingInput
            label={t('auth.newPassword')}
            type={showPasswords ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <FloatingInput
            label={t('auth.confirmPassword')}
            type={showPasswords ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPasswords((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
          >
            {showPasswords ? (
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            {showPasswords ? 'Hide passwords' : 'Show passwords'}
          </button>

          {error && (
            <p className="text-xs font-medium text-rose-500">{error}</p>
          )}

          <div className="flex justify-end pt-2">
            <Button type="submit">
              <KeyRound className="h-4 w-4" strokeWidth={1.5} />
              {t('auth.updatePassword')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
