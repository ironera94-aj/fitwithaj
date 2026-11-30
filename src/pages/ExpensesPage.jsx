import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Wallet, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  formatDateDDMMYYYY,
  getTodayISO,
  isSameMonthISO,
} from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { FloatingInput, FloatingSelect } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';

const CATEGORIES = [
  'Rent',
  'Electricity',
  'Salary',
  'Equipment',
  'Maintenance',
  'Other',
];

const CATEGORY_TONE = {
  Rent: 'orange',
  Electricity: 'amber',
  Salary: 'lime',
  Equipment: 'emerald',
  Maintenance: 'sky',
  Other: 'neutral',
};

export function ExpensesPage() {
  const { session } = useAuth();
  const { expenses, addExpense, updateExpense, deleteExpense } = useGym();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const today = getTodayISO();
  const [form, setForm] = useState({
    category: 'Rent',
    amount: '',
    date: today,
    note: '',
  });
  const [errors, setErrors] = useState({});

  const monthlyTotals = useMemo(() => {
    const thisMonth = expenses.filter((e) => isSameMonthISO(e.date, today));
    const total = thisMonth.reduce((sum, e) => sum + Number(e.amount), 0);
    const byCategory = {};
    CATEGORIES.forEach((c) => {
      byCategory[c] = 0;
    });
    thisMonth.forEach((e) => {
      byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
    });
    return { total, count: thisMonth.length, byCategory };
  }, [expenses, today]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((e) => categoryFilter === 'All' || e.category === categoryFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, categoryFilter]);

  if (session?.role === 'Receptionist') {
    return <Navigate to="/" replace />;
  }

  const openAddModal = () => {
    setEditingExpense(null);
    setForm({ category: 'Rent', amount: '', date: today, note: '' });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (exp) => {
    setEditingExpense(exp);
    setForm({
      category: exp.category,
      amount: String(exp.amount),
      date: exp.date,
      note: exp.note || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.category) next.category = 'Category is required.';
    if (!form.amount || Number(form.amount) <= 0) {
      next.amount = 'Enter an amount greater than ₹0.';
    }
    if (!form.date) next.date = 'Date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingExpense) {
      updateExpense(editingExpense.id, form);
      showToast(`Updated ${form.category} expense.`);
    } else {
      addExpense(form);
      showToast(`Added ${form.category} expense of ${formatINR(form.amount)}.`);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteExpense(deleteTarget.id);
    showToast(`Deleted ${deleteTarget.category} expense.`, 'info');
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'category',
      header: 'Category',
      render: (e) => (
        <Badge tone={CATEGORY_TONE[e.category] || 'neutral'} dot>
          {e.category}
        </Badge>
      ),
    },
    {
      key: 'note',
      header: 'Note',
      render: (e) => (
        <span className="text-slate-700 dark:text-slate-200">
          {e.note || '—'}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (e) => (
        <span className="inline-flex items-center gap-1.5 tabular-nums text-slate-600 dark:text-slate-300">
          <Calendar className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
          {formatDateDDMMYYYY(e.date)}
        </span>
      ),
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
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (e) => (
        <div className="inline-flex items-center gap-1.5 transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100">
          <Button variant="secondary" size="sm" onClick={() => openEditModal(e)}>
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
            Edit
          </Button>
          <button
            type="button"
            onClick={() => setDeleteTarget(e)}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-500"
            title="Delete expense"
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
        title="Expenses Tracker"
        subtitle="Monitor studio rent, utilities, payroll, equipment, and monthly operating costs."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Add Expense
          </Button>
        }
      />

      {/* Monthly Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5" gradientBorder animate>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              This Month&apos;s Total
            </span>
            <Wallet className="h-4 w-4 text-[#FF6B2C]" strokeWidth={1.5} />
          </div>
          <p className="font-heading mt-3 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatINR(monthlyTotals.total)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {monthlyTotals.count} entries this month
          </p>
        </Card>

        {['Rent', 'Salary', 'Equipment'].map((cat, idx) => (
          <Card key={cat} className="p-5" animate delay={0.05 * (idx + 1)}>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {cat} (This Month)
            </span>
            <p className="font-heading mt-3 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatINR(monthlyTotals.byCategory[cat] || 0)}
            </p>
          </Card>
        ))}
      </div>

      {/* Filter & Table */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', ...CATEGORIES].map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={categoryFilter === cat ? 'primary' : 'secondary'}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No expenses found"
          description="Add your first expense entry to track monthly gym costs."
        />
      ) : (
        <DataTable columns={columns} data={filteredExpenses} />
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExpense ? 'Edit Expense' : 'Add Expense'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingSelect
            label="Category *"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            error={errors.category}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FloatingSelect>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="Amount (₹) *"
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              error={errors.amount}
            />
            <FloatingInput
              label="Date *"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              error={errors.date}
            />
          </div>

          <FloatingInput
            label="Note"
            type="text"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingExpense ? 'Save Changes' : 'Add Expense'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Expense"
        message={
          deleteTarget
            ? `Are you sure you want to delete this ${deleteTarget.category} expense (${formatINR(deleteTarget.amount)})?`
            : ''
        }
      />
    </div>
  );
}
