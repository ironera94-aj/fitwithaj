import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGym } from '../context/GymContext';
import { useTranslation } from '../context/LanguageContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/EmptyState';

const ACTION_TONE = {
  Create: 'lime',
  Update: 'amber',
  Delete: 'rose',
  Restore: 'emerald',
};

function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const time = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${dd}/${mm}/${yyyy} · ${time}`;
}

export function AuditLogPage() {
  const { session } = useAuth();
  const { auditLogs } = useGym();
  const { t } = useTranslation();

  const [entityFilter, setEntityFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (entityFilter !== 'All' && log.entity !== entityFilter) return false;
      if (actionFilter !== 'All' && log.action !== actionFilter) return false;
      if (
        q &&
        !log.summary.toLowerCase().includes(q) &&
        !log.actorUsername.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [auditLogs, entityFilter, actionFilter, search]);

  if (session?.role === 'Receptionist') {
    return <Navigate to="/" replace />;
  }

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (log) => (
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {formatTimestamp(log.timestamp)}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (log) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-900 dark:text-white">
            {log.actorUsername}
          </span>
          <Badge>{log.actorRole}</Badge>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <Badge tone={ACTION_TONE[log.action] || 'neutral'} dot>
          {log.action}
        </Badge>
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (log) => <Badge tone="sky">{log.entity}</Badge>,
    },
    {
      key: 'summary',
      header: 'Details',
      render: (log) => (
        <span className="text-slate-700 dark:text-slate-200">
          {log.summary}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={t('audit.title')} subtitle={t('audit.subtitle')} />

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
              placeholder="Search audit details or actor..."
              className="w-full rounded-xl border border-slate-200 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
            >
              <option value="All">All Entities</option>
              <option value="Member">Member</option>
              <option value="Payment">Payment</option>
              <option value="Plan">Plan</option>
            </select>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
            >
              <option value="All">All Actions</option>
              <option value="Create">Create</option>
              <option value="Update">Update</option>
              <option value="Delete">Delete</option>
              <option value="Restore">Restore</option>
            </select>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No audit events yet"
          description="Creating, editing, or deleting members, payments, and plans will be logged here automatically."
        />
      ) : (
        <DataTable columns={columns} data={filtered} />
      )}
    </div>
  );
}
