import { addDaysISO, getTodayISO } from '../utils/dateUtils';

export function createSeedData() {
  const today = getTodayISO();

  const plans = [
    {
      id: 'plan-monthly',
      name: 'Monthly',
      durationDays: 30,
      price: 1500,
      description: 'Full gym floor access, locker room & basic fitness assessment.',
    },
    {
      id: 'plan-quarterly',
      name: 'Quarterly',
      durationDays: 90,
      price: 4000,
      description: '3 months unlimited gym access plus 1 personal training session.',
    },
    {
      id: 'plan-half-yearly',
      name: 'Half-Yearly',
      durationDays: 180,
      price: 7500,
      description: '6 months all-access pass with group classes & diet consultation.',
    },
    {
      id: 'plan-yearly',
      name: 'Yearly',
      durationDays: 365,
      price: 13500,
      description: 'Annual VIP membership with unlimited classes, sauna & priority booking.',
    },
  ];

  // 15 realistic members: 9 Active, 3 Expiring Soon (within 7 days), 3 Expired
  const members = [
    {
      id: 'mem-1',
      memberCode: 'GYM-1001',
      name: 'Aarav Sharma',
      phone: '9876543210',
      email: 'aarav.sharma@example.in',
      planId: 'plan-yearly',
      startDate: addDaysISO(today, -120),
      expiryDate: addDaysISO(today, 245),
      pendingDue: 0,
    },
    {
      id: 'mem-2',
      memberCode: 'GYM-1002',
      name: 'Priya Patel',
      phone: '9823456781',
      email: 'priya.patel@example.in',
      planId: 'plan-quarterly',
      startDate: addDaysISO(today, -87),
      expiryDate: addDaysISO(today, 3), // Expiring in 3 days
      pendingDue: 0,
    },
    {
      id: 'mem-3',
      memberCode: 'GYM-1003',
      name: 'Rohan Verma',
      phone: '9811223344',
      email: 'rohan.verma@example.in',
      planId: 'plan-monthly',
      startDate: addDaysISO(today, -38),
      expiryDate: addDaysISO(today, -8), // Expired 8 days ago
      pendingDue: 1500,
    },
    {
      id: 'mem-4',
      memberCode: 'GYM-1004',
      name: 'Ananya Iyer',
      phone: '9845012345',
      email: 'ananya.iyer@example.in',
      planId: 'plan-half-yearly',
      startDate: addDaysISO(today, -60),
      expiryDate: addDaysISO(today, 120),
      pendingDue: 0,
    },
    {
      id: 'mem-5',
      memberCode: 'GYM-1005',
      name: 'Vikram Singh',
      phone: '9900112233',
      email: 'vikram.singh@example.in',
      planId: 'plan-monthly',
      startDate: addDaysISO(today, -25),
      expiryDate: addDaysISO(today, 5), // Expiring in 5 days
      pendingDue: 500,
    },
    {
      id: 'mem-6',
      memberCode: 'GYM-1006',
      name: 'Sneha Nair',
      phone: '9895045678',
      email: 'sneha.nair@example.in',
      planId: 'plan-quarterly',
      startDate: addDaysISO(today, -30),
      expiryDate: addDaysISO(today, 60),
      pendingDue: 0,
    },
    {
      id: 'mem-7',
      memberCode: 'GYM-1007',
      name: 'Kabir Mehta',
      phone: '9820198765',
      email: 'kabir.mehta@example.in',
      planId: 'plan-yearly',
      startDate: addDaysISO(today, -45),
      expiryDate: addDaysISO(today, 320),
      pendingDue: 2000,
    },
    {
      id: 'mem-8',
      memberCode: 'GYM-1008',
      name: 'Pooja Deshmukh',
      phone: '9765432109',
      email: 'pooja.d@example.in',
      planId: 'plan-monthly',
      startDate: addDaysISO(today, -33),
      expiryDate: addDaysISO(today, -3), // Expired 3 days ago
      pendingDue: 0,
    },
    {
      id: 'mem-9',
      memberCode: 'GYM-1009',
      name: 'Arjun Kulkarni',
      phone: '9880112299',
      email: 'arjun.k@example.in',
      planId: 'plan-half-yearly',
      startDate: addDaysISO(today, -95),
      expiryDate: addDaysISO(today, 85),
      pendingDue: 0,
    },
    {
      id: 'mem-10',
      memberCode: 'GYM-1010',
      name: 'Meera Joshi',
      phone: '9833445566',
      email: 'meera.joshi@example.in',
      planId: 'plan-quarterly',
      startDate: addDaysISO(today, -89),
      expiryDate: addDaysISO(today, 1), // Expiring tomorrow
      pendingDue: 0,
    },
    {
      id: 'mem-11',
      memberCode: 'GYM-1011',
      name: 'Siddharth Rao',
      phone: '9988776655',
      email: 'siddharth.rao@example.in',
      planId: 'plan-monthly',
      startDate: addDaysISO(today, -12),
      expiryDate: addDaysISO(today, 18),
      pendingDue: 0,
    },
    {
      id: 'mem-12',
      memberCode: 'GYM-1012',
      name: 'Divya Gupta',
      phone: '9810998877',
      email: 'divya.gupta@example.in',
      planId: 'plan-quarterly',
      startDate: addDaysISO(today, -105),
      expiryDate: addDaysISO(today, -15), // Expired 15 days ago
      pendingDue: 1000,
    },
    {
      id: 'mem-13',
      memberCode: 'GYM-1013',
      name: 'Karan Malhotra',
      phone: '9871234567',
      email: 'karan.m@example.in',
      planId: 'plan-yearly',
      startDate: addDaysISO(today, -200),
      expiryDate: addDaysISO(today, 165),
      pendingDue: 0,
    },
    {
      id: 'mem-14',
      memberCode: 'GYM-1014',
      name: 'Neha Reddy',
      phone: '9849011223',
      email: 'neha.reddy@example.in',
      planId: 'plan-half-yearly',
      startDate: addDaysISO(today, -20),
      expiryDate: addDaysISO(today, 160),
      pendingDue: 0,
    },
    {
      id: 'mem-15',
      memberCode: 'GYM-1015',
      name: 'Aditya Bansal',
      phone: '9822334455',
      email: 'aditya.bansal@example.in',
      planId: 'plan-monthly',
      startDate: addDaysISO(today, -7),
      expiryDate: addDaysISO(today, 23),
      pendingDue: 0,
    },
  ];

  // 2 weeks (14 days) of attendance for non-expired members
  const activePool = ['mem-1', 'mem-2', 'mem-4', 'mem-5', 'mem-6', 'mem-7', 'mem-9', 'mem-10', 'mem-11', 'mem-13', 'mem-14', 'mem-15'];
  const checkInTimes = ['06:15 AM', '06:45 AM', '07:10 AM', '07:35 AM', '08:20 AM', '09:05 AM', '05:30 PM', '06:15 PM', '07:00 PM', '07:45 PM'];
  const dailyCounts = [6, 8, 5, 9, 7, 10, 4, 7, 9, 6, 8, 11, 7, 6]; // 14 days ending today
  const attendance = [];
  let attId = 1;

  for (let offset = 13; offset >= 0; offset--) {
    const date = addDaysISO(today, -offset);
    const count = dailyCounts[13 - offset];
    for (let j = 0; j < count; j++) {
      const memberId = activePool[(offset * 3 + j) % activePool.length];
      attendance.push({
        id: `att-${attId++}`,
        memberId,
        date,
        checkInTime: checkInTimes[(offset + j) % checkInTimes.length],
      });
    }
  }

  // 20 realistic payments
  const paymentModes = ['UPI', 'Card', 'Cash'];
  const payments = [
    { id: 'pay-1', receiptNo: 'REC-1001', memberId: 'mem-1', planId: 'plan-yearly', amount: 13500, mode: 'UPI', date: addDaysISO(today, -120), type: 'New', notes: 'Annual VIP sign-up' },
    { id: 'pay-2', receiptNo: 'REC-1002', memberId: 'mem-13', planId: 'plan-yearly', amount: 13500, mode: 'Card', date: addDaysISO(today, -200), type: 'New', notes: 'Annual plan' },
    { id: 'pay-3', receiptNo: 'REC-1003', memberId: 'mem-12', planId: 'plan-quarterly', amount: 3000, mode: 'Cash', date: addDaysISO(today, -105), type: 'Partial', notes: '₹1,000 balance pending' },
    { id: 'pay-4', receiptNo: 'REC-1004', memberId: 'mem-9', planId: 'plan-half-yearly', amount: 7500, mode: 'UPI', date: addDaysISO(today, -95), type: 'New', notes: 'Half-yearly enrollment' },
    { id: 'pay-5', receiptNo: 'REC-1005', memberId: 'mem-10', planId: 'plan-quarterly', amount: 4000, mode: 'Card', date: addDaysISO(today, -89), type: 'Renewal', notes: 'Quarterly renewal' },
    { id: 'pay-6', receiptNo: 'REC-1006', memberId: 'mem-2', planId: 'plan-quarterly', amount: 4000, mode: 'UPI', date: addDaysISO(today, -87), type: 'New', notes: 'Quarterly membership' },
    { id: 'pay-7', receiptNo: 'REC-1007', memberId: 'mem-4', planId: 'plan-half-yearly', amount: 7500, mode: 'UPI', date: addDaysISO(today, -60), type: 'Renewal', notes: '6-month package' },
    { id: 'pay-8', receiptNo: 'REC-1008', memberId: 'mem-7', planId: 'plan-yearly', amount: 11500, mode: 'Card', date: addDaysISO(today, -45), type: 'Partial', notes: '₹2,000 balance remaining' },
    { id: 'pay-9', receiptNo: 'REC-1009', memberId: 'mem-3', planId: 'plan-monthly', amount: 1500, mode: 'Cash', date: addDaysISO(today, -38), type: 'Renewal', notes: 'Monthly fee' },
    { id: 'pay-10', receiptNo: 'REC-1010', memberId: 'mem-8', planId: 'plan-monthly', amount: 1500, mode: 'UPI', date: addDaysISO(today, -33), type: 'New', notes: 'Monthly pass' },
    { id: 'pay-11', receiptNo: 'REC-1011', memberId: 'mem-6', planId: 'plan-quarterly', amount: 4000, mode: 'UPI', date: addDaysISO(today, -30), type: 'Renewal', notes: 'Quarterly renewal' },
    { id: 'pay-12', receiptNo: 'REC-1012', memberId: 'mem-5', planId: 'plan-monthly', amount: 1000, mode: 'Cash', date: addDaysISO(today, -25), type: 'Partial', notes: '₹500 due' },
    { id: 'pay-13', receiptNo: 'REC-1013', memberId: 'mem-14', planId: 'plan-half-yearly', amount: 7500, mode: 'Card', date: addDaysISO(today, -20), type: 'New', notes: 'Half-yearly membership' },
    { id: 'pay-14', receiptNo: 'REC-1014', memberId: 'mem-11', planId: 'plan-monthly', amount: 1500, mode: 'UPI', date: addDaysISO(today, -12), type: 'New', notes: 'Monthly plan' },
    { id: 'pay-15', receiptNo: 'REC-1015', memberId: 'mem-15', planId: 'plan-monthly', amount: 1500, mode: 'UPI', date: addDaysISO(today, -7), type: 'New', notes: 'Monthly sign-up' },
    { id: 'pay-16', receiptNo: 'REC-1016', memberId: 'mem-1', planId: 'plan-yearly', amount: 1500, mode: 'Cash', date: addDaysISO(today, -6), type: 'Due Settlement', notes: 'Personal training add-on' },
    { id: 'pay-17', receiptNo: 'REC-1017', memberId: 'mem-6', planId: 'plan-quarterly', amount: 1200, mode: 'UPI', date: addDaysISO(today, -4), type: 'Due Settlement', notes: 'Locker rental fee' },
    { id: 'pay-18', receiptNo: 'REC-1018', memberId: 'mem-4', planId: 'plan-half-yearly', amount: 2000, mode: 'Card', date: addDaysISO(today, -3), type: 'Due Settlement', notes: 'Nutrition plan add-on' },
    { id: 'pay-19', receiptNo: 'REC-1019', memberId: 'mem-9', planId: 'plan-half-yearly', amount: 1500, mode: 'UPI', date: addDaysISO(today, -1), type: 'Due Settlement', notes: 'PT session pack' },
    { id: 'pay-20', receiptNo: 'REC-1020', memberId: 'mem-13', planId: 'plan-yearly', amount: 2500, mode: paymentModes[0], date: today, type: 'Due Settlement', notes: 'Supplement & assessment' },
  ];

  // 4 trainers
  const trainers = [
    {
      id: 'trn-1',
      name: 'Rajeshwari Menon',
      specialization: 'Yoga & Mobility',
      phone: '9845123450',
      experience: '8 yrs',
      bio: 'Certified Ashtanga & Vinyasa instructor focused on flexibility and posture.',
    },
    {
      id: 'trn-2',
      name: 'Devansh Kapoor',
      specialization: 'Strength & Conditioning',
      phone: '9811987654',
      experience: '6 yrs',
      bio: 'CSCS-certified coach specializing in powerlifting and hypertrophy.',
    },
    {
      id: 'trn-3',
      name: 'Tanvi Deshpande',
      specialization: 'Zumba & Dance Fitness',
      phone: '9822098765',
      experience: '5 yrs',
      bio: 'High-energy Zumba & rhythm cardio trainer.',
    },
    {
      id: 'trn-4',
      name: 'Imran Qureshi',
      specialization: 'HIIT & Cardio',
      phone: '9890112233',
      experience: '7 yrs',
      bio: 'Endurance and metabolic conditioning specialist.',
    },
  ];

  // Weekly class schedule
  const classes = [
    {
      id: 'cls-1',
      title: 'Morning Flow Yoga',
      category: 'Yoga',
      dayOfWeek: 'Monday',
      time: '07:00 AM',
      durationMinutes: 60,
      trainerId: 'trn-1',
      capacity: 12,
      bookedMemberIds: ['mem-1', 'mem-4', 'mem-6', 'mem-14'],
    },
    {
      id: 'cls-2',
      title: 'Barbell Strength Lab',
      category: 'Strength',
      dayOfWeek: 'Tuesday',
      time: '06:30 PM',
      durationMinutes: 60,
      trainerId: 'trn-2',
      capacity: 10,
      bookedMemberIds: ['mem-1', 'mem-5', 'mem-7', 'mem-9', 'mem-13'],
    },
    {
      id: 'cls-3',
      title: 'Zumba Rhythm Burn',
      category: 'Zumba',
      dayOfWeek: 'Wednesday',
      time: '07:00 PM',
      durationMinutes: 45,
      trainerId: 'trn-3',
      capacity: 15,
      bookedMemberIds: ['mem-2', 'mem-4', 'mem-6', 'mem-10', 'mem-14'],
    },
    {
      id: 'cls-4',
      title: 'HIIT Cardio Blast',
      category: 'Cardio',
      dayOfWeek: 'Thursday',
      time: '06:00 AM',
      durationMinutes: 45,
      trainerId: 'trn-4',
      capacity: 5,
      bookedMemberIds: ['mem-1', 'mem-7', 'mem-11', 'mem-13', 'mem-15'], // Full class to demonstrate overbooking prevention!
    },
    {
      id: 'cls-5',
      title: 'Power Yoga & Core',
      category: 'Yoga',
      dayOfWeek: 'Friday',
      time: '07:30 AM',
      durationMinutes: 60,
      trainerId: 'trn-1',
      capacity: 12,
      bookedMemberIds: ['mem-4', 'mem-10', 'mem-14'],
    },
    {
      id: 'cls-6',
      title: 'Weekend Full-Body Strength',
      category: 'Strength',
      dayOfWeek: 'Saturday',
      time: '08:30 AM',
      durationMinutes: 75,
      trainerId: 'trn-2',
      capacity: 12,
      bookedMemberIds: ['mem-7', 'mem-9', 'mem-11', 'mem-13'],
    },
    {
      id: 'cls-7',
      title: 'Sunday Zumba & Stretch',
      category: 'Zumba',
      dayOfWeek: 'Sunday',
      time: '09:00 AM',
      durationMinutes: 60,
      trainerId: 'trn-3',
      capacity: 16,
      bookedMemberIds: ['mem-2', 'mem-6', 'mem-15'],
    },
  ];

  const expenses = [
    {
      id: 'exp-1',
      category: 'Rent',
      amount: 25000,
      date: addDaysISO(today, -10),
      note: 'Monthly studio rent',
    },
    {
      id: 'exp-2',
      category: 'Electricity',
      amount: 4800,
      date: addDaysISO(today, -7),
      note: 'AC & lighting utility bill',
    },
    {
      id: 'exp-3',
      category: 'Salary',
      amount: 32000,
      date: addDaysISO(today, -5),
      note: 'Trainer & staff payroll',
    },
    {
      id: 'exp-4',
      category: 'Equipment',
      amount: 8500,
      date: addDaysISO(today, -3),
      note: 'Olympic barbell & kettlebell set',
    },
    {
      id: 'exp-5',
      category: 'Maintenance',
      amount: 2400,
      date: addDaysISO(today, -1),
      note: 'Treadmill belt servicing',
    },
    {
      id: 'exp-6',
      category: 'Other',
      amount: 1500,
      date: addDaysISO(today, -32),
      note: 'Cleaning supplies & water dispensers',
    },
  ];

  const gymSettings = {
    gymName: 'FitWithAj',
    tagline: 'Train Hard. Track Smart.',
    address: '2nd Floor, Fitness Hub, Indiranagar, Bengaluru 560038',
    phone: '9876501234',
    email: 'hello@fitwithaj.in',
    upiId: 'fitwithaj@upi',
    invoiceFooter: 'Thank you for training with FitWithAj! Stay strong.',
  };

  const enquiries = [
    {
      id: 'enq-1',
      name: 'Riya Deshpande',
      phone: '9876112233',
      interestedPlanId: 'plan-quarterly',
      source: 'Instagram',
      followUpDate: today,
      status: 'New',
      notes: 'Asked about evening Zumba & strength batch.',
    },
    {
      id: 'enq-2',
      name: 'Nikhil Verma',
      phone: '9811445566',
      interestedPlanId: 'plan-monthly',
      source: 'Walk-in',
      followUpDate: today,
      status: 'Contacted',
      notes: 'Visited studio, wants to start Monday.',
    },
    {
      id: 'enq-3',
      name: 'Sana Khan',
      phone: '9822778899',
      interestedPlanId: 'plan-half-yearly',
      source: 'Referral',
      followUpDate: addDaysISO(today, 2),
      status: 'Trial',
      notes: 'Referred by Aarav Sharma. 1-day trial scheduled.',
    },
    {
      id: 'enq-4',
      name: 'Varun Nair',
      phone: '9845990011',
      interestedPlanId: 'plan-yearly',
      source: 'Other',
      followUpDate: addDaysISO(today, -2),
      status: 'Joined',
      notes: 'Signed up for annual VIP.',
    },
  ];

  const offers = [
    {
      id: 'off-1',
      code: 'FIT20',
      discountType: 'percent',
      discountValue: 20,
      validFrom: addDaysISO(today, -30),
      validTo: addDaysISO(today, 60),
      usageLimit: 50,
      usedCount: 4,
    },
    {
      id: 'off-2',
      code: 'WELCOME500',
      discountType: 'flat',
      discountValue: 500,
      validFrom: addDaysISO(today, -15),
      validTo: addDaysISO(today, 45),
      usageLimit: 25,
      usedCount: 2,
    },
  ];

  return {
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
  };
}
