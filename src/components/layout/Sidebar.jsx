import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ClipboardCheck,
  IndianRupee,
  Dumbbell,
  RefreshCw,
  MessageSquarePlus,
  Tag,
  BarChart3,
  Wallet,
  ShieldCheck,
  Settings,
  KeyRound,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useGym } from '../../context/GymContext';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from '../../context/LanguageContext';
import { FitWithAjLogo } from '../ui/FitWithAjLogo';
import { Avatar } from '../ui/Avatar';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.dashboard', shortKey: 'shortNav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/members', labelKey: 'nav.members', shortKey: 'shortNav.members', icon: Users },
  { to: '/plans', labelKey: 'nav.plans', shortKey: 'shortNav.plans', icon: CreditCard },
  { to: '/attendance', labelKey: 'nav.attendance', shortKey: 'shortNav.attendance', icon: ClipboardCheck },
  { to: '/payments', labelKey: 'nav.payments', shortKey: 'shortNav.payments', icon: IndianRupee },
  { to: '/renewals', labelKey: 'nav.renewals', shortKey: 'shortNav.renewals', icon: RefreshCw },
  { to: '/enquiries', labelKey: 'nav.enquiries', shortKey: 'shortNav.enquiries', icon: MessageSquarePlus },
  { to: '/offers', labelKey: 'nav.offers', shortKey: 'shortNav.offers', icon: Tag },
  { to: '/reports', labelKey: 'nav.reports', shortKey: 'shortNav.reports', icon: BarChart3 },
  { to: '/expenses', labelKey: 'nav.expenses', shortKey: 'shortNav.expenses', icon: Wallet, adminOnly: true },
  { to: '/trainers-classes', labelKey: 'nav.trainersClasses', shortKey: 'shortNav.trainersClasses', icon: Dumbbell },
  { to: '/audit-log', labelKey: 'nav.auditLog', shortKey: 'shortNav.auditLog', icon: ShieldCheck, adminOnly: true },
  { to: '/settings', labelKey: 'nav.settings', shortKey: 'shortNav.settings', icon: Settings },
  { to: '/change-password', labelKey: 'nav.changePassword', shortKey: 'shortNav.settings', icon: KeyRound },
];

export function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  const { session, logout } = useAuth();
  const { resetDemoData } = useGym();
  const { showToast } = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !(item.adminOnly && session?.role === 'Receptionist')
  );

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  const handleReset = () => {
    resetDemoData();
    showToast('Demo data restored to initial state.', 'info');
  };

  return (
    <>
      {/* Desktop Expandable Icon Rail (72px -> 240px on hover) */}
      <motion.aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        animate={{ width: expanded ? 240 : 72 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="no-print sticky top-0 z-40 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200/80 bg-white/80 backdrop-blur-xl lg:flex dark:border-white/10 dark:bg-[#0E0E14]/90"
      >
        {/* Top Logo */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 px-4 dark:border-white/10">
          <FitWithAjLogo size={38} className="shrink-0" />
          <motion.span
            animate={{ opacity: expanded ? 1 : 0, x: expanded ? 0 : -8 }}
            transition={{ duration: 0.16 }}
            className="font-heading whitespace-nowrap text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
          >
            Fit
            <span className="font-light text-slate-500 dark:text-slate-300">
              With
            </span>
            <span className="text-lime-600 dark:text-[#C6FF3D]">Aj</span>
          </motion.span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          {visibleNavItems.map(({ to, labelKey, icon: Icon, end }) => {
            const label = t(labelKey);
            return (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={!expanded ? label : undefined}
              className={({ isActive }) =>
                `relative flex h-11 items-center gap-3.5 rounded-xl px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-slate-950 dark:text-[#C6FF3D]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl border border-lime-500/40 bg-lime-400/20 shadow-[0_0_20px_rgba(198,255,61,0.18)] dark:border-[#C6FF3D]/35 dark:bg-[#C6FF3D]/12"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-5 w-5 shrink-0"
                    strokeWidth={1.5}
                  />
                  <motion.span
                    animate={{ opacity: expanded ? 1 : 0 }}
                    transition={{ duration: 0.15 }}
                    className="relative z-10 whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                </>
              )}
            </NavLink>
          );
          })}
        </nav>

        {/* Bottom Demo Reset & User Profile Card */}
        <div className="space-y-2 border-t border-slate-200/80 p-3 dark:border-white/10">
          <button
            type="button"
            onClick={handleReset}
            title="Reset Demo Data"
            className="flex h-9 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <motion.span
              animate={{ opacity: expanded ? 1 : 0 }}
              transition={{ duration: 0.15 }}
              className="whitespace-nowrap"
            >
              Reset Demo Data
            </motion.span>
          </button>

          {session && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-100/70 p-2 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={session.displayName} size="sm" tone="lime" />
                <motion.div
                  animate={{ opacity: expanded ? 1 : 0 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0"
                >
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {session.displayName}
                  </p>
                  <p className="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {session.role}
                  </p>
                </motion.div>
              </div>
              {expanded && (
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          )}
        </div>
      </motion.aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="no-print safe-area-bottom fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around overflow-x-auto border-t border-slate-200/80 bg-white/90 px-1 pt-1.5 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#0E0E14]/95">
        {visibleNavItems.slice(0, 6).map(({ to, shortKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-lime-700 dark:text-[#C6FF3D]'
                  : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            <Icon className="h-5 w-5" strokeWidth={1.5} />
            <span>{t(shortKey)}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
