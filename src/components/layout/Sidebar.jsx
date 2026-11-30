import { useCallback, useEffect, useRef, useState } from 'react';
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

export function Sidebar({ isOpen = true, autoHide = false }) {
  const [hovered, setHovered] = useState(false);
  const expanded = autoHide ? hovered : isOpen;
  const targetWidth = autoHide ? (hovered ? 240 : 72) : isOpen ? 240 : 0;
  const isVisible = autoHide || isOpen;
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollEdges, setScrollEdges] = useState({ top: false, bottom: false });
  const navRef = useRef(null);
  const scrollTimerRef = useRef(null);

  const { session, logout } = useAuth();
  const { resetDemoData } = useGym();
  const { showToast } = useToast();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !(item.adminOnly && session?.role === 'Receptionist')
  );

  const updateScrollEdges = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const top = el.scrollTop > 4;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 4;
    setScrollEdges((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    );
  }, []);

  useEffect(() => {
    updateScrollEdges();
    window.addEventListener('resize', updateScrollEdges);
    return () => {
      window.removeEventListener('resize', updateScrollEdges);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, [updateScrollEdges, visibleNavItems.length]);

  const handleNavScroll = () => {
    updateScrollEdges();
    setIsScrolling(true);
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => setIsScrolling(false), 700);
  };

  const navMaskImage =
    scrollEdges.top && scrollEdges.bottom
      ? 'linear-gradient(to bottom, transparent, black 20px, black calc(100% - 20px), transparent)'
      : scrollEdges.top
      ? 'linear-gradient(to bottom, transparent, black 20px, black 100%)'
      : scrollEdges.bottom
      ? 'linear-gradient(to bottom, black 0%, black calc(100% - 20px), transparent)'
      : undefined;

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
      {/* Desktop Sidebar working below TopBar (supports Auto-hide hover rail & Manual Show/Hide) */}
      <motion.aside
        onMouseEnter={() => autoHide && setHovered(true)}
        onMouseLeave={() => autoHide && setHovered(false)}
        animate={{ width: targetWidth }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={!isVisible}
        className={`sidebar-root no-print sticky top-16 z-30 box-border hidden h-[calc(100vh-4rem)] shrink-0 flex-col overflow-x-hidden overflow-y-hidden bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] lg:flex ${
          isVisible
            ? 'border-r border-[var(--border)]'
            : 'pointer-events-none border-r-0'
        }`}
      >

        {/* Navigation Links */}
        <nav
          ref={navRef}
          onScroll={handleNavScroll}
          style={
            navMaskImage
              ? { maskImage: navMaskImage, WebkitMaskImage: navMaskImage }
              : undefined
          }
          className={`sidebar-scroll min-h-0 flex-1 space-y-1.5 overflow-x-hidden overflow-y-auto px-3 py-5 ${
            isScrolling ? 'is-scrolling' : ''
          }`}
        >
          {visibleNavItems.map(({ to, labelKey, icon: Icon, end }) => {
            const label = t(labelKey);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={!expanded ? label : undefined}
                className={({ isActive }) =>
                  `relative flex h-11 min-w-0 items-center gap-3.5 overflow-hidden rounded-xl px-3 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--sidebar-text)] font-semibold'
                      : 'text-[var(--sidebar-muted)] hover:bg-white/[0.06] hover:text-[var(--sidebar-text)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.10]"
                      >
                        <span
                          className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full"
                          style={{ background: 'var(--accent)' }}
                        />
                      </motion.span>
                    )}
                    <Icon
                      className={`relative z-10 h-5 w-5 shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : ''
                      }`}
                      strokeWidth={1.5}
                    />
                    <motion.span
                      animate={{ opacity: expanded ? 1 : 0 }}
                      transition={{ duration: 0.15 }}
                      className="relative z-10 min-w-0 truncate"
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
        <div className="shrink-0 space-y-2 overflow-hidden border-t border-[var(--border)] p-3">
          <button
            type="button"
            onClick={handleReset}
            title="Reset Demo Data"
            className="flex h-9 w-full min-w-0 items-center gap-3 overflow-hidden rounded-xl px-3 text-xs font-medium text-[var(--sidebar-muted)] transition-colors hover:bg-[var(--row-hover)] hover:text-[var(--sidebar-text)]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <motion.span
              animate={{ opacity: expanded ? 1 : 0 }}
              transition={{ duration: 0.15 }}
              className="min-w-0 truncate"
            >
              Reset Demo Data
            </motion.span>
          </button>

          {session && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--row-hover)] p-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={session.displayName} size="sm" tone="lime" />
                <motion.div
                  animate={{ opacity: expanded ? 1 : 0 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0"
                >
                  <p className="truncate text-xs font-semibold text-[var(--sidebar-text)]">
                    {session.displayName}
                  </p>
                  <p className="truncate text-[10px] font-medium text-[var(--sidebar-muted)]">
                    {session.role}
                  </p>
                </motion.div>
              </div>
              {expanded && (
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Logout"
                  className="rounded-lg p-1.5 text-[var(--sidebar-muted)] transition-colors hover:bg-rose-500/15 hover:text-rose-400"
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
      <nav className="no-print safe-area-bottom fixed right-0 bottom-0 left-0 z-40 grid grid-cols-6 items-center border-t border-[var(--border)] bg-[var(--sidebar-bg)] px-1 pt-1.5 lg:hidden">
        {visibleNavItems.slice(0, 6).map(({ to, shortKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--sidebar-muted)]'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
            <span className="max-w-full truncate">{t(shortKey)}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
