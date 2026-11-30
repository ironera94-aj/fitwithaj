import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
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
  KeyRound,
  Settings,
  Palette,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useGym } from '../../context/GymContext';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';
import { getMemberStatus } from '../../utils/dateUtils';
import { formatINR } from '../../utils/formatters';

const PAGES = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Members Directory', to: '/members', icon: Users },
  { label: 'Membership Plans', to: '/plans', icon: CreditCard },
  { label: 'Attendance & Check-In', to: '/attendance', icon: ClipboardCheck },
  { label: 'Payments & Billing', to: '/payments', icon: IndianRupee },
  { label: 'Renewal Center', to: '/renewals', icon: RefreshCw },
  { label: 'Enquiries & Leads', to: '/enquiries', icon: MessageSquarePlus },
  { label: 'Offers & Coupons', to: '/offers', icon: Tag },
  { label: 'Reports & Analytics', to: '/reports', icon: BarChart3 },
  { label: 'Expenses Tracker', to: '/expenses', icon: Wallet, adminOnly: true },
  { label: 'Trainers & Classes', to: '/trainers-classes', icon: Dumbbell },
  { label: 'Audit Log', to: '/audit-log', icon: ShieldCheck, adminOnly: true },
  { label: 'Settings & Backup', to: '/settings', icon: Settings },
  { label: 'Appearance Settings', to: '/settings/appearance', icon: Palette },
  { label: 'Branding & Logo', to: '/settings/branding', icon: Sparkles },
  { label: 'Change Password', to: '/change-password', icon: KeyRound },
];

export function CommandPalette({ isOpen, onClose }) {
  const { session } = useAuth();
  const { members, plans, trainers, classes } = useGym();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPages = PAGES.filter(
      (p) =>
        !(p.adminOnly && session?.role === 'Receptionist') &&
        p.label.toLowerCase().includes(q)
    );
    const matchedMembers = q
      ? members
          .filter(
            (m) =>
              m.name.toLowerCase().includes(q) ||
              (m.memberCode || '').toLowerCase().includes(q) ||
              m.phone.includes(q)
          )
          .slice(0, 5)
      : members.slice(0, 3);

    const matchedPlans = q
      ? plans.filter((p) => p.name.toLowerCase().includes(q))
      : [];

    const matchedClasses = q
      ? classes.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q)
        )
      : [];

    const matchedTrainers = q
      ? trainers.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.specialization.toLowerCase().includes(q)
        )
      : [];

    return {
      matchedPages,
      matchedMembers,
      matchedPlans,
      matchedClasses,
      matchedTrainers,
    };
  }, [query, members, plans, classes, trainers, session?.role]);

  const go = (to) => {
    onClose();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-20 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#12121A]/95 dark:shadow-black/80"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-white/10">
              <Search className="h-4.5 w-4.5 text-slate-400" strokeWidth={1.5} />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search members, plans, classes, or jump to a page..."
                className="flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
              />
              <kbd className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-96 space-y-4 overflow-y-auto p-4">
              {results.matchedPages.length > 0 && (
                <div>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Quick Navigation
                  </p>
                  <div className="space-y-1">
                    {results.matchedPages.map((p) => {
                      const Icon = p.icon;
                      return (
                        <button
                          key={p.to}
                          type="button"
                          onClick={() => go(p.to)}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon
                              className="h-4 w-4 text-lime-600 dark:text-[#C6FF3D]"
                              strokeWidth={1.5}
                            />
                            {p.label}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.matchedMembers.length > 0 && (
                <div>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Members
                  </p>
                  <div className="space-y-1">
                    {results.matchedMembers.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => go(`/members/${m.id}`)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.07]"
                      >
                        <div className="flex items-center gap-2.5">
                          <Avatar name={m.name} src={m.photoBase64} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {m.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {m.memberCode} · {m.phone}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={getMemberStatus(m.expiryDate)} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.matchedPlans.length > 0 && (
                <div>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Membership Plans
                  </p>
                  <div className="space-y-1">
                    {results.matchedPlans.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => go('/plans')}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      >
                        <span className="font-medium">{p.name}</span>
                        <span className="font-semibold text-lime-700 tabular-nums dark:text-[#C6FF3D]">
                          {formatINR(p.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(results.matchedClasses.length > 0 ||
                results.matchedTrainers.length > 0) && (
                <div>
                  <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Trainers & Classes
                  </p>
                  <div className="space-y-1">
                    {results.matchedTrainers.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => go('/trainers-classes')}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      >
                        <span className="font-medium">{t.name}</span>
                        <span className="text-xs text-slate-400">
                          {t.specialization}
                        </span>
                      </button>
                    ))}
                    {results.matchedClasses.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => go('/trainers-classes')}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      >
                        <span className="font-medium">{c.title}</span>
                        <span className="text-xs text-slate-400">
                          {c.dayOfWeek} · {c.time}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
