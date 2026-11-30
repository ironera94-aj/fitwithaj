import { useMemo, useState } from 'react';
import {
  Search,
  UserCheck,
  AlertOctagon,
  Clock,
  History,
  ClipboardCheck,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  formatDateDDMMYYYY,
  getMemberEffectiveStatus,
  getTodayISO,
} from '../utils/dateUtils';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

export function AttendancePage() {
  const { members, plans, attendance, isLoading, checkInMember } = useGym();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [blockedWarning, setBlockedWarning] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');

  const today = getTodayISO();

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

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.memberCode || '').toLowerCase().includes(q) ||
          m.phone.includes(q)
      )
      .slice(0, 6);
  }, [members, query]);

  const todaysAttendance = useMemo(() => {
    return attendance.filter((a) => a.date === today);
  }, [attendance, today]);

  const checkedInTodaySet = useMemo(() => {
    return new Set(todaysAttendance.map((a) => a.memberId));
  }, [todaysAttendance]);

  const memberHistory = useMemo(() => {
    if (!selectedMemberId) return [];
    return attendance
      .filter((a) => a.memberId === selectedMemberId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, selectedMemberId]);

  if (isLoading) return <LoadingSkeleton rows={5} />;

  const handleCheckIn = (member) => {
    setBlockedWarning('');
    const result = checkInMember(member.id);
    if (!result.ok) {
      setBlockedWarning(result.error);
      showToast(result.error, 'error');
      return;
    }
    showToast(`${member.name} checked in at ${result.record.checkInTime}.`);
    setQuery('');
    setSelectedMemberId(member.id);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance & Check-In"
        subtitle={`Quick member check-in for ${formatDateDDMMYYYY(today)}. Expired memberships are automatically blocked.`}
      />

      {/* Quick Check-In Card */}
      <Card className="p-6" gradientBorder>
        <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Quick Check-In (Search Name, ID, or Phone)
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setBlockedWarning('');
            }}
            placeholder="Type member name (e.g. Aarav) or ID (e.g. GYM-1001)..."
            className="w-full rounded-xl border border-slate-200 bg-white/80 py-3 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-[#C6FF3D] focus:ring-2 focus:ring-[#C6FF3D]/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
          />
        </div>

        {blockedWarning && (
          <div className="mt-3 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
            <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" strokeWidth={1.5} />
            <div>
              <p className="font-semibold">Check-in Blocked</p>
              <p className="mt-0.5 text-xs sm:text-sm">{blockedWarning}</p>
            </div>
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="mt-3 divide-y divide-slate-200/70 overflow-hidden rounded-xl border border-slate-200/80 dark:divide-white/[0.06] dark:border-white/10">
            {searchResults.map((member) => {
              const status = getMemberEffectiveStatus(member);
              const isBlocked = status === 'Expired' || status === 'Frozen';
              const alreadyIn = checkedInTodaySet.has(member.id);

              return (
                <div
                  key={member.id}
                  className="flex flex-col justify-between gap-3 bg-white/70 px-4 py-3 sm:flex-row sm:items-center dark:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={member.name} src={member.photoBase64} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {member.name}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {member.memberCode}
                        </span>
                        <StatusBadge status={status} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        Plan: {planMap[member.planId]?.name || '—'} · Expires:{' '}
                        {formatDateDDMMYYYY(member.expiryDate)}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant={
                      alreadyIn
                        ? 'secondary'
                        : isBlocked
                          ? 'destructive'
                          : 'primary'
                    }
                    disabled={alreadyIn}
                    onClick={() => handleCheckIn(member)}
                  >
                    <UserCheck className="h-4 w-4" strokeWidth={1.5} />
                    {alreadyIn
                      ? 'Checked In Today'
                      : status === 'Frozen'
                        ? 'Frozen (Blocked)'
                        : status === 'Expired'
                          ? 'Expired (Blocked)'
                          : 'Check In'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Two-Column View */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6" animate delay={0.1}>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheck
                className="h-5 w-5 text-lime-600 dark:text-[#C6FF3D]"
                strokeWidth={1.5}
              />
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Today&apos;s Check-Ins
              </h3>
            </div>
            <Badge tone="lime">{todaysAttendance.length} total</Badge>
          </div>

          {todaysAttendance.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="No check-ins yet today"
              description="Use the quick search bar above to check in arriving members."
            />
          ) : (
            <div className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
              {todaysAttendance.map((record) => {
                const member = memberMap[record.memberId];
                if (!member) return null;
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => setSelectedMemberId(member.id)}
                    className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={member.name} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {member.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {member.memberCode} ·{' '}
                          {planMap[member.planId]?.name || '—'}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {record.checkInTime}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-6" animate delay={0.15}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <History
                className="h-5 w-5 text-lime-600 dark:text-[#C6FF3D]"
                strokeWidth={1.5}
              />
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Member History
              </h3>
            </div>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-slate-200"
            >
              <option value="">Select a member...</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.memberCode})
                </option>
              ))}
            </select>
          </div>

          {!selectedMemberId ? (
            <EmptyState
              icon={History}
              title="Select a member"
              description="Choose a member from the dropdown or click someone in today's list to view their visit history."
            />
          ) : memberHistory.length === 0 ? (
            <EmptyState
              icon={History}
              title="No attendance records"
              description="This member has not checked in during the recorded period."
            />
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                Showing {memberHistory.length} recorded{' '}
                {memberHistory.length === 1 ? 'visit' : 'visits'}
              </p>
              <div className="max-h-80 divide-y divide-slate-200/60 overflow-y-auto dark:divide-white/[0.06]">
                {memberHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                      {formatDateDDMMYYYY(item.date)}
                    </span>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {item.checkInTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
