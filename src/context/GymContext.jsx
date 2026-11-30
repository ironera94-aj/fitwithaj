import { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useAuth } from './AuthContext';
import { createSeedData } from '../data/seedData';
import {
  addDaysISO,
  calculateExpiryDate,
  getMemberEffectiveStatus,
  getTodayISO,
} from '../utils/dateUtils';

const GymContext = createContext(null);

export function GymProvider({ children }) {
  const { session } = useAuth();
  const [seed] = useState(() => createSeedData());
  const [isLoading, setIsLoading] = useState(true);

  const [plans, setPlans] = useLocalStorage('ironpulse_plans', seed.plans);
  const [members, setMembers] = useLocalStorage('ironpulse_members', seed.members);
  const [attendance, setAttendance] = useLocalStorage('ironpulse_attendance', seed.attendance);
  const [payments, setPayments] = useLocalStorage('ironpulse_payments', seed.payments);
  const [trainers, setTrainers] = useLocalStorage('ironpulse_trainers', seed.trainers);
  const [classes, setClasses] = useLocalStorage('ironpulse_classes', seed.classes);
  const [expenses, setExpenses] = useLocalStorage('fitwithaj_expenses', seed.expenses);
  const [gymSettings, setGymSettings] = useLocalStorage('fitwithaj_gym_settings', seed.gymSettings);
  const [enquiries, setEnquiries] = useLocalStorage('fitwithaj_enquiries', seed.enquiries);
  const [offers, setOffers] = useLocalStorage('fitwithaj_offers', seed.offers);
  const [auditLogs, setAuditLogs] = useLocalStorage('fitwithaj_audit_logs', []);

  const logAudit = (action, entity, summary) => {
    const entry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actorUsername: session?.username || 'system',
      actorRole: session?.role || 'System',
      action,
      entity,
      summary,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 500));
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 180);
    return () => clearTimeout(timer);
  }, []);

  // --- Plans CRUD ---
  const addPlan = (planData) => {
    const newPlan = {
      id: `plan-${Date.now()}`,
      name: planData.name.trim(),
      durationDays: Number(planData.durationDays),
      price: Number(planData.price),
      description: planData.description?.trim() || '',
    };
    setPlans((prev) => [...prev, newPlan]);
    logAudit('Create', 'Plan', `Created plan "${newPlan.name}" (₹${newPlan.price})`);
    return newPlan;
  };

  const updatePlan = (id, planData) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              name: planData.name.trim(),
              durationDays: Number(planData.durationDays),
              price: Number(planData.price),
              description: planData.description?.trim() || '',
            }
          : p
      )
    );
    logAudit('Update', 'Plan', `Updated plan "${planData.name.trim()}"`);
  };

  const deletePlan = (id) => {
    const target = plans.find((p) => p.id === id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
    logAudit('Delete', 'Plan', `Deleted plan "${target?.name || id}"`);
  };

  // --- Members CRUD ---
  const addMember = (memberData) => {
    const nextNum =
      members.reduce((max, m) => {
        const num = parseInt((m.memberCode || '').replace(/\D/g, ''), 10);
        return Number.isNaN(num) ? max : Math.max(max, num);
      }, 1000) + 1;

    const newMember = {
      id: `mem-${Date.now()}`,
      memberCode: `GYM-${nextNum}`,
      name: memberData.name.trim(),
      phone: memberData.phone.trim(),
      email: memberData.email?.trim() || '',
      planId: memberData.planId,
      startDate: memberData.startDate,
      expiryDate: memberData.expiryDate,
      pendingDue: Number(memberData.pendingDue) || 0,
    };
    setMembers((prev) => [newMember, ...prev]);
    logAudit('Create', 'Member', `Added member ${newMember.name} (${newMember.memberCode})`);
    return newMember;
  };

  const updateMember = (id, memberData) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              name: memberData.name.trim(),
              phone: memberData.phone.trim(),
              email: memberData.email?.trim() || '',
              planId: memberData.planId,
              startDate: memberData.startDate,
              expiryDate: memberData.expiryDate,
              pendingDue: Number(memberData.pendingDue) || 0,
            }
          : m
      )
    );
    logAudit('Update', 'Member', `Updated member ${memberData.name.trim()}`);
  };

  const updateMemberProfile = (id, patch) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const freezeMembership = (memberId, days) => {
    const numDays = Math.max(1, Number(days) || 0);
    const today = getTodayISO();
    const target = members.find((m) => m.id === memberId);
    if (!target) return { ok: false, error: 'Member not found.' };

    const newExpiry = addDaysISO(target.expiryDate || today, numDays);
    const baseFreezeStart =
      target.frozenUntil && target.frozenUntil >= today
        ? target.frozenUntil
        : today;
    const newFrozenUntil = addDaysISO(baseFreezeStart, numDays);

    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              expiryDate: newExpiry,
              frozenAt: m.frozenAt || today,
              frozenUntil: newFrozenUntil,
              frozenDays: (Number(m.frozenDays) || 0) + numDays,
            }
          : m
      )
    );
    return { ok: true, newExpiry, newFrozenUntil };
  };

  const unfreezeMembership = (memberId) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, frozenUntil: '', frozenAt: '' }
          : m
      )
    );
  };

  const deleteMember = (id) => {
    const target = members.find((m) => m.id === id);
    const attendanceRecords = attendance.filter((a) => a.memberId === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setAttendance((prev) => prev.filter((a) => a.memberId !== id));
    setClasses((prev) =>
      prev.map((c) => ({
        ...c,
        bookedMemberIds: c.bookedMemberIds.filter((mid) => mid !== id),
      }))
    );
    if (target) {
      logAudit('Delete', 'Member', `Deleted member ${target.name} (${target.memberCode})`);
    }
    return target ? { member: target, attendanceRecords } : null;
  };

  const restoreMember = (snapshot) => {
    if (!snapshot?.member) return;
    setMembers((prev) => [snapshot.member, ...prev]);
    if (snapshot.attendanceRecords?.length) {
      setAttendance((prev) => [...snapshot.attendanceRecords, ...prev]);
    }
    logAudit(
      'Restore',
      'Member',
      `Restored member ${snapshot.member.name} (${snapshot.member.memberCode})`
    );
  };

  // --- Attendance ---
  const checkInMember = (memberId) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) {
      return { ok: false, error: 'Member not found.' };
    }

    const status = getMemberEffectiveStatus(member);
    if (status === 'Frozen') {
      return {
        ok: false,
        error: `${member.name}'s membership is currently frozen until ${member.frozenUntil.split('-').reverse().join('/')}. Unfreeze to check in.`,
      };
    }
    if (status === 'Expired') {
      return {
        ok: false,
        error: `${member.name}'s membership expired on ${member.expiryDate.split('-').reverse().join('/')}. Please renew before checking in.`,
      };
    }

    const today = getTodayISO();
    const alreadyCheckedIn = attendance.some(
      (a) => a.memberId === memberId && a.date === today
    );
    if (alreadyCheckedIn) {
      return {
        ok: false,
        error: `${member.name} has already checked in today.`,
      };
    }

    const now = new Date();
    const checkInTime = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).toUpperCase();

    const record = {
      id: `att-${Date.now()}`,
      memberId,
      date: today,
      checkInTime,
    };
    setAttendance((prev) => [record, ...prev]);
    return { ok: true, record, member };
  };

  // --- Payments ---
  const recordPayment = ({ memberId, planId, amount, mode, date, type, notes }) => {
    const nextReceiptNum =
      payments.reduce((max, p) => {
        const num = parseInt((p.receiptNo || '').replace(/\D/g, ''), 10);
        return Number.isNaN(num) ? max : Math.max(max, num);
      }, 1000) + 1;

    const nextInvoiceNum =
      payments.reduce((max, p) => {
        if (p.invoiceNo && /^FWA-\d+$/i.test(p.invoiceNo)) {
          const n = parseInt(p.invoiceNo.replace(/\D/g, ''), 10);
          return Number.isNaN(n) ? max : Math.max(max, n);
        }
        return max;
      }, payments.length) + 1;

    const invoiceNo = `FWA-${String(nextInvoiceNum).padStart(4, '0')}`;
    const paidAmount = Number(amount) || 0;
    const targetMember = members.find((m) => m.id === memberId);
    const selectedPlan = plans.find((p) => p.id === planId);

    let balanceAfter = 0;
    if (type === 'Renewal' && selectedPlan) {
      balanceAfter = Math.max(0, selectedPlan.price - paidAmount);
    } else if (targetMember) {
      balanceAfter = Math.max(0, (Number(targetMember.pendingDue) || 0) - paidAmount);
    }

    const newPayment = {
      id: `pay-${Date.now()}`,
      receiptNo: `REC-${nextReceiptNum}`,
      invoiceNo,
      memberId,
      planId: planId || '',
      amount: paidAmount,
      balanceAfter,
      mode,
      date,
      type,
      notes: notes?.trim() || '',
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Update member expiry, amountPaid, and balanceDue (pendingDue)
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const updated = { ...m };

        if (type === 'Renewal' && selectedPlan) {
          const baseDate =
            m.expiryDate && m.expiryDate >= date ? m.expiryDate : date;
          const newExpiry = calculateExpiryDate(baseDate, selectedPlan.durationDays);
          updated.planId = selectedPlan.id;
          if (!m.expiryDate || m.expiryDate < date) {
            updated.startDate = date;
          }
          updated.expiryDate = newExpiry;
          updated.amountPaid = paidAmount;
          updated.pendingDue = Math.max(0, selectedPlan.price - paidAmount);
        } else {
          updated.amountPaid = (Number(m.amountPaid) || 0) + paidAmount;
          updated.pendingDue = Math.max(0, (Number(m.pendingDue) || 0) - paidAmount);
        }

        return updated;
      })
    );

    logAudit(
      'Create',
      'Payment',
      `Recorded ₹${paidAmount} (${invoiceNo}) for ${targetMember?.name || memberId}`
    );
    return newPayment;
  };

  const deletePayment = (id) => {
    const target = payments.find((p) => p.id === id);
    if (!target) return null;
    setPayments((prev) => prev.filter((p) => p.id !== id));
    logAudit(
      'Delete',
      'Payment',
      `Deleted payment ${target.invoiceNo || target.receiptNo} (₹${target.amount})`
    );
    return { payment: target };
  };

  const restorePayment = (snapshot) => {
    if (!snapshot?.payment) return;
    setPayments((prev) => [snapshot.payment, ...prev]);
    logAudit(
      'Restore',
      'Payment',
      `Restored payment ${snapshot.payment.invoiceNo || snapshot.payment.receiptNo}`
    );
  };

  // --- Expenses ---
  const addExpense = (expenseData) => {
    const newExpense = {
      id: `exp-${Date.now()}`,
      category: expenseData.category,
      amount: Number(expenseData.amount),
      date: expenseData.date,
      note: expenseData.note?.trim() || '',
    };
    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  };

  const updateExpense = (id, expenseData) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              category: expenseData.category,
              amount: Number(expenseData.amount),
              date: expenseData.date,
              note: expenseData.note?.trim() || '',
            }
          : e
      )
    );
  };

  const deleteExpense = (id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const updateGymSettings = (nextSettings) => {
    setGymSettings((prev) => ({ ...prev, ...nextSettings }));
  };

  // --- Progress Logs ---
  const addMemberProgress = (memberId, entry) => {
    const newEntry = {
      id: `prog-${Date.now()}`,
      date: entry.date,
      weightKg: Number(entry.weightKg) || 0,
      heightCm: Number(entry.heightCm) || 0,
      bodyFatPct: entry.bodyFatPct ? Number(entry.bodyFatPct) : null,
      chestCm: entry.chestCm ? Number(entry.chestCm) : null,
      waistCm: entry.waistCm ? Number(entry.waistCm) : null,
      armCm: entry.armCm ? Number(entry.armCm) : null,
    };
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              heightCm: newEntry.heightCm || m.heightCm || 170,
              progressLogs: [...(m.progressLogs || []), newEntry].sort((a, b) =>
                a.date.localeCompare(b.date)
              ),
            }
          : m
      )
    );
    return newEntry;
  };

  // --- Enquiries (Leads) ---
  const addEnquiry = (data) => {
    const newEnq = {
      id: `enq-${Date.now()}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      interestedPlanId: data.interestedPlanId || '',
      source: data.source || 'Walk-in',
      followUpDate: data.followUpDate,
      status: data.status || 'New',
      notes: data.notes?.trim() || '',
    };
    setEnquiries((prev) => [newEnq, ...prev]);
    return newEnq;
  };

  const updateEnquiry = (id, patch) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );
  };

  const deleteEnquiry = (id) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  // --- Offers / Coupons ---
  const addOffer = (data) => {
    const newOffer = {
      id: `off-${Date.now()}`,
      code: data.code.trim().toUpperCase(),
      discountType: data.discountType || 'percent',
      discountValue: Number(data.discountValue),
      validFrom: data.validFrom,
      validTo: data.validTo,
      usageLimit: Number(data.usageLimit) || 1,
      usedCount: 0,
    };
    setOffers((prev) => [newOffer, ...prev]);
    return newOffer;
  };

  const updateOffer = (id, data) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              code: data.code.trim().toUpperCase(),
              discountType: data.discountType,
              discountValue: Number(data.discountValue),
              validFrom: data.validFrom,
              validTo: data.validTo,
              usageLimit: Number(data.usageLimit) || 1,
            }
          : o
      )
    );
  };

  const deleteOffer = (id) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
  };

  const validateOffer = (code, dateISO = getTodayISO()) => {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return { ok: false, error: 'Enter a coupon code.' };
    const offer = offers.find((o) => o.code.toUpperCase() === clean);
    if (!offer) return { ok: false, error: 'Coupon code not found.' };
    if (offer.validFrom && dateISO < offer.validFrom) {
      return { ok: false, error: 'Coupon is not active yet.' };
    }
    if (offer.validTo && dateISO > offer.validTo) {
      return { ok: false, error: 'Coupon has expired.' };
    }
    if ((Number(offer.usedCount) || 0) >= (Number(offer.usageLimit) || 0)) {
      return { ok: false, error: 'Coupon usage limit reached.' };
    }
    return { ok: true, offer };
  };

  const incrementOfferUsage = (code) => {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return;
    setOffers((prev) =>
      prev.map((o) =>
        o.code.toUpperCase() === clean
          ? { ...o, usedCount: (Number(o.usedCount) || 0) + 1 }
          : o
      )
    );
  };

  // --- Trainers & Classes ---
  const bookClass = (classId, memberId) => {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) return { ok: false, error: 'Class not found.' };
    if (cls.bookedMemberIds.includes(memberId)) {
      return { ok: false, error: 'Member is already booked in this class.' };
    }
    if (cls.bookedMemberIds.length >= cls.capacity) {
      return { ok: false, error: 'Class is at full capacity. No spots remaining.' };
    }
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? { ...c, bookedMemberIds: [...c.bookedMemberIds, memberId] }
          : c
      )
    );
    return { ok: true };
  };

  const cancelClassBooking = (classId, memberId) => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              bookedMemberIds: c.bookedMemberIds.filter((id) => id !== memberId),
            }
          : c
      )
    );
  };

  const resetDemoData = () => {
    const fresh = createSeedData();
    setPlans(fresh.plans);
    setMembers(fresh.members);
    setAttendance(fresh.attendance);
    setPayments(fresh.payments);
    setTrainers(fresh.trainers);
    setClasses(fresh.classes);
    setExpenses(fresh.expenses);
    setGymSettings(fresh.gymSettings);
    setEnquiries(fresh.enquiries);
    setOffers(fresh.offers);
  };

  const exportAllData = () => ({
    app: 'FitWithAj',
    version: 3,
    exportedAt: new Date().toISOString(),
    data: {
      plans,
      members,
      attendance,
      payments,
      trainers,
      classes,
      expenses,
      gymSettings,
      enquiries,
      offers,
    },
  });

  const importAllData = (payload) => {
    const data = payload?.data || payload;
    const requiredKeys = [
      'plans',
      'members',
      'attendance',
      'payments',
      'trainers',
      'classes',
    ];
    for (const key of requiredKeys) {
      if (!data || !Array.isArray(data[key])) {
        return {
          ok: false,
          error: `Invalid backup file: missing or malformed "${key}" list.`,
        };
      }
    }
    setPlans(data.plans);
    setMembers(data.members);
    setAttendance(data.attendance);
    setPayments(data.payments);
    setTrainers(data.trainers);
    setClasses(data.classes);
    if (Array.isArray(data.expenses)) setExpenses(data.expenses);
    if (Array.isArray(data.enquiries)) setEnquiries(data.enquiries);
    if (Array.isArray(data.offers)) setOffers(data.offers);
    if (data.gymSettings && typeof data.gymSettings === 'object') {
      setGymSettings(data.gymSettings);
    }
    return { ok: true };
  };

  return (
    <GymContext.Provider
      value={{
        isLoading,
        plans,
        members,
        attendance,
        payments,
        trainers,
        classes,
        expenses,
        gymSettings,
        enquiries,
        offers,
        auditLogs,
        addPlan,
        updatePlan,
        deletePlan,
        addMember,
        updateMember,
        updateMemberProfile,
        addMemberProgress,
        freezeMembership,
        unfreezeMembership,
        deleteMember,
        restoreMember,
        checkInMember,
        recordPayment,
        deletePayment,
        restorePayment,
        addExpense,
        updateExpense,
        deleteExpense,
        updateGymSettings,
        addEnquiry,
        updateEnquiry,
        deleteEnquiry,
        addOffer,
        updateOffer,
        deleteOffer,
        validateOffer,
        incrementOfferUsage,
        bookClass,
        cancelClassBooking,
        resetDemoData,
        exportAllData,
        importAllData,
        setTrainers,
        setClasses,
        addDaysISO,
      }}
    >
      {children}
    </GymContext.Provider>
  );
}

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) {
    throw new Error('useGym must be used within a GymProvider');
  }
  return ctx;
}
