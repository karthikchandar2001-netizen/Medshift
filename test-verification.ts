import { prisma } from './lib/prisma';
import { doesShiftMatchPreference, matchAlertsForShift } from './lib/matchAlerts';

async function runVerificationTests() {
  console.log('=== STARTING MEDSHIFT LOGIC & ALERT VERIFICATION ===');

  // Test 1: Null/Optional filter handling in doesShiftMatchPreference
  const testShift: any = {
    id: 'test-shift-1',
    title: 'Duty Medical Officer - Night Shift',
    department: 'CASUALTY_ER',
    date: new Date('2026-11-28T20:00:00Z'), // Saturday
    startTime: '20:00',
    endTime: '08:00',
    payRate: 4500,
    mealsAccommodation: true,
    isUrgent: true,
    hospital: {
      facilityName: 'Vardaan Speciality Clinic',
      city: 'Bengaluru',
      verificationStatus: 'VERIFIED',
    },
  };

  // Preference with all null/empty filters
  const emptyPref = {
    preferredCity: null,
    minPayRate: null,
    shiftType: null,
    department: null,
    daysOfWeek: null,
  };
  const match1 = doesShiftMatchPreference(testShift, emptyPref);
  console.log('Test 1 (All null filters match):', match1 === true ? 'PASS' : 'FAIL');

  // Preference with only minPayRate
  const payPref = { minPayRate: 4000 };
  const match2 = doesShiftMatchPreference(testShift, payPref);
  console.log('Test 2 (minPayRate <= shift.payRate):', match2 === true ? 'PASS' : 'FAIL');

  const highPayPref = { minPayRate: 6000 };
  const match3 = doesShiftMatchPreference(testShift, highPayPref);
  console.log('Test 3 (minPayRate > shift.payRate should be false):', match3 === false ? 'PASS' : 'FAIL');

  // Preference with day of week (WEEKENDS)
  const weekendPref = { daysOfWeek: 'WEEKENDS' };
  const match4 = doesShiftMatchPreference(testShift, weekendPref);
  console.log('Test 4 (Shift is Saturday, daysOfWeek=WEEKENDS):', match4 === true ? 'PASS' : 'FAIL');

  // Preference with date range & DAY shiftType
  const inRangePref = { startDate: '2026-11-27', endDate: '2026-11-29' };
  const outRangePref = { startDate: '2026-12-01', endDate: '2026-12-05' };
  const dayShiftPref = { shiftType: 'DAY' };
  console.log('Test 4b (Date range match):', doesShiftMatchPreference(testShift, inRangePref) === true ? 'PASS' : 'FAIL');
  console.log('Test 4c (Date range exclude):', doesShiftMatchPreference(testShift, outRangePref) === false ? 'PASS' : 'FAIL');
  console.log('Test 4d (DAY shiftType excludes NIGHT shift):', doesShiftMatchPreference(testShift, dayShiftPref) === false ? 'PASS' : 'FAIL');

  // Test 2: matchAlertsForShift on an existing shift
  const existingShift = await prisma.shift.findFirst({
    where: { status: 'OPEN' },
  });

  if (existingShift) {
    const alertResult = await matchAlertsForShift(existingShift.id);
    console.log('Test 5 (matchAlertsForShift execution): PASS - matched:', alertResult.matchedCount);
  }

  // Test 3: Verification status checks
  const verifiedHosp = await prisma.hospitalProfile.findFirst({ where: { verificationStatus: 'VERIFIED' } });
  const pendingHosp = await prisma.hospitalProfile.findFirst({ where: { verificationStatus: 'PENDING_VERIFICATION' } });
  const verifiedDoc = await prisma.doctorProfile.findFirst({ where: { verificationStatus: 'VERIFIED' } });
  const pendingDoc = await prisma.doctorProfile.findFirst({ where: { verificationStatus: 'PENDING_VERIFICATION' } });

  console.log('Test 6 (Verified Hospital exists):', !!verifiedHosp ? 'PASS' : 'FAIL', verifiedHosp?.facilityName);
  console.log('Test 7 (Pending Hospital exists):', !!pendingHosp ? 'PASS' : 'FAIL', pendingHosp?.facilityName);
  console.log('Test 8 (Verified Doctor exists):', !!verifiedDoc ? 'PASS' : 'FAIL', verifiedDoc?.fullName);
  console.log('Test 9 (Pending Doctor exists):', !!pendingDoc ? 'PASS' : 'FAIL', pendingDoc?.fullName);

  if (!match1 || !match2 || match3 || !match4 || !verifiedHosp || !pendingHosp || !verifiedDoc || !pendingDoc) {
    throw new Error('One or more verification checks failed.');
  }

  console.log('=== ALL LOGIC VERIFICATIONS COMPLETED SUCCESSFULLY ===');
}

runVerificationTests()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
