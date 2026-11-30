import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Flame,
  Snowflake,
  Phone,
  Mail,
  ShieldAlert,
  Save,
  IndianRupee,
  Calendar,
  Trash2,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import {
  addDaysISO,
  formatDateDDMMYYYY,
  getDaysRemaining,
  getMemberEffectiveStatus,
  getTodayISO,
} from '../utils/dateUtils';
import { formatINR } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';
import { FloatingInput, FloatingTextarea } from '../components/ui/FloatingField';
import { EmptyState } from '../components/ui/EmptyState';

function compressImageToBase64(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function computeAttendanceStreak(records, todayISO) {
  if (!records.length) return 0;
  const dateSet = new Set(records.map((r) => r.date));
  let cursor = dateSet.has(todayISO) ? todayISO : addDaysISO(todayISO, -1);
  let streak = 0;
  while (dateSet.has(cursor)) {
    streak++;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function MemberProfilePage() {
  const { id } = useParams();
  const {
    members,
    plans,
    attendance,
    payments,
    updateMemberProfile,
    freezeMembership,
    unfreezeMembership,
  } = useGym();
  const { showToast } = useToast();

  const fileInputRef = useRef(null);
  const member = members.find((m) => m.id === id);

  const [freezeOpen, setFreezeOpen] = useState(false);
  const [freezeDays, setFreezeDays] = useState('7');
  const [emergencyName, setEmergencyName] = useState(
    member?.emergencyContactName || ''
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    member?.emergencyContactPhone || ''
  );
  const [notes, setNotes] = useState(member?.notes || '');

  const today = getTodayISO();

  const memberAttendance = useMemo(() => {
    if (!member) return [];
    return attendance
      .filter((a) => a.memberId === member.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, member]);

  const memberPayments = useMemo(() => {
    if (!member) return [];
    return payments
      .filter((p) => p.memberId === member.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [payments, member]);

  if (!member) {
    return (
      <div className="space-y-6">
        <Link to="/members">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Members
          </Button>
        </Link>
        <EmptyState
          title="Member not found"
          description="This member may have been deleted."
        />
      </div>
    );
  }

  const plan = plans.find((p) => p.id === member.planId);
  const status = getMemberEffectiveStatus(member, today);
  const daysLeft = Math.max(0, getDaysRemaining(member.expiryDate, today));
  const totalDays = Math.max(1, plan?.durationDays || 30);
  const progressPct = Math.min(100, Math.max(0, (daysLeft / totalDays) * 100));
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (progressPct / 100) * ringCircumference;

  const streak = computeAttendanceStreak(memberAttendance, today);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }
    try {
      const base64 = await compressImageToBase64(file);
      updateMemberProfile(member.id, { photoBase64: base64 });
      showToast('Profile photo updated.');
    } catch {
      showToast('Could not process the selected image.', 'error');
    }
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    updateMemberProfile(member.id, {
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      notes: notes.trim(),
    });
    showToast('Saved emergency contact and notes.');
  };

  const handleFreeze = (e) => {
    e.preventDefault();
    const days = Number(freezeDays);
    if (!days || days <= 0) {
      showToast('Enter a valid number of days (> 0).', 'error');
      return;
    }
    const res = freezeMembership(member.id, days);
    if (res.ok) {
      showToast(
        `Membership frozen for ${days} days. New expiry: ${formatDateDDMMYYYY(res.newExpiry)}.`
      );
    }
    setFreezeOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/members">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to Members
          </Button>
        </Link>
      </div>

      <PageHeader
        title={member.name}
        subtitle={`${member.memberCode} · ${plan?.name || 'Custom Plan'}`}
        actions={
          status === 'Frozen' ? (
            <Button
              variant="secondary"
              onClick={() => {
                unfreezeMembership(member.id);
                showToast(`${member.name}'s membership has been unfrozen.`);
              }}
            >
              <Snowflake className="h-4 w-4 text-sky-400" strokeWidth={1.5} />
              Unfreeze Membership
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setFreezeOpen(true)}>
              <Snowflake className="h-4 w-4 text-sky-400" strokeWidth={1.5} />
              Freeze Membership
            </Button>
          )
        }
      />

      {/* Top Grid: Profile + Photo | Plan Progress Ring | Attendance Streak */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6" gradientBorder animate>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar
                name={member.name}
                src={member.photoBase64}
                size="xl"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#C6FF3D] text-black shadow-md transition-transform hover:scale-105"
                title="Upload photo"
                aria-label="Upload member photo"
              >
                <Camera className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <StatusBadge status={status} />
              {status === 'Frozen' && member.frozenUntil && (
                <p className="mt-1 text-xs font-medium text-sky-400">
                  Frozen until {formatDateDDMMYYYY(member.frozenUntil)}
                </p>
              )}
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums dark:text-slate-300">
                <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                {member.phone}
              </p>
              {member.email && (
                <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  {member.email}
                </p>
              )}
            </div>
          </div>

          {member.photoBase64 && (
            <button
              type="button"
              onClick={() => {
                updateMemberProfile(member.id, { photoBase64: '' });
                showToast('Profile photo removed.', 'info');
              }}
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Remove photo
            </button>
          )}
        </Card>

        {/* Plan Progress Ring */}
        <Card className="flex items-center gap-5 p-6" animate delay={0.05}>
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 110 110">
              <circle
                cx="55"
                cy="55"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200 dark:text-white/10"
              />
              <circle
                cx="55"
                cy="55"
                r={ringRadius}
                fill="none"
                stroke={
                  status === 'Frozen'
                    ? '#38BDF8'
                    : status === 'Expired'
                      ? '#F43F5E'
                      : '#C6FF3D'
                }
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-heading block text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {daysLeft}
              </span>
              <span className="text-[10px] font-medium uppercase text-slate-500 dark:text-slate-400">
                days left
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="font-heading text-sm font-semibold text-slate-900 dark:text-white">
              {plan?.name || 'Membership'}
            </p>
            <p className="text-slate-500 tabular-nums dark:text-slate-400">
              Start: {formatDateDDMMYYYY(member.startDate)}
            </p>
            <p className="font-medium text-slate-700 tabular-nums dark:text-slate-200">
              Expiry: {formatDateDDMMYYYY(member.expiryDate)}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {member.amountPaid > 0 && (
                <Badge tone="emerald">Paid: {formatINR(member.amountPaid)}</Badge>
              )}
              {member.pendingDue > 0 && (
                <Badge tone="amber">Balance Due: {formatINR(member.pendingDue)}</Badge>
              )}
            </div>
          </div>
        </Card>

        {/* Attendance Streak */}
        <Card className="flex flex-col justify-between p-6" animate delay={0.1}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Attendance Streak
            </span>
            <Flame className="h-5 w-5 text-[#FF6B2C]" strokeWidth={1.5} />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-4xl font-bold tabular-nums text-slate-900 dark:text-[#C6FF3D]">
              {streak}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {streak === 1 ? 'day' : 'days'} streak
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />
              {memberAttendance.length} total visits
            </span>
            {memberAttendance[0] && (
              <span className="tabular-nums">
                Last: {formatDateDDMMYYYY(memberAttendance[0].date)}
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* Bottom Grid: Emergency Contact & Notes | Payment History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6" animate delay={0.15}>
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#FF6B2C]" strokeWidth={1.5} />
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
              Emergency Contact & Notes
            </h3>
          </div>

          <form onSubmit={handleSaveDetails} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FloatingInput
                label="Emergency Contact Name"
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
              />
              <FloatingInput
                label="Emergency Contact Phone"
                type="tel"
                maxLength={10}
                value={emergencyPhone}
                onChange={(e) =>
                  setEmergencyPhone(e.target.value.replace(/\D/g, ''))
                }
              />
            </div>

            <FloatingTextarea
              label="Member Notes (Injuries, Goals, Preferences)"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex justify-end">
              <Button type="submit">
                <Save className="h-4 w-4" strokeWidth={1.5} />
                Save Profile Notes
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6" animate delay={0.2}>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IndianRupee
                className="h-5 w-5 text-lime-600 dark:text-[#C6FF3D]"
                strokeWidth={1.5}
              />
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Payment History
              </h3>
            </div>
            <Badge>{memberPayments.length} records</Badge>
          </div>

          {memberPayments.length === 0 ? (
            <EmptyState
              icon={IndianRupee}
              title="No payments recorded"
              description="Payments recorded for this member will appear here."
            />
          ) : (
            <div className="max-h-72 divide-y divide-slate-200/70 overflow-y-auto dark:divide-white/[0.06]">
              {memberPayments.map((p) => (
                <Link
                  key={p.id}
                  to={`/invoices/${p.id}`}
                  className="flex items-center justify-between rounded-xl px-2 py-3 text-sm transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.04]"
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {p.type} ·{' '}
                      <span className="font-mono text-xs text-lime-700 dark:text-[#C6FF3D]">
                        {p.invoiceNo || p.receiptNo}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatDateDDMMYYYY(p.date)} · {p.mode}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-lime-700 dark:text-[#C6FF3D]">
                    {formatINR(p.amount)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Freeze Modal */}
      <Modal
        isOpen={freezeOpen}
        onClose={() => setFreezeOpen(false)}
        title="Freeze Membership"
        subtitle={`Pause ${member.name}'s membership and extend expiry date.`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleFreeze} className="space-y-4">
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
              Current Expiry: {formatDateDDMMYYYY(member.expiryDate)} → New Expiry:{' '}
              <strong className="tabular-nums">
                {formatDateDDMMYYYY(
                  addDaysISO(member.expiryDate, Number(freezeDays))
                )}
              </strong>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setFreezeOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Snowflake className="h-4 w-4" strokeWidth={1.5} />
              Freeze Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
