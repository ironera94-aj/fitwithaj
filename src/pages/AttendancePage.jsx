import { useEffect, useMemo, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Search,
  UserCheck,
  AlertOctagon,
  Clock,
  History,
  ClipboardCheck,
  QrCode,
  CheckCircle2,
  XCircle,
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

function playBeep(success = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = success ? 'sine' : 'sawtooth';
    osc.frequency.value = success ? 880 : 220;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignore audio context errors
  }
}

export function AttendancePage() {
  const { members, plans, attendance, isLoading, checkInMember } = useGym();
  const { showToast } = useToast();

  const [mode, setMode] = useState('search'); // 'search' | 'scan'
  const [query, setQuery] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [blockedWarning, setBlockedWarning] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [scanResult, setScanResult] = useState(null); // { ok, name, message }
  const [cameraError, setCameraError] = useState('');

  const lastScanRef = useRef({ text: '', time: 0 });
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

  const processQrPayload = (rawText) => {
    const now = Date.now();
    if (
      lastScanRef.current.text === rawText &&
      now - lastScanRef.current.time < 2500
    ) {
      return;
    }
    lastScanRef.current = { text: rawText, time: now };

    const cleaned = (rawText || '').trim();
    const code = cleaned.startsWith('FITWITHAJ:MEMBER:')
      ? cleaned.replace('FITWITHAJ:MEMBER:', '').trim()
      : cleaned;

    const matched = members.find(
      (m) =>
        m.memberCode.toLowerCase() === code.toLowerCase() || m.id === code
    );

    if (!matched) {
      playBeep(false);
      setScanResult({
        ok: false,
        title: 'Member not found',
        message: `No member matched QR "${code}".`,
      });
      return;
    }

    const res = checkInMember(matched.id);
    if (!res.ok) {
      playBeep(false);
      const status = getMemberEffectiveStatus(matched, today);
      setScanResult({
        ok: false,
        title:
          status === 'Expired'
            ? 'Membership expired'
            : status === 'Frozen'
              ? 'Membership frozen'
              : 'Check-in blocked',
        message: res.error,
      });
      return;
    }

    playBeep(true);
    setScanResult({
      ok: true,
      title: `Welcome, ${matched.name}`,
      message: `${matched.memberCode} · Checked in at ${res.record.checkInTime}`,
    });
    setSelectedMemberId(matched.id);
  };

  useEffect(() => {
    if (mode !== 'scan') return;

    let isMounted = true;
    const scanner = new Html5Qrcode('qr-reader-region');

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (isMounted) processQrPayload(decodedText);
        },
        () => {}
      )
      .catch(() => {
        if (isMounted) {
          setCameraError(
            'Camera unavailable or permission denied. You can still test QR check-in using the code input below.'
          );
        }
      });

    return () => {
      isMounted = false;
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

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
        subtitle={`Quick search or QR camera check-in for ${formatDateDDMMYYYY(today)}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={mode === 'search' ? 'primary' : 'secondary'}
              onClick={() => {
                setMode('search');
                setScanResult(null);
              }}
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
              Quick Search
            </Button>
            <Button
              size="sm"
              variant={mode === 'scan' ? 'primary' : 'secondary'}
              onClick={() => {
                setMode('scan');
                setCameraError('');
                setScanResult(null);
              }}
            >
              <QrCode className="h-4 w-4" strokeWidth={1.5} />
              Scan Check-In
            </Button>
          </div>
        }
      />

      {mode === 'scan' ? (
        <Card className="p-6" gradientBorder>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                QR Camera Scanner
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Hold a member&apos;s ID card QR code in front of the camera.
              </p>

              <div
                id="qr-reader-region"
                className="mt-4 min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-black/90 dark:border-white/10"
              />

              {cameraError && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  {cameraError}
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!manualCode.trim()) return;
                  processQrPayload(manualCode);
                  setManualCode('');
                }}
                className="mt-4 flex gap-2"
              >
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Fallback: enter Member ID (e.g. GYM-1001)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
                />
                <Button type="submit" size="sm">
                  Simulate Scan
                </Button>
              </form>
            </div>

            {/* Big Green / Red Status Screen */}
            <div className="flex items-center justify-center">
              {scanResult ? (
                <div
                  className={`flex w-full flex-col items-center justify-center rounded-2xl border p-8 text-center ${
                    scanResult.ok
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  {scanResult.ok ? (
                    <CheckCircle2 className="h-16 w-16 text-emerald-500" strokeWidth={1.5} />
                  ) : (
                    <XCircle className="h-16 w-16 text-rose-500" strokeWidth={1.5} />
                  )}
                  <h4 className="font-heading mt-4 text-2xl font-bold">
                    {scanResult.title}
                  </h4>
                  <p className="mt-2 text-sm opacity-90">{scanResult.message}</p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setScanResult(null)}
                    className="mt-6"
                  >
                    Ready for Next Scan
                  </Button>
                </div>
              ) : (
                <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 p-10 text-center dark:border-white/15">
                  <QrCode className="h-12 w-12 text-slate-400" strokeWidth={1.5} />
                  <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                    Waiting for QR scan...
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Plays a chime and displays Welcome or Expired status.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      ) : (
        /* Quick Search Check-In Card */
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
      )}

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
              description="Use quick search or scan mode above to check in arriving members."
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
                      <Avatar name={member.name} src={member.photoBase64} size="sm" />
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
