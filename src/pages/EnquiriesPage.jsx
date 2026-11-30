import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  List,
  UserPlus,
  Pencil,
  Trash2,
  Phone,
  Calendar,
  MessageSquarePlus,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { formatDateDDMMYYYY, getTodayISO } from '../utils/dateUtils';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import {
  FloatingInput,
  FloatingSelect,
  FloatingTextarea,
} from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';

const SOURCES = ['Walk-in', 'Instagram', 'Referral', 'Other'];
const STATUSES = ['New', 'Contacted', 'Trial', 'Joined', 'Lost'];

const STATUS_TONE = {
  New: 'lime',
  Contacted: 'sky',
  Trial: 'amber',
  Joined: 'emerald',
  Lost: 'rose',
};

export function EnquiriesPage() {
  const { enquiries, plans, addEnquiry, updateEnquiry, deleteEnquiry } =
    useGym();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = getTodayISO();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    interestedPlanId: plans[0]?.id || '',
    source: 'Walk-in',
    followUpDate: today,
    status: 'New',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [plans]);

  const openAddModal = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      interestedPlanId: plans[0]?.id || '',
      source: 'Walk-in',
      followUpDate: today,
      status: 'New',
      notes: '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (enq) => {
    setEditing(enq);
    setForm({
      name: enq.name,
      phone: enq.phone,
      interestedPlanId: enq.interestedPlanId || '',
      source: enq.source || 'Walk-in',
      followUpDate: enq.followUpDate || today,
      status: enq.status || 'New',
      notes: enq.notes || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Lead name is required.';
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6-9).';
    }
    if (!form.followUpDate) next.followUpDate = 'Follow-up date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editing) {
      updateEnquiry(editing.id, form);
      showToast(`Updated enquiry for ${form.name.trim()}.`);
    } else {
      addEnquiry(form);
      showToast(`Added enquiry for ${form.name.trim()}.`);
    }
    setModalOpen(false);
  };

  const handleConvertToMember = (enq) => {
    navigate('/members', {
      state: {
        convertEnquiry: {
          id: enq.id,
          name: enq.name,
          phone: enq.phone,
          planId: enq.interestedPlanId || plans[0]?.id || '',
        },
      },
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'Lead',
      render: (e) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={e.name} size="sm" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">
              {e.name}
            </p>
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {e.phone}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Interested Plan',
      render: (e) => (
        <span className="text-slate-700 dark:text-slate-200">
          {planMap[e.interestedPlanId]?.name || '—'}
        </span>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (e) => <Badge>{e.source}</Badge>,
    },
    {
      key: 'followUpDate',
      header: 'Follow-up',
      render: (e) => (
        <span className="tabular-nums text-slate-600 dark:text-slate-300">
          {formatDateDDMMYYYY(e.followUpDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <Badge tone={STATUS_TONE[e.status] || 'neutral'} dot>
          {e.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (e) => (
        <div className="inline-flex items-center gap-1.5">
          {e.status !== 'Joined' && (
            <Button
              size="sm"
              onClick={() => handleConvertToMember(e)}
            >
              <UserPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Convert
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openEditModal(e)}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
          <button
            type="button"
            onClick={() => setDeleteTarget(e)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
            title="Delete enquiry"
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
        title="Enquiries & Lead Tracker"
        subtitle="Track walk-ins, Instagram DMs, referrals, follow-ups, and convert leads into members."
        actions={
          <>
            <div className="flex rounded-xl border border-slate-200 bg-white/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'kanban'
                    ? 'bg-[#C6FF3D] text-black'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
                Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#C6FF3D] text-black'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.5} />
                Table
              </button>
            </div>
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add Enquiry
            </Button>
          </>
        }
      />

      {enquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquarePlus}
          title="No enquiries yet"
          description="Add a walk-in or social media lead to start tracking follow-ups."
          action={
            <Button onClick={openAddModal}>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add First Enquiry
            </Button>
          }
        />
      ) : viewMode === 'table' ? (
        <DataTable columns={columns} data={enquiries} />
      ) : (
        /* Kanban Board View */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {STATUSES.map((status) => {
            const items = enquiries.filter((e) => e.status === status);
            return (
              <Card key={status} className="flex flex-col p-4">
                <div className="mb-3 flex items-center justify-between">
                  <Badge tone={STATUS_TONE[status] || 'neutral'} dot>
                    {status}
                  </Badge>
                  <span className="text-xs font-semibold tabular-nums text-slate-400">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {items.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {enq.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => openEditModal(enq)}
                          className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        <Phone className="h-3 w-3" strokeWidth={1.5} />
                        {enq.phone}
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {planMap[enq.interestedPlanId]?.name || 'General'} ·{' '}
                        {enq.source}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3 w-3" strokeWidth={1.5} />
                        Follow-up: {formatDateDDMMYYYY(enq.followUpDate)}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <select
                          value={enq.status}
                          onChange={(e) => {
                            updateEnquiry(enq.id, { status: e.target.value });
                            showToast(`Moved ${enq.name} to ${e.target.value}.`);
                          }}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 outline-none dark:border-white/10 dark:bg-[#14141C] dark:text-slate-200"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        {enq.status !== 'Joined' && (
                          <Button
                            size="sm"
                            onClick={() => handleConvertToMember(enq)}
                            title="Convert to member"
                          >
                            <UserPlus className="h-3 w-3" strokeWidth={1.5} />
                            Convert
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Enquiry' : 'Add New Enquiry'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Lead Name *"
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
            <FloatingSelect
              label="Interested Plan"
              value={form.interestedPlanId}
              onChange={(e) =>
                setForm({ ...form, interestedPlanId: e.target.value })
              }
            >
              <option value="">Not decided</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </FloatingSelect>

            <FloatingSelect
              label="Source"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </FloatingSelect>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Follow-up Date *"
              type="date"
              value={form.followUpDate}
              onChange={(e) =>
                setForm({ ...form, followUpDate: e.target.value })
              }
              error={errors.followUpDate}
            />
            <FloatingSelect
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </FloatingSelect>
          </div>

          <FloatingTextarea
            label="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? 'Save Changes' : 'Add Enquiry'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteEnquiry(deleteTarget.id);
            showToast(`Deleted enquiry for ${deleteTarget.name}.`, 'info');
            setDeleteTarget(null);
          }
        }}
        title="Delete Enquiry"
        message={
          deleteTarget
            ? `Are you sure you want to delete the enquiry from ${deleteTarget.name}?`
            : ''
        }
      />
    </div>
  );
}
