import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Download,
  FileText,
  IndianRupee,
  Users,
  ClipboardCheck,
  Wallet,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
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
import { useToast } from '../context/ToastContext';
import { useTranslation } from '../context/LanguageContext';
import {
  addDaysISO,
  formatDateDDMMYYYY,
  getMemberEffectiveStatus,
  getShortDayLabel,
  getTodayISO,
} from '../utils/dateUtils';
import { exportToCSV, formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';

const DONUT_COLORS = ['#C6FF3D', '#FF6B2C', '#10B981', '#38BDF8', '#A855F7'];
const HEATMAP_SLOTS = ['6 AM', '7 AM', '8 AM', '9 AM', '5 PM', '6 PM', '7 PM', '8 PM'];
const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ReportsPage() {
  const { session } = useAuth();
  const { members, plans, payments, attendance, expenses, gymSettings } =
    useGym();
  const { showToast } = useToast();
  const { t } = useTranslation();

  const isReceptionist = session?.role === 'Receptionist';
  const today = getTodayISO();

  const [activeTab, setActiveTab] = useState('revenue');
  const [fromDate, setFromDate] = useState(addDaysISO(today, -30));
  const [toDate, setToDate] = useState(today);

  const tabs = [
    { key: 'revenue', label: t('reports.revenueTab'), icon: IndianRupee },
    { key: 'members', label: t('reports.membersTab'), icon: Users },
    { key: 'attendance', label: t('reports.attendanceTab'), icon: ClipboardCheck },
    ...(isReceptionist
      ? []
      : [{ key: 'expenses', label: t('reports.expensesTab'), icon: Wallet }]),
  ];

  const memberMap = useMemo(() => {
    const m = {};
    members.forEach((x) => {
      m[x.id] = x;
    });
    return m;
  }, [members]);

  const planMap = useMemo(() => {
    const p = {};
    plans.forEach((x) => {
      p[x.id] = x;
    });
    return p;
  }, [plans]);

  const inRange = (iso) => {
    if (!iso) return false;
    if (fromDate && iso < fromDate) return false;
    if (toDate && iso > toDate) return false;
    return true;
  };

  const filteredPayments = useMemo(
    () =>
      payments
        .filter((p) => inRange(p.date))
        .sort((a, b) => b.date.localeCompare(a.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [payments, fromDate, toDate]
  );

  const filteredMembers = useMemo(
    () =>
      members
        .filter((m) => inRange(m.startDate))
        .map((m) => ({
          ...m,
          planName: planMap[m.planId]?.name || 'Custom',
          status: getMemberEffectiveStatus(m, today),
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [members, planMap, fromDate, toDate, today]
  );

  const filteredAttendance = useMemo(
    () =>
      attendance
        .filter((a) => inRange(a.date))
        .sort((a, b) => b.date.localeCompare(a.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attendance, fromDate, toDate]
  );

  const filteredExpenses = useMemo(
    () =>
      expenses
        .filter((e) => inRange(e.date))
        .sort((a, b) => b.date.localeCompare(a.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [expenses, fromDate, toDate]
  );

  // Member Growth (Joined vs Expired per month over last 6 months)
  const memberGrowthData = useMemo(() => {
    const [y, m] = today.split('-').map(Number);
    const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(y, m - 1 - i, 1));
      const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', {
        month: 'short',
        timeZone: 'UTC',
      });
      const joined = members.filter((mem) =>
        (mem.startDate || '').startsWith(ym)
      ).length;
      const expired = members.filter((mem) =>
        (mem.expiryDate || '').startsWith(ym)
      ).length;
      out.push({ month: label, Joined: joined, Expired: expired });
    }
    return out;
  }, [members, today]);

  // Plan Popularity Donut
  const planPopularityData = useMemo(() => {
    return plans
      .map((p, idx) => ({
        name: p.name,
        value: members.filter((m) => m.planId === p.id).length,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }))
      .filter((d) => d.value > 0);
  }, [plans, members]);

  // Peak Hours Heatmap
  const peakHoursGrid = useMemo(() => {
    const counts = {};
    let maxCount = 1;
    filteredAttendance.forEach((rec) => {
      const dayLabel = getShortDayLabel(rec.date);
      const match = (rec.checkInTime || '').match(/^(\d{1,2}):\d{2}\s*(AM|PM)/i);
      if (!match) return;
      const slot = `${parseInt(match[1], 10)} ${match[2].toUpperCase()}`;
      const key = `${dayLabel}-${slot}`;
      counts[key] = (counts[key] || 0) + 1;
      if (counts[key] > maxCount) maxCount = counts[key];
    });
    return { counts, maxCount };
  }, [filteredAttendance]);

  const applyPreset = (days) => {
    if (days === 'all') {
      setFromDate('');
      setToDate('');
      return;
    }
    setFromDate(addDaysISO(today, -days));
    setToDate(today);
  };

  const getTabExportPayload = () => {
    if (activeTab === 'revenue') {
      return {
        title: 'Revenue Report',
        filename: `fitwithaj-revenue-report-${today}`,
        headers: ['Invoice', 'Member', 'Type', 'Mode', 'Date', 'Amount (INR)'],
        rows: filteredPayments.map((p) => [
          p.invoiceNo || p.receiptNo,
          memberMap[p.memberId]?.name || 'Member',
          p.type,
          p.mode,
          formatDateDDMMYYYY(p.date),
          p.amount,
        ]),
      };
    }
    if (activeTab === 'members') {
      return {
        title: 'Members Report',
        filename: `fitwithaj-members-report-${today}`,
        headers: ['Member ID', 'Name', 'Phone', 'Plan', 'Start Date', 'Expiry Date', 'Status'],
        rows: filteredMembers.map((m) => [
          m.memberCode,
          m.name,
          m.phone,
          m.planName,
          formatDateDDMMYYYY(m.startDate),
          formatDateDDMMYYYY(m.expiryDate),
          m.status,
        ]),
      };
    }
    if (activeTab === 'attendance') {
      return {
        title: 'Attendance Report',
        filename: `fitwithaj-attendance-report-${today}`,
        headers: ['Member ID', 'Name', 'Date', 'Check-In Time'],
        rows: filteredAttendance.map((a) => [
          memberMap[a.memberId]?.memberCode || '—',
          memberMap[a.memberId]?.name || 'Member',
          formatDateDDMMYYYY(a.date),
          a.checkInTime,
        ]),
      };
    }
    return {
      title: 'Expenses Report',
      filename: `fitwithaj-expenses-report-${today}`,
      headers: ['Category', 'Date', 'Note', 'Amount (INR)'],
      rows: filteredExpenses.map((e) => [
        e.category,
        formatDateDDMMYYYY(e.date),
        e.note || '—',
        e.amount,
      ]),
    };
  };

  const handleExportCSV = () => {
    const payload = getTabExportPayload();
    exportToCSV(`${payload.filename}.csv`, payload.headers, payload.rows);
    showToast(`Exported ${payload.title} as CSV.`);
  };

  const handleExportPDF = () => {
    const payload = getTabExportPayload();
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`${gymSettings?.gymName || 'FitWithAj'} — ${payload.title}`, 14, 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(
      `Range: ${fromDate ? formatDateDDMMYYYY(fromDate) : 'All'} to ${toDate ? formatDateDDMMYYYY(toDate) : 'All'}`,
      14,
      27
    );

    let y = 38;
    doc.setFont('helvetica', 'bold');
    doc.text(payload.headers.join('  |  '), 14, y);
    y += 6;
    doc.setFont('helvetica', 'normal');

    payload.rows.slice(0, 40).forEach((row) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(row.map((c) => String(c)).join('  |  ').slice(0, 105), 14, y);
      y += 6;
    });

    doc.save(`${payload.filename}.pdf`);
    showToast(`Downloaded ${payload.filename}.pdf`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        actions={
          <>
            <Button variant="secondary" onClick={handleExportCSV}>
              <Download className="h-4 w-4" strokeWidth={1.5} />
              {t('common.exportCsv')}
            </Button>
            <Button onClick={handleExportPDF}>
              <FileText className="h-4 w-4" strokeWidth={1.5} />
              {t('common.exportPdf')}
            </Button>
          </>
        }
      />

      {/* Tabs + Date Range Filter */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.key}
                  size="sm"
                  variant={activeTab === tab.key ? 'primary' : 'secondary'}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  {tab.label}
                </Button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">{t('reports.from')}:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs text-slate-800 dark:border-white/15 dark:bg-[#16161F] dark:text-white"
            />
            <span className="text-slate-500">{t('reports.to')}:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs text-slate-800 dark:border-white/15 dark:bg-[#16161F] dark:text-white"
            />
            <Button variant="ghost" size="sm" onClick={() => applyPreset(30)}>
              30d
            </Button>
            <Button variant="ghost" size="sm" onClick={() => applyPreset(180)}>
              6m
            </Button>
            <Button variant="ghost" size="sm" onClick={() => applyPreset('all')}>
              All
            </Button>
          </div>
        </div>
      </Card>

      {/* Tab Content */}
      {activeTab === 'revenue' && (
        <div className="space-y-4">
          <Card className="p-5" gradientBorder>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Filtered Revenue Total
            </span>
            <p className="font-heading mt-2 text-3xl font-bold tabular-nums text-lime-700 dark:text-[#C6FF3D]">
              {formatINR(
                filteredPayments.reduce((s, p) => s + Number(p.amount), 0)
              )}
            </p>
          </Card>

          <DataTable
            columns={[
              {
                key: 'invoice',
                header: 'Invoice',
                render: (p) => (
                  <span className="font-mono text-xs font-semibold">
                    {p.invoiceNo || p.receiptNo}
                  </span>
                ),
              },
              {
                key: 'member',
                header: 'Member',
                render: (p) => memberMap[p.memberId]?.name || 'Member',
              },
              { key: 'mode', header: 'Mode', render: (p) => <Badge>{p.mode}</Badge> },
              {
                key: 'date',
                header: 'Date',
                render: (p) => (
                  <span className="tabular-nums">
                    {formatDateDDMMYYYY(p.date)}
                  </span>
                ),
              },
              {
                key: 'amount',
                header: 'Amount',
                render: (p) => (
                  <span className="font-semibold tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                    {formatINR(p.amount)}
                  </span>
                ),
              },
            ]}
            data={filteredPayments}
          />
        </div>
      )}

      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <Card className="p-6 lg:col-span-3">
              <h3 className="font-heading mb-4 text-base font-semibold text-slate-900 dark:text-white">
                {t('reports.memberGrowth')}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={memberGrowthData}>
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.15)',
                        backgroundColor: '#12121A',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Joined" fill="#C6FF3D" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Expired" fill="#FF6B2C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-2">
              <h3 className="font-heading mb-4 text-base font-semibold text-slate-900 dark:text-white">
                {t('reports.planPopularity')}
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={planPopularityData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={4}
                    >
                      {planPopularityData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <DataTable
            columns={[
              { key: 'name', header: 'Member', render: (m) => m.name },
              { key: 'plan', header: 'Plan', render: (m) => m.planName },
              {
                key: 'start',
                header: 'Start Date',
                render: (m) => formatDateDDMMYYYY(m.startDate),
              },
              {
                key: 'expiry',
                header: 'Expiry Date',
                render: (m) => formatDateDDMMYYYY(m.expiryDate),
              },
              {
                key: 'status',
                header: 'Status',
                render: (m) => <StatusBadge status={m.status} />,
              },
            ]}
            data={filteredMembers}
          />
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                {t('reports.peakHours')}
              </h3>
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
                    <span className="text-[11px] font-medium text-slate-500">{day}</span>
                    {HEATMAP_SLOTS.map((slot) => {
                      const val = peakHoursGrid.counts[`${day}-${slot}`] || 0;
                      const ratio = val / peakHoursGrid.maxCount;
                      return (
                        <div
                          key={slot}
                          title={`${day} ${slot}: ${val} check-ins`}
                          className="h-6 rounded-md border border-slate-200/60 dark:border-white/[0.06]"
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

          <DataTable
            columns={[
              {
                key: 'member',
                header: 'Member',
                render: (a) => memberMap[a.memberId]?.name || 'Member',
              },
              {
                key: 'date',
                header: 'Date',
                render: (a) => formatDateDDMMYYYY(a.date),
              },
              { key: 'time', header: 'Check-In Time', render: (a) => a.checkInTime },
            ]}
            data={filteredAttendance}
          />
        </div>
      )}

      {activeTab === 'expenses' && !isReceptionist && (
        <div className="space-y-4">
          <Card className="p-5" gradientBorder>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Filtered Expenses Total
            </span>
            <p className="font-heading mt-2 text-3xl font-bold tabular-nums text-[#FF6B2C]">
              {formatINR(
                filteredExpenses.reduce((s, e) => s + Number(e.amount), 0)
              )}
            </p>
          </Card>

          <DataTable
            columns={[
              { key: 'category', header: 'Category', render: (e) => <Badge>{e.category}</Badge> },
              { key: 'note', header: 'Note', render: (e) => e.note || '—' },
              {
                key: 'date',
                header: 'Date',
                render: (e) => formatDateDDMMYYYY(e.date),
              },
              {
                key: 'amount',
                header: 'Amount',
                render: (e) => (
                  <span className="font-semibold tabular-nums text-[#FF6B2C]">
                    {formatINR(e.amount)}
                  </span>
                ),
              },
            ]}
            data={filteredExpenses}
          />
        </div>
      )}
    </div>
  );
}
