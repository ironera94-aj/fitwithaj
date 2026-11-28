import { useState } from 'react';
import { Plus, Pencil, Trash2, Clock, Users, CreditCard } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FloatingInput, FloatingTextarea } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

const INITIAL_FORM = {
  name: '',
  durationDays: '',
  price: '',
  description: '',
};

export function MembershipPlansPage() {
  const { plans, members, isLoading, addPlan, updatePlan, deletePlan } =
    useGym();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  if (isLoading) return <LoadingSkeleton rows={3} />;

  const openAddModal = () => {
    setEditingPlan(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      durationDays: String(plan.durationDays),
      price: String(plan.price),
      description: plan.description || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Plan name is required.';
    const days = Number(form.durationDays);
    if (!form.durationDays || Number.isNaN(days) || days <= 0) {
      next.durationDays = 'Duration must be greater than 0 days.';
    }
    const price = Number(form.price);
    if (!form.price || Number.isNaN(price) || price <= 0) {
      next.price = 'Price must be greater than ₹0.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingPlan) {
      updatePlan(editingPlan.id, form);
      showToast(`Updated "${form.name.trim()}" plan.`);
    } else {
      addPlan(form);
      showToast(`Added "${form.name.trim()}" plan.`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deletePlan(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.name}" plan.`, 'info');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Membership Plans"
        subtitle="Configure pricing tiers, durations, and benefits in INR (₹)."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Add Plan
          </Button>
        }
      />

      {plans.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No membership plans yet"
          description="Create your first membership plan to start enrolling gym members."
          action={
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Create Plan
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, idx) => {
            const memberCount = members.filter(
              (m) => m.planId === plan.id
            ).length;
            return (
              <Card
                key={plan.id}
                animate
                delay={idx * 0.05}
                gradientBorder
                className="group flex h-full flex-col justify-between p-6 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone="lime">{plan.name}</Badge>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(plan)}
                        className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                        title="Edit plan"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(plan)}
                        className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
                        title="Delete plan"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-heading text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                      {formatINR(plan.price)}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      / {plan.durationDays} days
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {plan.description || 'Standard gym access membership.'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200/70 pt-4 text-xs font-medium text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock
                      className="h-3.5 w-3.5 text-lime-600 dark:text-[#C6FF3D]"
                      strokeWidth={1.5}
                    />
                    {plan.durationDays} Days
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users
                      className="h-3.5 w-3.5 text-lime-600 dark:text-[#C6FF3D]"
                      strokeWidth={1.5}
                    />
                    {memberCount} {memberCount === 1 ? 'member' : 'members'}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPlan ? 'Edit Membership Plan' : 'Add Membership Plan'}
        subtitle="Set the plan name, duration in days, and price in INR."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingInput
            label="Plan Name *"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Duration (Days) *"
              type="number"
              min="1"
              value={form.durationDays}
              onChange={(e) =>
                setForm({ ...form, durationDays: e.target.value })
              }
              error={errors.durationDays}
            />
            <FloatingInput
              label="Price (₹) *"
              type="number"
              min="1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              error={errors.price}
            />
          </div>

          <FloatingTextarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingPlan ? 'Save Changes' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Membership Plan"
        message={
          deleteTarget
            ? `Are you sure you want to delete the "${deleteTarget.name}" plan? Existing members on this plan will keep their current dates until updated.`
            : ''
        }
      />
    </div>
  );
}
