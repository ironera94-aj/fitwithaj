import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  IndianRupee,
  Printer,
  AlertCircle,
  Receipt,
  CreditCard,
  FileText,
  Trash2,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  calculateExpiryDate,
  formatDateDDMMYYYY,
  getMemberStatus,
  getTodayISO,
  isSameMonthISO,
} from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { FloatingInput, FloatingSelect } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

export function PaymentsPage() {
  const {
    members,
    plans,
    payments,
    isLoading,
    recordPayment,
    deletePayment,
    restorePayment,
    validateOffer,
    incrementOfferUsage,
  } = useGym();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [modeFilter, setModeFilter] = useState('All');
  const [couponInput, setCouponInput] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);

  const today = getTodayISO();
  const [form, setForm] = useState({
    memberId: '',
    type: 'Renewal',
    planId: '',
    amount: '',
    mode: 'UPI',
    date: today,
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [plans]);

  const monthlySummary = useMemo(() => {
    const thisMonthPayments = payments.filter((p) =>
      isSameMonthISO(p.date, today)
    );
    const total = thisMonthPayments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );
    const byMode = { Cash: 0, UPI: 0, Card: 0 };
    thisMonthPayments.forEach((p) => {
      byMode[p.mode] = (byMode[p.mode] || 0) + Number(p.amount);
    });
    return { total, count: thisMonthPayments.length, byMode };
  }, [payments, today]);

  const pendingDuesList = useMemo(() => {
    return members
      .map((m) => ({
        ...m,
        status: getMemberStatus(m.expiryDate),
        plan: planMap[m.planId],
      }))
      .filter((m) => (Number(m.pendingDue) || 0) > 0 || m.status === 'Expired');
  }, [members, planMap]);

  const filteredPayments = useMemo(() => {
    return payments
      .filter((p) => modeFilter === 'All' || p.mode === modeFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [payments, modeFilter]);

  if (isLoading) return <LoadingSkeleton rows={5} />;

  const openPaymentModal = (presetMember = null, presetType = 'Renewal') => {
    const targetMember = presetMember || members[0];
    const targetPlan =
      (targetMember && planMap[targetMember.planId]) || plans[0];

    const defaultAmount =
      presetType === 'Due Settlement' && targetMember?.pendingDue > 0
        ? String(targetMember.pendingDue)
        : targetPlan
          ? String(targetPlan.price)
          : '';

    setForm({
      memberId: targetMember?.id || '',
      type: presetType,
      planId: targetPlan?.id || '',
      amount: defaultAmount,
      mode: 'UPI',
      date: today,
      notes: '',
    });
    setCouponInput('');
    setAppliedOffer(null);
    setErrors({});
    setModalOpen(true);
  };

  const handlePlanChange = (planId) => {
    const plan = planMap[planId];
    setForm((prev) => ({
      ...prev,
      planId,
      amount:
        prev.type === 'Renewal' && plan ? String(plan.price) : prev.amount,
    }));
  };

  const handleTypeChange = (type) => {
    const plan = planMap[form.planId];
    const member = memberMap[form.memberId];
    let nextAmount = form.amount;
    if (type === 'Renewal' && plan) {
      nextAmount = String(plan.price);
    } else if (type === 'Due Settlement' && member?.pendingDue > 0) {
      nextAmount = String(member.pendingDue);
    }
    setForm((prev) => ({ ...prev, type, amount: nextAmount }));
  };

  const previewNewExpiry = (() => {
    if (
      form.type !== 'Renewal' ||
      !form.memberId ||
      !form.planId ||
      !form.date
    ) {
      return null;
    }
    const member = memberMap[form.memberId];
    const plan = planMap[form.planId];
    if (!member || !plan) return null;
    const baseDate =
      member.expiryDate && member.expiryDate >= form.date
        ? member.expiryDate
        : form.date;
    return calculateExpiryDate(baseDate, plan.durationDays);
  })();

  const validate = () => {
    const next = {};
    if (!form.memberId) next.memberId = 'Please select a member.';
    if (form.type === 'Renewal' && !form.planId) {
      next.planId = 'Please select a plan for renewal.';
    }
    if (!form.amount || Number(form.amount) <= 0) {
      next.amount = 'Enter an amount greater than ₹0.';
    }
    if (!form.date) next.date = 'Payment date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleApplyCoupon = () => {
    const res = validateOffer(couponInput, form.date);
    if (!res.ok) {
      showToast(res.error, 'error');
      setAppliedOffer(null);
      return;
    }
    const baseAmount = Number(form.amount) || 0;
    const discount =
      res.offer.discountType === 'percent'
        ? Math.round((baseAmount * res.offer.discountValue) / 100)
        : res.offer.discountValue;
    const nextAmount = Math.max(1, baseAmount - discount);
    setAppliedOffer({ ...res.offer, discount });
    setForm((prev) => ({
      ...prev,
      amount: String(nextAmount),
      notes: prev.notes
        ? `${prev.notes} (Coupon ${res.offer.code}: -${formatINR(discount)})`
        : `Coupon ${res.offer.code}: -${formatINR(discount)}`,
    }));
    showToast(`Applied ${res.offer.code} (-${formatINR(discount)})!`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payment = recordPayment(form);
    if (appliedOffer) {
      incrementOfferUsage(appliedOffer.code);
    }
    const member = memberMap[form.memberId];
    showToast(
      `Recorded ${formatINR(form.amount)} payment (${payment.invoiceNo || payment.receiptNo}) for ${member?.name || 'member'}.`
    );
    setModalOpen(false);
  };

  const handleSoftDeletePayment = (payment) => {
    const snapshot = deletePayment(payment.id);
    if (!snapshot) return;
    showToast(
      `Deleted payment ${payment.invoiceNo || payment.receiptNo}.`,
      'info',
      {
        duration: 6000,
        action: {
          label: 'Undo',
          onClick: () => {
            restorePayment(snapshot);
            showToast(
              `Restored payment ${payment.invoiceNo || payment.receiptNo}.`
            );
          },
        },
      }
    );
  };

  const columns = [
    {
      key: 'receiptNo',
      header: 'Invoice',
      render: (p) => (
        <Link
          to={`/invoices/${p.id}`}
          className="font-mono text-xs font-semibold text-lime-700 hover:underline dark:text-[#C6FF3D]"
        >
          {p.invoiceNo || p.receiptNo}
        </Link>
      ),
    },
    {
      key: 'member',
      header: 'Member',
      render: (p) => {
        const member = memberMap[p.memberId];
        return (
          <div className="flex items-center gap-2.5">
            <Avatar name={member?.name || 'DM'} size="sm" />
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                {member?.name || 'Deleted Member'}
              </div>
              <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {member?.memberCode || '—'}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Type / Notes',
      render: (p) => (
        <div>
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {p.type}
          </span>
          {p.notes && (
            <span className="block text-xs text-slate-400">{p.notes}</span>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (p) => (
        <span className="tabular-nums text-slate-600 dark:text-slate-300">
          {formatDateDDMMYYYY(p.date)}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Mode',
      render: (p) => <Badge>{p.mode}</Badge>,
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
    {
      key: 'actions',
      header: 'Invoice',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (p) => (
        <div className="inline-flex items-center gap-1.5">
          <Link to={`/invoices/${p.id}`}>
            <Button variant="secondary" size="sm">
              <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
              Invoice
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReceiptPayment(p)}
            title="Quick receipt"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
          <button
            type="button"
            onClick={() => handleSoftDeletePayment(p)}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
            title="Delete payment"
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
        title="Payments & Billing"
        subtitle="Track monthly revenue, pending dues, membership renewals, and receipts."
        actions={
          <Button onClick={() => openPaymentModal()}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Record Payment
          </Button>
        }
      />

      {/* Monthly Revenue Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5" gradientBorder animate delay={0.05}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Month&apos;s Revenue
            </span>
            <IndianRupee
              className="h-4 w-4 text-lime-600 dark:text-[#C6FF3D]"
              strokeWidth={1.5}
            />
          </div>
          <p className="font-heading mt-3 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatINR(monthlySummary.total)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {monthlySummary.count} transactions this month
          </p>
        </Card>

        {['UPI', 'Card', 'Cash'].map((mode, idx) => (
          <Card key={mode} className="p-5" animate delay={0.1 + idx * 0.05}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {mode} (This Month)
              </span>
              <CreditCard className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
            </div>
            <p className="font-heading mt-3 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatINR(monthlySummary.byMode[mode] || 0)}
            </p>
          </Card>
        ))}
      </div>

      {/* Pending Dues */}
      <Card className="p-6" animate delay={0.2}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-5 w-5 text-[#FF6B2C]"
              strokeWidth={1.5}
            />
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
              Pending Dues & Expired Renewals
            </h3>
          </div>
          <Badge tone="amber" dot>
            {pendingDuesList.length} pending
          </Badge>
        </div>

        {pendingDuesList.length === 0 ? (
          <EmptyState
            icon={IndianRupee}
            title="All dues cleared!"
            description="No members have pending balances or expired memberships right now."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {pendingDuesList.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  <Avatar name={member.name} size="sm" tone="orange" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {member.name}
                      </p>
                      <StatusBadge status={member.status} />
                    </div>
                    <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {member.pendingDue > 0
                        ? `Balance Due: ${formatINR(member.pendingDue)}`
                        : `Renewal (${member.plan?.name || 'Plan'}): ${formatINR(member.plan?.price || 0)}`}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() =>
                    openPaymentModal(
                      member,
                      member.pendingDue > 0 && member.status !== 'Expired'
                        ? 'Due Settlement'
                        : 'Renewal'
                    )
                  }
                >
                  Collect
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Payment History */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
            Payment History
          </h3>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
          >
            <option value="All">All Modes</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        {filteredPayments.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No payments found"
            description="Record a payment to see transactions and printable receipts here."
          />
        ) : (
          <DataTable columns={columns} data={filteredPayments} />
        )}
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Payment"
        subtitle="Renewing a membership automatically updates the member's expiry date."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingSelect
            label="Member *"
            value={form.memberId}
            onChange={(e) => setForm({ ...form, memberId: e.target.value })}
            error={errors.memberId}
          >
            <option value="">Select member...</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.memberCode})
              </option>
            ))}
          </FloatingSelect>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingSelect
              label="Payment Type *"
              value={form.type}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="Renewal">Membership Renewal</option>
              <option value="Due Settlement">Due Settlement</option>
              <option value="Add-on">Add-on / Other</option>
            </FloatingSelect>

            {form.type === 'Renewal' && (
              <FloatingSelect
                label="Plan *"
                value={form.planId}
                onChange={(e) => handlePlanChange(e.target.value)}
                error={errors.planId}
              >
                <option value="">Select plan...</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatINR(p.price)}
                  </option>
                ))}
              </FloatingSelect>
            )}
          </div>

          {previewNewExpiry && (
            <div className="space-y-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <div>
                New Expiry Date after renewal:{' '}
                <span className="font-bold tabular-nums">
                  {formatDateDDMMYYYY(previewNewExpiry)}
                </span>
              </div>
              {planMap[form.planId] &&
                Number(form.amount) > 0 &&
                Number(form.amount) < planMap[form.planId].price && (
                  <div className="text-[#FF6B2C]">
                    Partial payment — Remaining Balance Due:{' '}
                    <strong className="tabular-nums">
                      {formatINR(
                        planMap[form.planId].price - Number(form.amount)
                      )}
                    </strong>
                  </div>
                )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FloatingInput
              label="Amount (₹) *"
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              error={errors.amount}
            />

            <FloatingSelect
              label="Mode *"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </FloatingSelect>

            <FloatingInput
              label="Date *"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              error={errors.date}
            />
          </div>

          <div className="flex items-end gap-2">
            <FloatingInput
              label="Coupon Code (Optional)"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="flex-1"
            />
            <Button
              variant="secondary"
              onClick={handleApplyCoupon}
              disabled={!couponInput.trim() || Boolean(appliedOffer)}
            >
              {appliedOffer ? 'Applied' : 'Apply'}
            </Button>
          </div>

          {appliedOffer && (
            <div className="rounded-xl border border-lime-500/30 bg-[#C6FF3D]/10 px-3.5 py-2 text-xs font-medium text-lime-800 dark:text-[#C6FF3D]">
              Coupon <strong>{appliedOffer.code}</strong> applied: -
              {formatINR(appliedOffer.discount)}
            </div>
          )}

          <FloatingInput
            label="Notes"
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Payment</Button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        title="Payment Receipt"
        maxWidth="max-w-md"
      >
        {receiptPayment && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
                <div>
                  <h4 className="font-heading text-base font-bold text-slate-900 dark:text-white">
                    FitWithAj
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Official Payment Receipt
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-lime-700 dark:text-[#C6FF3D]">
                  {receiptPayment.receiptNo}
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Date</dt>
                  <dd className="font-medium tabular-nums text-slate-900 dark:text-white">
                    {formatDateDDMMYYYY(receiptPayment.date)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Member</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">
                    {memberMap[receiptPayment.memberId]?.name || '—'} (
                    {memberMap[receiptPayment.memberId]?.memberCode || '—'})
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Type</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">
                    {receiptPayment.type}
                  </dd>
                </div>
                {receiptPayment.planId && (
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Plan</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {planMap[receiptPayment.planId]?.name || '—'}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Mode</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">
                    {receiptPayment.mode}
                  </dd>
                </div>
                {receiptPayment.notes && (
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Notes</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {receiptPayment.notes}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold dark:border-white/10">
                  <dt className="text-slate-900 dark:text-white">Total Paid</dt>
                  <dd className="tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                    {formatINR(receiptPayment.amount)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="no-print flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setReceiptPayment(null)}
              >
                Close
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-4 w-4" strokeWidth={1.5} />
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
