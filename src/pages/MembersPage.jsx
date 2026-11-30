import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Download,
  Pencil,
  Trash2,
  Users,
  Phone,
  Snowflake,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  addDaysISO,
  calculateExpiryDate,
  formatDateDDMMYYYY,
  getMemberEffectiveStatus,
  getTodayISO,
} from '../utils/dateUtils';
import { exportToCSV } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { FloatingInput, FloatingSelect } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

export function MembersPage() {
  const {
    members,
    plans,
    isLoading,
    addMember,
    updateMember,
    updateEnquiry,
    freezeMembership,
    deleteMember,
    restoreMember,
  } = useGym();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [convertingEnquiryId, setConvertingEnquiryId] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [freezeTarget, setFreezeTarget] = useState(null);
  const [freezeDays, setFreezeDays] = useState('7');

  const defaultPlan = plans[0];
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    planId: defaultPlan?.id || '',
    startDate: getTodayISO(),
    expiryDate: defaultPlan
      ? calculateExpiryDate(getTodayISO(), defaultPlan.durationDays)
      : '',
    pendingDue: '0',
  });
  const [errors, setErrors] = useState({});

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [plans]);

  useEffect(() => {
    const enq = location.state?.convertEnquiry;
    if (!enq) return;
    const today = getTodayISO();
    const chosenPlan = plans.find((p) => p.id === enq.planId) || plans[0];
    setConvertingEnquiryId(enq.id);
    setEditingMember(null);
    setForm({
      name: enq.name || '',
      phone: enq.phone || '',
      email: '',
      planId: chosenPlan?.id || '',
      startDate: today,
      expiryDate: chosenPlan
        ? calculateExpiryDate(today, chosenPlan.durationDays)
        : '',
      pendingDue: '0',
    });
    setErrors({});
    setModalOpen(true);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate, plans]);

  const enrichedMembers = useMemo(() => {
    return members.map((m) => ({
      ...m,
      planName: planMap[m.planId]?.name || 'Custom / Removed',
      status: getMemberEffectiveStatus(m),
    }));
  }, [members, planMap]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedMembers.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        (m.memberCode || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      const matchesPlan = planFilter === 'All' || m.planId === planFilter;
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [enrichedMembers, search, statusFilter, planFilter]);

  if (isLoading) return <LoadingSkeleton rows={6} />;

  const recalcExpiry = (planId, startDate) => {
    const plan = planMap[planId];
    if (!plan || !startDate) return '';
    return calculateExpiryDate(startDate, plan.durationDays);
  };

  const openAddModal = () => {
    const firstPlan = plans[0];
    const today = getTodayISO();
    setEditingMember(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      planId: firstPlan?.id || '',
      startDate: today,
      expiryDate: firstPlan
        ? calculateExpiryDate(today, firstPlan.durationDays)
        : '',
      pendingDue: '0',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setForm({
      name: member.name,
      phone: member.phone,
      email: member.email || '',
      planId: member.planId,
      startDate: member.startDate,
      expiryDate: member.expiryDate,
      pendingDue: String(member.pendingDue || 0),
    });
    setErrors({});
    setModalOpen(true);
  };

  const handlePlanOrStartChange = (field, value) => {
    const next = { ...form, [field]: value };
    next.expiryDate = recalcExpiry(next.planId, next.startDate);
    setForm(next);
  };

  const validate = () => {
    const next = {};
    const cleanPhone = form.phone.trim();
    if (!form.name.trim()) next.name = 'Member name is required.';
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      next.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6-9).';
    } else if (
      members.some((m) => m.phone === cleanPhone && m.id !== editingMember?.id)
    ) {
      next.phone = 'A member with this phone number already exists.';
    }
    if (!form.planId) next.planId = 'Please select a membership plan.';
    if (!form.startDate) next.startDate = 'Start date is required.';
    if (!form.expiryDate) {
      next.expiryDate = 'Expiry date is required.';
    } else if (!editingMember && form.expiryDate < getTodayISO()) {
      next.startDate = 'Start date results in a past-dated expiry.';
    }
    if (Number(form.pendingDue) < 0) {
      next.pendingDue = 'Pending due cannot be negative.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingMember) {
      updateMember(editingMember.id, form);
      showToast(`Updated member "${form.name.trim()}".`);
    } else {
      addMember(form);
      if (convertingEnquiryId) {
        updateEnquiry(convertingEnquiryId, { status: 'Joined' });
        setConvertingEnquiryId(null);
      }
      showToast(`Added member "${form.name.trim()}".`);
    }
    setModalOpen(false);
  };

  const handleSoftDelete = (member) => {
    const snapshot = deleteMember(member.id);
    if (!snapshot) return;
    showToast(`Removed member "${member.name}".`, 'info', {
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () => {
          restoreMember(snapshot);
          showToast(`Restored member "${member.name}".`);
        },
      },
    });
  };

  const handleExportCSV = () => {
    if (filteredMembers.length === 0) {
      showToast('No members to export.', 'error');
      return;
    }
    const headers = [
      'Member ID',
      'Name',
      'Phone',
      'Email',
      'Plan',
      'Start Date',
      'Expiry Date',
      'Status',
      'Pending Due (INR)',
    ];
    const rows = filteredMembers.map((m) => [
      m.memberCode,
      m.name,
      m.phone,
      m.email || '',
      m.planName,
      formatDateDDMMYYYY(m.startDate),
      formatDateDDMMYYYY(m.expiryDate),
      m.status,
      m.pendingDue || 0,
    ]);
    exportToCSV(`fitwithaj-members-${getTodayISO()}.csv`, headers, rows);
    showToast(`Exported ${filteredMembers.length} members to CSV.`);
  };

  const columns = [
    {
      key: 'member',
      header: 'Member',
      render: (m) => (
        <div className="flex items-center gap-3">
          <Avatar name={m.name} src={m.photoBase64} size="sm" />
          <div>
            <Link
              to={`/members/${m.id}`}
              className="text-left font-semibold text-slate-900 transition-colors hover:text-lime-700 dark:text-white dark:hover:text-[#C6FF3D]"
            >
              {m.name}
            </Link>
            <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {m.memberCode}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (m) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600 tabular-nums dark:text-slate-300">
          <Phone className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
          {m.phone}
        </span>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (m) => (
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {m.planName}
        </span>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      render: (m) => (
        <span className="tabular-nums text-slate-600 dark:text-slate-300">
          {formatDateDDMMYYYY(m.startDate)}
        </span>
      ),
    },
    {
      key: 'expiryDate',
      header: 'Expiry Date',
      render: (m) => (
        <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
          {formatDateDDMMYYYY(m.expiryDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => <StatusBadge status={m.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (m) => (
        <div className="inline-flex items-center gap-1.5 transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openEditModal(m)}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            Edit
          </Button>
          <button
            type="button"
            onClick={() => {
              setFreezeTarget(m);
              setFreezeDays('7');
            }}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-sky-500/15 hover:text-sky-500"
            title="Freeze membership"
          >
            <Snowflake className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => handleSoftDelete(m)}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
            title="Delete member"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Members Directory"
        subtitle="Manage gym members, track expiries, and export records."
        actions={
          <>
            <Button variant="secondary" onClick={handleExportCSV}>
              <Download className="h-4 w-4" strokeWidth={1.5} />
              Export CSV
            </Button>
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add Member
            </Button>
          </>
        }
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, or ID (e.g. GYM-1001)..."
              className="w-full rounded-xl border border-slate-200 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-[#C6FF3D] focus:ring-2 focus:ring-[#C6FF3D]/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Frozen">Frozen</option>
              <option value="Expired">Expired</option>
            </select>

            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
            >
              <option value="All">All Plans</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Table / Empty State */}
      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members found"
          description="Try adjusting your search or filter criteria, or add a new member."
        />
      ) : (
        <DataTable
          columns={columns}
          data={filteredMembers}
          renderMobileCard={(m) => (
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {m.name}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {m.memberCode} · {m.phone}
                    </p>
                  </div>
                </div>
                <StatusBadge status={m.status} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-white/[0.08]">
                <span className="text-slate-500 dark:text-slate-400">
                  {m.planName} · Exp{' '}
                  <strong className="tabular-nums text-slate-800 dark:text-slate-200">
                    {formatDateDDMMYYYY(m.expiryDate)}
                  </strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditModal(m)}
                  >
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleSoftDelete(m)}
                    className="rounded-xl p-1.5 text-rose-500 hover:bg-rose-500/15"
                    aria-label="Delete member"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </Card>
          )}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMember ? 'Edit Member' : 'Add New Member'}
        subtitle="Expiry date auto-calculates from the selected plan and start date."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Full Name *"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <FloatingInput
              label="Phone (10 digits) *"
              type="tel"
              maxLength={10}
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })
              }
              error={errors.phone}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <FloatingSelect
              label="Membership Plan *"
              value={form.planId}
              onChange={(e) => handlePlanOrStartChange('planId', e.target.value)}
              error={errors.planId}
            >
              <option value="">Select a plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.durationDays} days)
                </option>
              ))}
            </FloatingSelect>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Start Date *"
              type="date"
              value={form.startDate}
              onChange={(e) =>
                handlePlanOrStartChange('startDate', e.target.value)
              }
              error={errors.startDate}
            />

            {editingMember ? (
              <div>
                <FloatingInput
                  label="Expiry Date *"
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) =>
                    setForm({ ...form, expiryDate: e.target.value })
                  }
                  error={errors.expiryDate}
                />
                {form.expiryDate && (
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    Display: {formatDateDDMMYYYY(form.expiryDate)}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Auto-Calculated Expiry Date
                </span>
                <span className="mt-0.5 block text-sm font-semibold tabular-nums text-slate-900 dark:text-[#C6FF3D]">
                  {form.expiryDate ? formatDateDDMMYYYY(form.expiryDate) : '—'}
                </span>
              </div>
            )}
          </div>

          <FloatingInput
            label="Pending Due (₹)"
            type="number"
            min="0"
            value={form.pendingDue}
            onChange={(e) => setForm({ ...form, pendingDue: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingMember ? 'Save Changes' : 'Add Member'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Freeze Membership Modal */}
      <Modal
        isOpen={Boolean(freezeTarget)}
        onClose={() => setFreezeTarget(null)}
        title="Freeze Membership"
        subtitle={
          freezeTarget
            ? `Pause ${freezeTarget.name}'s membership and extend expiry date.`
            : ''
        }
        maxWidth="max-w-md"
      >
        {freezeTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const days = Number(freezeDays);
              if (!days || days <= 0) {
                showToast('Enter a valid number of days (> 0).', 'error');
                return;
              }
              const res = freezeMembership(freezeTarget.id, days);
              if (res.ok) {
                showToast(
                  `Froze ${freezeTarget.name} for ${days} days. New expiry: ${formatDateDDMMYYYY(res.newExpiry)}.`
                );
              }
              setFreezeTarget(null);
            }}
            className="space-y-4"
          >
            <FloatingInput
              label="Freeze Duration (Days) *"
              type="number"
              min="1"
              max="180"
              value={freezeDays}
              onChange={(e) => setFreezeDays(e.target.value)}
            />
            {Number(freezeDays) > 0 && (
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 text-xs font-medium text-sky-700 dark:text-sky-300">
                Current Expiry: {formatDateDDMMYYYY(freezeTarget.expiryDate)} → New Expiry:{' '}
                <strong className="tabular-nums">
                  {formatDateDDMMYYYY(
                    addDaysISO(freezeTarget.expiryDate, Number(freezeDays))
                  )}
                </strong>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setFreezeTarget(null)}>
                Cancel
              </Button>
              <Button type="submit">
                <Snowflake className="h-4 w-4" strokeWidth={1.5} />
                Freeze Plan
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
