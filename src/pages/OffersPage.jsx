import { useState } from 'react';
import { Plus, Tag, Pencil, Trash2, Calendar } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { formatDateDDMMYYYY, getTodayISO } from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FloatingInput, FloatingSelect } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';

export function OffersPage() {
  const { offers, addOffer, updateOffer, deleteOffer } = useGym();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = getTodayISO();
  const [form, setForm] = useState({
    code: '',
    discountType: 'percent',
    discountValue: '',
    validFrom: today,
    validTo: '',
    usageLimit: '50',
  });
  const [errors, setErrors] = useState({});

  const openAddModal = () => {
    setEditing(null);
    setForm({
      code: '',
      discountType: 'percent',
      discountValue: '',
      validFrom: today,
      validTo: '',
      usageLimit: '50',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (offer) => {
    setEditing(offer);
    setForm({
      code: offer.code,
      discountType: offer.discountType,
      discountValue: String(offer.discountValue),
      validFrom: offer.validFrom || today,
      validTo: offer.validTo || '',
      usageLimit: String(offer.usageLimit),
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.code.trim()) next.code = 'Coupon code is required.';
    const val = Number(form.discountValue);
    if (!form.discountValue || Number.isNaN(val) || val <= 0) {
      next.discountValue = 'Discount must be greater than 0.';
    }
    if (form.discountType === 'percent' && val > 100) {
      next.discountValue = 'Percentage cannot exceed 100%.';
    }
    if (!form.validFrom) next.validFrom = 'Start date is required.';
    if (!form.validTo) next.validTo = 'End date is required.';
    if (!form.usageLimit || Number(form.usageLimit) <= 0) {
      next.usageLimit = 'Usage limit must be at least 1.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editing) {
      updateOffer(editing.id, form);
      showToast(`Updated coupon "${form.code.trim().toUpperCase()}".`);
    } else {
      addOffer(form);
      showToast(`Created coupon "${form.code.trim().toUpperCase()}".`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offers & Coupon Codes"
        subtitle="Create percent or flat ₹ discounts with validity dates and usage limits."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Create Offer
          </Button>
        }
      />

      {offers.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No active offers"
          description="Create a coupon code to apply discounts during membership payments."
          action={
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Create Offer
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer, idx) => {
            const isExpired = offer.validTo && today > offer.validTo;
            const isMaxed = offer.usedCount >= offer.usageLimit;
            const statusTone = isExpired || isMaxed ? 'rose' : 'lime';
            const statusLabel = isExpired
              ? 'Expired'
              : isMaxed
                ? 'Limit Reached'
                : 'Active';

            return (
              <Card
                key={offer.id}
                animate
                delay={idx * 0.05}
                gradientBorder
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-xl border border-lime-500/30 bg-[#C6FF3D]/15 px-3 py-1 font-mono text-sm font-bold text-lime-800 dark:text-[#C6FF3D]">
                      {offer.code}
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge tone={statusTone} dot>
                        {statusLabel}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => openEditModal(offer)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                        title="Edit offer"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(offer)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                        title="Delete offer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <p className="font-heading mt-4 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {offer.discountType === 'percent'
                      ? `${offer.discountValue}% OFF`
                      : `${formatINR(offer.discountValue)} OFF`}
                  </p>

                  <p className="mt-2 flex items-center gap-1.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {formatDateDDMMYYYY(offer.validFrom)} –{' '}
                    {formatDateDDMMYYYY(offer.validTo)}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs tabular-nums text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                  <span>Usage</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {offer.usedCount} / {offer.usageLimit} used
                  </strong>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Offer' : 'Create Coupon Offer'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingInput
            label="Coupon Code *"
            type="text"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            error={errors.code}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingSelect
              label="Discount Type *"
              value={form.discountType}
              onChange={(e) =>
                setForm({ ...form, discountType: e.target.value })
              }
            >
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </FloatingSelect>
            <FloatingInput
              label={
                form.discountType === 'percent'
                  ? 'Discount (%) *'
                  : 'Discount (₹) *'
              }
              type="number"
              min="1"
              value={form.discountValue}
              onChange={(e) =>
                setForm({ ...form, discountValue: e.target.value })
              }
              error={errors.discountValue}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FloatingInput
              label="Valid From *"
              type="date"
              value={form.validFrom}
              onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
              error={errors.validFrom}
            />
            <FloatingInput
              label="Valid To *"
              type="date"
              value={form.validTo}
              onChange={(e) => setForm({ ...form, validTo: e.target.value })}
              error={errors.validTo}
            />
            <FloatingInput
              label="Usage Limit *"
              type="number"
              min="1"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              error={errors.usageLimit}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? 'Save Changes' : 'Create Offer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteOffer(deleteTarget.id);
            showToast(`Deleted coupon "${deleteTarget.code}".`, 'info');
            setDeleteTarget(null);
          }
        }}
        title="Delete Offer"
        message={
          deleteTarget
            ? `Are you sure you want to delete coupon "${deleteTarget.code}"?`
            : ''
        }
      />
    </div>
  );
}
