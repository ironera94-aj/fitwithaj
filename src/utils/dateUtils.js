/**
 * Date utilities for IronPulse Gym.
 * Internal storage uses ISO YYYY-MM-DD strings; UI displays DD/MM/YYYY.
 */

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateDDMMYYYY(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

function parseISOToUTC(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDaysISO(isoDate, days) {
  if (!isoDate) return '';
  const utc = parseISOToUTC(isoDate);
  const next = new Date(utc + days * 86400000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateExpiryDate(startDateISO, durationDays) {
  if (!startDateISO || !durationDays) return '';
  return addDaysISO(startDateISO, Number(durationDays));
}

export function getDaysRemaining(expiryDateISO, todayISO = getTodayISO()) {
  if (!expiryDateISO) return -999;
  const diffMs = parseISOToUTC(expiryDateISO) - parseISOToUTC(todayISO);
  return Math.round(diffMs / 86400000);
}

/**
 * Returns 'Active' | 'Expiring Soon' | 'Expired'
 */
export function getMemberStatus(expiryDateISO, todayISO = getTodayISO()) {
  const days = getDaysRemaining(expiryDateISO, todayISO);
  if (days < 0) return 'Expired';
  if (days <= 7) return 'Expiring Soon';
  return 'Active';
}

/**
 * Returns 'Frozen' | 'Active' | 'Expiring Soon' | 'Expired'
 */
export function getMemberEffectiveStatus(member, todayISO = getTodayISO()) {
  if (!member) return 'Expired';
  if (member.frozenUntil && todayISO <= member.frozenUntil) {
    return 'Frozen';
  }
  return getMemberStatus(member.expiryDate, todayISO);
}

export function getLastNDaysISO(n, endDateISO = getTodayISO()) {
  const result = [];
  for (let i = n - 1; i >= 0; i--) {
    result.push(addDaysISO(endDateISO, -i));
  }
  return result;
}

export function getShortDayLabel(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
}

export function isSameMonthISO(dateISO, referenceISO = getTodayISO()) {
  if (!dateISO || !referenceISO) return false;
  return dateISO.slice(0, 7) === referenceISO.slice(0, 7);
}
