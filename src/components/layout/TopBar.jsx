import { useMemo, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Moon,
  Sun,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useGym } from '../../context/GymContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../context/LanguageContext';
import {
  formatDateDDMMYYYY,
  getDaysRemaining,
  getMemberStatus,
  getTodayISO,
} from '../../utils/dateUtils';
import { Avatar } from '../ui/Avatar';

function getGreetingKey() {
  const hour = new Date().getHours();
  if (hour < 12) return 'topbar.goodMorning';
  if (hour < 17) return 'topbar.goodAfternoon';
  return 'topbar.goodEvening';
}

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'म' },
];

export function TopBar({ onOpenSearch }) {
  const navigate = useNavigate();
  const { activeTheme, toggleTheme } = useTheme();
  const { session, logout } = useAuth();
  const { members } = useGym();
  const { showToast } = useToast();
  const { lang, setLang, t } = useTranslation();

  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  const today = getTodayISO();
  const todayFormatted = formatDateDDMMYYYY(today);

  const expiringMembers = useMemo(() => {
    return members
      .filter((m) => getMemberStatus(m.expiryDate, today) === 'Expiring Soon')
      .map((m) => ({
        ...m,
        daysLeft: getDaysRemaining(m.expiryDate, today),
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [members, today]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <header className="no-print safe-area-top sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-solid)] px-4 sm:px-6 lg:px-8">
      {/* Greeting + Date */}
      <div className="min-w-0">
        <p className="theme-display truncate text-sm font-semibold text-[var(--text)] sm:text-base">
          {t(getGreetingKey())},{' '}
          <span className="text-[var(--accent)]">
            {session?.displayName || 'Aj'}
          </span>
        </p>
        <p className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
          {todayFormatted} · {session?.role || 'Admin'}
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Language Toggle */}
        <div className="hidden items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 sm:flex">
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                lang === item.code
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Global Search (Cmd/Ctrl+K) */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          title="Quick search (Ctrl+K)"
        >
          <Search className="h-4 w-4" strokeWidth={1.5} />
          <span className="hidden md:inline">{t('topbar.search')}</span>
          <kbd className="hidden rounded-md border border-[var(--border)] bg-[var(--surface-solid)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] sm:inline">
            ⌘K
          </kbd>
        </button>

        {/* Expiring Notifications Bell */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--row-hover)]"
            aria-label="Expiring membership notifications"
          >
            <Bell className="h-4.5 w-4.5" strokeWidth={1.5} />
            {expiringMembers.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-black tabular-nums">
                {expiringMembers.length}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="theme-card absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-[var(--text)]">
                  Expiring Within 7 Days
                </span>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                  {expiringMembers.length}
                </span>
              </div>

              {expiringMembers.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-[var(--text-muted)]">
                  All memberships are in good standing.
                </p>
              ) : (
                <div className="max-h-60 space-y-1.5 overflow-y-auto">
                  {expiringMembers.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        navigate('/members');
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--row-hover)]"
                    >
                      <div className="flex items-center gap-2">
                        <Avatar name={m.name} src={m.photoBase64} size="sm" tone="orange" />
                        <div>
                          <p className="text-xs font-semibold text-[var(--text)]">
                            {m.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            Expires {formatDateDDMMYYYY(m.expiryDate)}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                        {m.daysLeft}d
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--row-hover)]"
          aria-label="Toggle color theme"
          title={
            activeTheme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
          }
        >
          {activeTheme.isDark ? (
            <Sun className="h-4.5 w-4.5" strokeWidth={1.5} />
          ) : (
            <Moon className="h-4.5 w-4.5" strokeWidth={1.5} />
          )}
        </button>

        {/* Mobile/Quick Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-rose-500 lg:hidden"
          title="Logout"
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
