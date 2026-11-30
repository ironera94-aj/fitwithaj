import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  ClipboardCheck,
  IndianRupee,
  MessageCircle,
  X,
  ArrowRight,
  Clock,
  Flame,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useGym } from '../context/GymContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../context/LanguageContext';
import {
  formatDateDDMMYYYY,
  getDaysRemaining,
  getLastNDaysISO,
  getMemberStatus,
  getShortDayLabel,
  getTodayISO,
  isSameMonthISO,
} from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

const DONUT_COLORS = ['#C6FF3D', '#FF6B2C', '#10B981', '#38BDF8', '#A855F7'];
const HEATMAP_SLOTS = ['6 AM', '7 AM', '8 AM', '9 AM', '5 PM', '6 PM', '7 PM', '8 PM'];
const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function CustomChartTooltip({ active, payload, label, valueFormatter }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="theme-card rounded-xl px-3 py-2 text-xs text-[var(--text)] shadow-xl">
      <p className="font-medium text-[var(--text-muted)]">
        {item?.payload?.fullDate || label}
      </p>
      <p className="mt-0.5 font-semibold text-[var(--accent)] tabular-nums">
        {valueFormatter ? valueFormatter(item.value) : item.value}
      </p>
    </div>
  );
}

export function DashboardPage() {
  const { session } = useAuth();
  const { activeTheme } = useTheme();
  const { members, plans, attendance, payments, classes, expenses, enquiries, isLoading } = useGym();
  const { t } = useTranslation();
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const today = getTodayISO();
  const isReceptionist = session?.role === 'Receptionist';

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [plans]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const stats = useMemo(() => {
    const allMembersList = [];
    const activeMembersList = [];
    const expiringSoonList = [];

    members.forEach((m) => {
      const status = getMemberStatus(m.expiryDate, today);
      const enriched = {
        ...m,
        status,
        daysLeft: getDaysRemaining(m.expiryDate, today),
        planName: planMap[m.planId]?.name || 'Membership',
      };
      allMembersList.push(enriched);

      if (status === 'Active') {
        activeMembersList.push(enriched);
      } else if (status === 'Expiring Soon') {
        activeMembersList.push(enriched);
        expiringSoonList.push(enriched);
      }
    });

    expiringSoonList.sort((a, b) => a.daysLeft - b.daysLeft);

    const todaysCheckInRecords = attendance.filter((a) => a.date === today);
    const monthPaymentRecords = payments
      .filter((p) => isSameMonthISO(p.date, today))
      .sort((a, b) => b.date.localeCompare(a.date));
    const monthRevenue = monthPaymentRecords.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );
    const monthExpenses = expenses
      .filter((e) => isSameMonthISO(e.date, today))
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const netProfit = monthRevenue - monthExpenses;

    return {
      totalMembers: members.length,
      allMembersList,
      activeMemberships: activeMembersList.length,
      activeMembersList,
      expiringSoonList,
      todaysCheckIns: todaysCheckInRecords.length,
      todaysCheckInRecords,
      monthRevenue,
      monthPaymentRecords,
      monthExpenses,
      netProfit,
    };
  }, [members, attendance, payments, expenses, planMap, today]);

  const revVsExpData = useMemo(() => {
    const [year, month] = today.split('-').map(Number);
    const months = [];
    for (let i = 3; i >= 0; i--) {
      const d = new Date(Date.UTC(year, month - 1 - i, 1));
      const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' });
      const rev = payments
        .filter((p) => (p.date || '').startsWith(ym))
        .reduce((s, p) => s + Number(p.amount), 0);
      const exp = expenses
        .filter((e) => (e.date || '').startsWith(ym))
        .reduce((s, e) => s + Number(e.amount), 0);
      months.push({ month: label, Revenue: rev, Expenses: exp });
    }
    return months;
  }, [payments, expenses, today]);

  const checkInChartData = useMemo(() => {
    const last7Days = getLastNDaysISO(7, today);
    return last7Days.map((iso) => ({
      date: iso,
      day: getShortDayLabel(iso),
      fullDate: formatDateDDMMYYYY(iso),
      checkIns: attendance.filter((a) => a.date === iso).length,
    }));
  }, [attendance, today]);

  const revenueChartData = useMemo(() => {
    const last7Days = getLastNDaysISO(7, today);
    return last7Days.map((iso) => {
      const total = payments
        .filter((p) => p.date === iso)
        .reduce((sum, p) => sum + Number(p.amount), 0);
      return {
        date: iso,
        day: getShortDayLabel(iso),
        fullDate: formatDateDDMMYYYY(iso),
        revenue: total,
      };
    });
  }, [payments, today]);

  const planDistributionData = useMemo(() => {
    return plans
      .map((p, idx) => ({
        name: p.name,
        value: members.filter((m) => m.planId === p.id).length,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }))
      .filter((d) => d.value > 0);
  }, [plans, members]);

  const peakHoursGrid = useMemo(() => {
    const counts = {};
    let maxCount = 1;
    attendance.forEach((rec) => {
      const dayLabel = getShortDayLabel(rec.date);
      const timeMatch = (rec.checkInTime || '').match(/^(\d{1,2}):\d{2}\s*(AM|PM)/i);
      if (!timeMatch) return;
      const hr = parseInt(timeMatch[1], 10);
      const ampm = timeMatch[2].toUpperCase();
      const slot = `${hr} ${ampm}`;
      const key = `${dayLabel}-${slot}`;
      counts[key] = (counts[key] || 0) + 1;
      if (counts[key] > maxCount) maxCount = counts[key];
    });
    return { counts, maxCount };
  }, [attendance]);

  const todaysClasses = useMemo(() => {
    const [y, m, d] = today.split('-').map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    });
    const matched = classes.filter((c) => c.dayOfWeek === weekday);
    return matched.length > 0 ? matched : classes.slice(0, 4);
  }, [classes, today]);

  const followUpsDueToday = useMemo(() => {
    return enquiries.filter(
      (e) =>
        e.followUpDate === today &&
        e.status !== 'Joined' &&
        e.status !== 'Lost'
    );
  }, [enquiries, today]);

  const expiringIn3DaysCount = useMemo(() => {
    return stats.expiringSoonList.filter(
      (m) => m.daysLeft >= 0 && m.daysLeft <= 3
    ).length;
  }, [stats.expiringSoonList]);

  if (isLoading) return <LoadingSkeleton rows={4} />;

  const kpiCards = [
    {
      key: 'totalMembers',
      label: t('dashboard.totalMembers'),
      value: stats.totalMembers,
      icon: Users,
      trend: '+8% this month',
      trendUp: true,
      sparkline: [{ v: 11 }, { v: 12 }, { v: 13 }, { v: 13 }, { v: 14 }, { v: stats.totalMembers }],
    },
    {
      key: 'activeMemberships',
      label: t('dashboard.activePlans'),
      value: stats.activeMemberships,
      icon: ShieldCheck,
      trend: `${Math.round((stats.activeMemberships / Math.max(1, stats.totalMembers)) * 100)}% retention`,
      trendUp: true,
      sparkline: [{ v: 9 }, { v: 10 }, { v: 11 }, { v: 10 }, { v: 11 }, { v: stats.activeMemberships }],
    },
    {
      key: 'expiringSoon',
      label: t('dashboard.expiring7d'),
      value: stats.expiringSoonList.length,
      icon: AlertTriangle,
      trend: 'Action needed',
      trendUp: false,
      accentColor: '#FF6B2C',
      sparkline: [{ v: 1 }, { v: 2 }, { v: 4 }, { v: 3 }, { v: 2 }, { v: stats.expiringSoonList.length }],
    },
    {
      key: 'todaysCheckIns',
      label: t('dashboard.todaysCheckIns'),
      value: stats.todaysCheckIns,
      icon: ClipboardCheck,
      trend: '+12% vs avg',
      trendUp: true,
      sparkline: checkInChartData.map((d) => ({ v: d.checkIns })),
    },
    {
      key: 'monthRevenue',
      label: t('dashboard.monthRevenue'),
      value: stats.monthRevenue,
      formatValue: (v) => formatINR(v),
      icon: IndianRupee,
      trend: '+15% this month',
      trendUp: true,
      sparkline: [{ v: 12000 }, { v: 14500 }, { v: 16200 }, { v: 18000 }, { v: stats.monthRevenue }],
    },
    ...(isReceptionist
      ? []
      : [
          {
            key: 'netProfit',
            label: t('dashboard.netProfit'),
            value: stats.netProfit,
            formatValue: (v) => formatINR(v),
            icon: TrendingUp,
            trend: `Exp: ${formatINR(stats.monthExpenses)}`,
            trendUp: stats.netProfit >= 0,
            accentColor: stats.netProfit >= 0 ? '#C6FF3D' : '#FF6B2C',
            sparkline: revVsExpData.map((d) => ({ v: d.Revenue - d.Expenses })),
          },
        ]),
  ];

  const getWhatsAppUrl = (member) => {
    const cleanPhone = member.phone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const message = `Hi ${member.name}, your ${member.planName} membership at FitWithAj is expiring on ${formatDateDDMMYYYY(member.expiryDate)}. Renew soon to keep your workouts uninterrupted!`;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  };

  const selectedMeta = {
    totalMembers: { title: `All Members (${stats.allMembersList.length})`, to: '/members', linkLabel: 'Open Members' },
    activeMemberships: { title: `Active Memberships (${stats.activeMembersList.length})`, to: '/members', linkLabel: 'Open Members' },
    expiringSoon: { title: `Expiring Within 7 Days (${stats.expiringSoonList.length})`, to: '/members', linkLabel: 'Open Members' },
    todaysCheckIns: { title: `Today's Check-Ins (${stats.todaysCheckInRecords.length})`, to: '/attendance', linkLabel: 'Open Attendance' },
    monthRevenue: { title: `This Month's Payments (${stats.monthPaymentRecords.length})`, to: '/payments', linkLabel: 'Open Payments' },
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        actions={
          <Link to="/attendance">
            <Button size="md">
              <ClipboardCheck className="h-4 w-4" strokeWidth={1.5} />
              {t('dashboard.quickCheckIn')}
            </Button>
          </Link>
        }
      />

      {!bannerDismissed && expiringIn3DaysCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 px-4 py-3 text-sm text-orange-900 dark:text-orange-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-[#FF6B2C]" strokeWidth={1.5} />
            <span className="font-medium">
              <strong>{expiringIn3DaysCount}</strong>{' '}
              {expiringIn3DaysCount === 1 ? 'membership expires' : 'memberships expire'}{' '}
              in the next 3 days
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/renewals">
              <Button size="sm">View</Button>
            </Link>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-black/10 dark:text-slate-300 dark:hover:bg-white/10"
              aria-label="Dismiss reminder banner"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      {/* Hero KPI Cards */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          isReceptionist ? 'lg:grid-cols-5' : 'lg:grid-cols-3 xl:grid-cols-6'
        }`}
      >
        {kpiCards.map((card, idx) => (
          <StatCard
            key={card.key}
            label={card.label}
            value={card.value}
            formatValue={card.formatValue}
            icon={card.icon}
            trend={card.trend}
            trendUp={card.trendUp}
            sparklineData={card.sparkline}
            accentColor={card.accentColor || '#C6FF3D'}
            isSelected={selectedMetric === card.key}
            onClick={() => {
              if (card.key === 'netProfit') return;
              setSelectedMetric((prev) => (prev === card.key ? null : card.key));
            }}
            delay={idx * 0.05}
          />
        ))}
      </div>

      {/* Selected KPI Drilldown Panel */}
      <AnimatePresence>
        {selectedMetric && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="p-6" gradientBorder>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                    {selectedMeta[selectedMetric].title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Filtered records for selected metric
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={selectedMeta[selectedMetric].to}>
                    <Button variant="secondary" size="sm">
                      {selectedMeta[selectedMetric].linkLabel}
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedMetric(null)}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Close drilldown"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {(selectedMetric === 'totalMembers' ||
                selectedMetric === 'activeMemberships' ||
                selectedMetric === 'expiringSoon') && (() => {
                const rows =
                  selectedMetric === 'totalMembers'
                    ? stats.allMembersList
                    : selectedMetric === 'activeMemberships'
                      ? stats.activeMembersList
                      : stats.expiringSoonList;

                return (
                  <div className="max-h-72 overflow-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                    <table className="w-full text-left text-sm">
                      <thead className="sticky top-0 border-b border-slate-200/80 bg-slate-50/95 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#14141C] dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Member</th>
                          <th className="px-4 py-2.5">Plan</th>
                          <th className="px-4 py-2.5">Expiry</th>
                          <th className="px-4 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                        {rows.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-100/60 dark:hover:bg-white/[0.04]">
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <Avatar name={m.name} size="sm" />
                                <div>
                                  <p className="font-medium text-slate-900 dark:text-white">{m.name}</p>
                                  <p className="text-xs text-slate-500">{m.memberCode}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{m.planName}</td>
                            <td className="px-4 py-2.5 font-medium tabular-nums text-slate-700 dark:text-slate-200">
                              {formatDateDDMMYYYY(m.expiryDate)}
                            </td>
                            <td className="px-4 py-2.5"><StatusBadge status={m.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {selectedMetric === 'todaysCheckIns' && (
                <div className="max-h-72 overflow-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 border-b border-slate-200/80 bg-slate-50/95 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#14141C] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Member</th>
                        <th className="px-4 py-2.5">Plan</th>
                        <th className="px-4 py-2.5">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                      {stats.todaysCheckInRecords.map((rec) => {
                        const m = memberMap[rec.memberId];
                        if (!m) return null;
                        return (
                          <tr key={rec.id} className="hover:bg-slate-100/60 dark:hover:bg-white/[0.04]">
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <Avatar name={m.name} size="sm" />
                                <span className="font-medium text-slate-900 dark:text-white">{m.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                              {planMap[m.planId]?.name || '—'}
                            </td>
                            <td className="px-4 py-2.5 font-medium tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                              {rec.checkInTime}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {selectedMetric === 'monthRevenue' && (
                <div className="max-h-72 overflow-auto rounded-xl border border-slate-200/80 dark:border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 border-b border-slate-200/80 bg-slate-50/95 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-[#14141C] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Receipt</th>
                        <th className="px-4 py-2.5">Member</th>
                        <th className="px-4 py-2.5">Mode</th>
                        <th className="px-4 py-2.5">Date</th>
                        <th className="px-4 py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                      {stats.monthPaymentRecords.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-100/60 dark:hover:bg-white/[0.04]">
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-300">{p.receiptNo}</td>
                          <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                            {memberMap[p.memberId]?.name || 'Member'}
                          </td>
                          <td className="px-4 py-2.5"><Badge>{p.mode}</Badge></td>
                          <td className="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                            {formatDateDDMMYYYY(p.date)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                            {formatINR(p.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Row 2: Revenue Area Chart + Check-Ins Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6" animate delay={0.1}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Revenue Pulse (7 Days)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily collections in INR (₹)
              </p>
            </div>
            <Badge tone="lime" dot>Live</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="themeRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeTheme.accent} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={activeTheme.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomChartTooltip valueFormatter={(v) => formatINR(v)} />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={activeTheme.accent}
                  strokeWidth={2}
                  fill="url(#themeRevenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6" animate delay={0.15}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                7-Day Check-Ins
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily member footfall
              </p>
            </div>
            <Badge tone="neutral">{stats.todaysCheckIns} today</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={checkInChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  content={<CustomChartTooltip valueFormatter={(v) => `${v} check-ins`} />}
                />
                <Bar dataKey="checkIns" fill={activeTheme.accent} radius={[8, 8, 4, 4]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Revenue vs Expenses (Admin only) */}
      {!isReceptionist && (
        <Card className="p-6" animate delay={0.18}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Revenue vs Expenses
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                4-month financial comparison in INR (₹)
              </p>
            </div>
            <Link to="/expenses">
              <Button variant="ghost" size="sm">
                Manage Expenses
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revVsExpData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--accent-soft)' }}
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--surface-solid)',
                    color: 'var(--text)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Revenue" fill={activeTheme.accent} radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="Expenses" fill={activeTheme.secondary || '#FF6B2C'} radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Row 3: Plan Distribution Donut + Peak Hours Heatmap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-2" animate delay={0.2}>
          <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
            Plan Distribution
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active member split by tier
          </p>

          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planDistributionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={4}
                  >
                    {planDistributionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomChartTooltip valueFormatter={(v) => `${v} members`} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-2.5">
              {planDistributionData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-3" animate delay={0.25}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Peak Hours Heatmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attendance density across days and time slots
              </p>
            </div>
            <Flame className="h-4.5 w-4.5 text-[#FF6B2C]" strokeWidth={1.5} />
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[440px] space-y-1.5">
              <div className="grid grid-cols-9 gap-1.5 text-[10px] font-medium text-slate-400">
                <div />
                {HEATMAP_SLOTS.map((slot) => (
                  <div key={slot} className="text-center">{slot}</div>
                ))}
              </div>
              {HEATMAP_DAYS.map((day) => (
                <div key={day} className="grid grid-cols-9 items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{day}</span>
                  {HEATMAP_SLOTS.map((slot) => {
                    const val = peakHoursGrid.counts[`${day}-${slot}`] || 0;
                    const ratio = val / peakHoursGrid.maxCount;
                    return (
                      <div
                        key={slot}
                        title={`${day} ${slot}: ${val} check-ins`}
                        className="h-6 rounded-md border border-slate-200/60 transition-transform hover:scale-105 dark:border-white/[0.06]"
                        style={{
                          backgroundColor:
                            val === 0
                              ? 'rgba(148, 163, 184, 0.08)'
                              : `rgba(198, 255, 61, ${0.22 + ratio * 0.78})`,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Row 4: Expiring Soon + Today's Classes Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6" animate delay={0.3}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Expiring Soon
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Renewals due within 7 days
              </p>
            </div>
            <Badge tone="amber" dot>{stats.expiringSoonList.length} members</Badge>
          </div>

          {stats.expiringSoonList.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="All memberships healthy"
              description="No memberships are expiring in the next 7 days."
            />
          ) : (
            <div className="space-y-3">
              {stats.expiringSoonList.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={member.name} tone="orange" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {member.name}
                        </p>
                        <Badge tone="amber">
                          {member.daysLeft === 0 ? 'Today' : `${member.daysLeft}d left`}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {member.planName} · {formatDateDDMMYYYY(member.expiryDate)}
                      </p>
                    </div>
                  </div>

                  <a
                    href={getWhatsAppUrl(member)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/30 transition-colors hover:bg-emerald-500 hover:text-white dark:text-emerald-300"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                    WhatsApp
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6" animate delay={0.35}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Today&apos;s Classes
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Capacity and remaining spots
              </p>
            </div>
            <Link to="/trainers-classes">
              <Button variant="ghost" size="sm">
                Schedule
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            </Link>
          </div>

          <div className="space-y-4">
            {todaysClasses.map((cls) => {
              const booked = cls.bookedMemberIds.length;
              const spotsLeft = Math.max(0, cls.capacity - booked);
              const pct = Math.min(100, Math.round((booked / cls.capacity) * 100));
              const isFull = spotsLeft === 0;

              return (
                <div
                  key={cls.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {cls.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" strokeWidth={1.5} />
                          {cls.dayOfWeek}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" strokeWidth={1.5} />
                          {cls.time}
                        </span>
                      </p>
                    </div>
                    <Badge tone={isFull ? 'rose' : 'lime'}>
                      {isFull ? 'Full' : `${spotsLeft} spots left`}
                    </Badge>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isFull ? 'bg-rose-500' : 'bg-[#C6FF3D]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Follow-ups Due Today */}
      <Card className="p-6" animate delay={0.4}>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
              Follow-ups Due Today
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enquiries scheduled for follow-up on {formatDateDDMMYYYY(today)}
            </p>
          </div>
          <Link to="/enquiries">
            <Button variant="ghost" size="sm">
              All Enquiries
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </Link>
        </div>

        {followUpsDueToday.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No follow-ups due today"
            description="All scheduled lead follow-ups for today are cleared."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {followUpsDueToday.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={lead.name} size="sm" tone="lime" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {lead.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {lead.phone} · {lead.source}
                    </p>
                  </div>
                </div>
                <Badge tone="amber">{lead.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
