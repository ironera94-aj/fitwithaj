import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Copy,
  RefreshCw,
  RotateCcw,
  CheckSquare,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  formatDateDDMMYYYY,
  getDaysRemaining,
  getTodayISO,
} from '../utils/dateUtils';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { FloatingTextarea } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';

const DEFAULT_TEMPLATE =
  'Hi {name}, your {plan} membership at FitWithAj is expiring on {expiry}. Renew now to keep your fitness streak going!';

export function RenewalCenterPage() {
  const { members, plans } = useGym();
  const { showToast } = useToast();

  const [windowDays, setWindowDays] = useState(7);
  const [selectedIds, setSelectedIds] = useState([]);
  const [template, setTemplate] = useLocalStorage(
    'fitwithaj_wa_template',
    DEFAULT_TEMPLATE
  );

  const today = getTodayISO();

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [plans]);

  const membersWithDays = useMemo(() => {
    return members.map((m) => ({
      ...m,
      daysLeft: getDaysRemaining(m.expiryDate, today),
      planName: planMap[m.planId]?.name || 'Membership',
    }));
  }, [members, planMap, today]);

  const counts = useMemo(() => {
    return {
      7: membersWithDays.filter((m) => m.daysLeft >= 0 && m.daysLeft <= 7).length,
      15: membersWithDays.filter((m) => m.daysLeft >= 0 && m.daysLeft <= 15).length,
      30: membersWithDays.filter((m) => m.daysLeft >= 0 && m.daysLeft <= 30).length,
    };
  }, [membersWithDays]);

  const filteredMembers = useMemo(() => {
    return membersWithDays
      .filter((m) => m.daysLeft >= 0 && m.daysLeft <= windowDays)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [membersWithDays, windowDays]);

  const formatMessage = (member) => {
    return template
      .replace(/\{name\}/g, member.name)
      .replace(/\{plan\}/g, member.planName)
      .replace(/\{expiry\}/g, formatDateDDMMYYYY(member.expiryDate));
  };

  const getWhatsAppUrl = (member) => {
    const cleanPhone = member.phone.replace(/\D/g, '');
    const formattedPhone =
      cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      formatMessage(member)
    )}`;
  };

  const allSelected =
    filteredMembers.length > 0 &&
    filteredMembers.every((m) => selectedIds.includes(m.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredMembers.map((m) => m.id));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkCopy = async () => {
    const targets = filteredMembers.filter((m) => selectedIds.includes(m.id));
    if (targets.length === 0) {
      showToast('Select at least one member first.', 'error');
      return;
    }
    const text = targets
      .map((m) => `${m.name} (${m.phone}):\n${formatMessage(m)}`)
      .join('\n\n---\n\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${targets.length} reminder message(s) to clipboard.`);
    } catch {
      showToast('Clipboard access failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Renewal Center"
        subtitle="Track upcoming expiries across 7, 15, and 30-day windows and send personalized WhatsApp reminders."
        actions={
          <Button
            variant="secondary"
            onClick={handleBulkCopy}
            disabled={selectedIds.length === 0}
          >
            <Copy className="h-4 w-4" strokeWidth={1.5} />
            Copy Selected ({selectedIds.length})
          </Button>
        }
      />

      {/* Editable Message Template */}
      <Card className="p-6" gradientBorder animate>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
              WhatsApp Reminder Template
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Supported placeholders:{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] dark:bg-white/10">
                {'{name}'}
              </code>{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] dark:bg-white/10">
                {'{plan}'}
              </code>{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] dark:bg-white/10">
                {'{expiry}'}
              </code>
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTemplate(DEFAULT_TEMPLATE);
              showToast('Reset template to default.', 'info');
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Reset Template
          </Button>
        </div>

        <FloatingTextarea
          label="Message Template"
          rows={3}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
        />

        {filteredMembers[0] && (
          <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
            <span className="font-semibold">Live Preview: </span>
            {formatMessage(filteredMembers[0])}
          </div>
        )}
      </Card>

      {/* Filter Tabs + Bulk Select */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[7, 15, 30].map((days) => (
            <Button
              key={days}
              size="sm"
              variant={windowDays === days ? 'primary' : 'secondary'}
              onClick={() => {
                setWindowDays(days);
                setSelectedIds([]);
              }}
            >
              Expiring in {days} Days ({counts[days]})
            </Button>
          ))}
        </div>

        {filteredMembers.length > 0 && (
          <Button variant="secondary" size="sm" onClick={toggleSelectAll}>
            <CheckSquare className="h-4 w-4" strokeWidth={1.5} />
            {allSelected ? 'Deselect All' : 'Select All'}
          </Button>
        )}
      </div>

      {/* Members List */}
      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={RefreshCw}
          title={`No memberships expiring in ${windowDays} days`}
          description="Try switching to a wider renewal window."
        />
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((member) => {
            const isChecked = selectedIds.includes(member.id);
            return (
              <Card
                key={member.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOne(member.id)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#C6FF3D]"
                    aria-label={`Select ${member.name}`}
                  />
                  <Avatar
                    name={member.name}
                    src={member.photoBase64}
                    tone="orange"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/members/${member.id}`}
                        className="font-semibold text-slate-900 hover:text-lime-700 dark:text-white dark:hover:text-[#C6FF3D]"
                      >
                        {member.name}
                      </Link>
                      <Badge tone={member.daysLeft <= 7 ? 'amber' : 'neutral'}>
                        {member.daysLeft === 0
                          ? 'Expires Today'
                          : `${member.daysLeft}d left`}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {member.planName} · Expires{' '}
                      {formatDateDDMMYYYY(member.expiryDate)} · {member.phone}
                    </p>
                  </div>
                </div>

                <a
                  href={getWhatsAppUrl(member)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/30 transition-colors hover:bg-emerald-500 hover:text-white dark:text-emerald-300"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                  Send WhatsApp
                </a>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
