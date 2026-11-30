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
  const { theme, toggleTheme } = useTheme();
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
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8 dark:border-white/10 dark:bg-[#0A0A0F]/80">
      {/* Greeting + Date */}
      <div className="min-w-0">
        <p className="font-heading truncate text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
          {t(getGreetingKey())},{' '}
          <span className="text-lime-700 dark:text-[#C6FF3D]">
            {session?.displayName || 'Aj'}
          </span>
        </p>
        <p className="text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
          {todayFormatted} · {session?.role || 'Admin'}
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Language Toggle */}
        <div className="hidden items-center rounded-xl border border-slate-200/90 bg-slate-100/80 p-0.5 sm:flex dark:border-white/10 dark:bg-white/[0.05]">
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                lang === item.code
                  ? 'bg-[#C6FF3D] text-black'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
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
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-100/80 px-3 text-xs font-medium text-slate-500 transition-colors hover:border-lime-500/40 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:border-[#C6FF3D]/40 dark:hover:text-white"
          title="Quick search (Ctrl+K)"
        >
          <Search className="h-4 w-4" strokeWidth={1.5} />
          <span className="hidden md:inline">{t('topbar.search')}</span>
          <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
            ⌘K
          </kbd>
        </button>

        {/* Expiring Notifications Bell */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10"
            aria-label="Expiring membership notifications"
          >
            <Bell className="h-4.5 w-4.5" strokeWidth={1.5} />
            {expiringMembers.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6B2C] px-1 text-[10px] font-bold text-white tabular-nums">
                {expiringMembers.length}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#14141C]/95 dark:shadow-black/70">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Expiring Within 7 Days
                </span>
                <span className="rounded-full bg-[#FF6B2C]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF6B2C]">
                  {expiringMembers.length}
                </span>
              </div>

              {expiringMembers.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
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
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center gap-2">
                        <Avatar name={m.name} size="sm" tone="orange" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {m.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Expires {formatDateDDMMYYYY(m.expiryDate)}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-[#FF6B2C]">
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
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white/80 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10"
          aria-label="Toggle color theme"
          title={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
        >
          {theme === 'dark' ? (
            <Sun className="h-4.5 w-4.5 text-[#C6FF3D]" strokeWidth={1.5} />
          ) : (
            <Moon className="h-4.5 w-4.5" strokeWidth={1.5} />
          )}
        </button>

        {/* Mobile/Quick Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/80 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-400/50 hover:text-rose-600 lg:hidden dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-rose-400"
          title="Logout"
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
