import { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { createSeedData } from '../data/seedData';
import {
  addDaysISO,
  calculateExpiryDate,
  getMemberEffectiveStatus,
  getTodayISO,
} from '../utils/dateUtils';

const GymContext = createContext(null);

export function GymProvider({ children }) {
  const [seed] = useState(() => createSeedData());
  const [isLoading, setIsLoading] = useState(true);

  const [plans, setPlans] = useLocalStorage('ironpulse_plans', seed.plans);
  const [members, setMembers] = useLocalStorage('ironpulse_members', seed.members);
  const [attendance, setAttendance] = useLocalStorage('ironpulse_attendance', seed.attendance);
  const [payments, setPayments] = useLocalStorage('ironpulse_payments', seed.payments);
  const [trainers, setTrainers] = useLocalStorage('ironpulse_trainers', seed.trainers);
  const [classes, setClasses] = useLocalStorage('ironpulse_classes', seed.classes);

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
  };

  const deletePlan = (id) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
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
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setAttendance((prev) => prev.filter((a) => a.memberId !== id));
    setClasses((prev) =>
      prev.map((c) => ({
        ...c,
        bookedMemberIds: c.bookedMemberIds.filter((mid) => mid !== id),
      }))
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

    const newPayment = {
      id: `pay-${Date.now()}`,
      receiptNo: `REC-${nextReceiptNum}`,
      memberId,
      planId: planId || '',
      amount: Number(amount),
      mode,
      date,
      type,
      notes: notes?.trim() || '',
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Update member expiry or pending dues
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        let updated = { ...m };

        if (type === 'Renewal' && planId) {
          const plan = plans.find((p) => p.id === planId);
          if (plan) {
            const baseDate =
              m.expiryDate && m.expiryDate >= date ? m.expiryDate : date;
            const newExpiry = calculateExpiryDate(baseDate, plan.durationDays);
            updated.planId = plan.id;
            if (!m.expiryDate || m.expiryDate < date) {
              updated.startDate = date;
            }
            updated.expiryDate = newExpiry;
            const dueDiff = Math.max(0, plan.price - Number(amount));
            updated.pendingDue = dueDiff;
          }
        } else {
          updated.pendingDue = Math.max(0, (Number(m.pendingDue) || 0) - Number(amount));
        }

        return updated;
      })
    );

    return newPayment;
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
  };

  const exportAllData = () => ({
    app: 'FitWithAj',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      plans,
      members,
      attendance,
      payments,
      trainers,
      classes,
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
        addPlan,
        updatePlan,
        deletePlan,
        addMember,
        updateMember,
        updateMemberProfile,
        freezeMembership,
        unfreezeMembership,
        deleteMember,
        checkInMember,
        recordPayment,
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
