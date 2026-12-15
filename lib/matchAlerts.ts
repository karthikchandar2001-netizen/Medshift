import { prisma } from './prisma';

interface ShiftWithHospital {
  id: string;
  title: string;
  department: string;
  date: Date;
  startTime: string;
  endTime: string;
  payRate: number;
  mealsAccommodation: boolean;
  isUrgent: boolean;
  hospital: {
    facilityName: string;
    city: string;
    verificationStatus: string;
  };
}

/**
 * Determines the category of a shift timing
 */
export function getShiftTimingCategory(startTime?: string | null, endTime?: string | null, title?: string): string {
  if (title && (title.toLowerCase().includes('24 hr') || title.toLowerCase().includes('24hr') || title.toLowerCase().includes('24 hours'))) {
    return '24HR';
  }

  if (!startTime) return 'ALL';

  const parts = startTime.split(':');
  const hour = parseInt(parts[0], 10);
  if (isNaN(hour)) return 'ALL';

  if (hour >= 6 && hour < 12) return 'MORNING';
  if (hour >= 12 && hour < 18) return 'EVENING';
  return 'NIGHT';
}

/**
 * Checks whether a given shift date satisfies the alert's days-of-week criteria
 */
function matchesDaysOfWeek(shiftDate: Date, daysPreference?: string | null): boolean {
  if (!daysPreference || daysPreference.trim() === '' || daysPreference.toUpperCase() === 'ALL') {
    return true;
  }

  const dayOfWeek = shiftDate.getDay(); // 0 is Sunday, 6 is Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const prefUpper = daysPreference.toUpperCase();

  if (prefUpper.includes('WEEKEND') && isWeekend) {
    return true;
  }
  if (prefUpper.includes('WEEKDAY') && !isWeekend) {
    return true;
  }

  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const currentDayName = dayNames[dayOfWeek];

  const allowedDays = prefUpper.split(',').map((d) => d.trim());
  return allowedDays.includes(currentDayName);
}

/**
 * Evaluates whether a shift matches a doctor's alert rule
 * Handles all optional/null/undefined fields safely.
 */
export function doesShiftMatchPreference(
  shift: ShiftWithHospital,
  preference: {
    preferredCity?: string | null;
    minPayRate?: number | null;
    shiftType?: string | null;
    department?: string | null;
    daysOfWeek?: string | null;
    startDate?: Date | string | null;
    endDate?: Date | string | null;
  }
): boolean {
  // 1. City Match (optional)
  if (preference.preferredCity && preference.preferredCity.trim() !== '') {
    const shiftCity = (shift.hospital.city || '').toLowerCase().trim();
    const prefCity = preference.preferredCity.toLowerCase().trim();
    if (!shiftCity.includes(prefCity) && !prefCity.includes(shiftCity)) {
      return false;
    }
  }

  // 2. Minimum Pay Rate (optional)
  if (preference.minPayRate !== null && preference.minPayRate !== undefined && preference.minPayRate > 0) {
    if (shift.payRate < preference.minPayRate) {
      return false;
    }
  }

  // 3. Department Match (optional)
  if (preference.department && preference.department.trim() !== '' && preference.department.toUpperCase() !== 'ALL') {
    if (shift.department.toUpperCase() !== preference.department.toUpperCase()) {
      return false;
    }
  }

  // 4. Shift Type (optional - supports DAY, MORNING, EVENING, NIGHT, 24HR)
  if (preference.shiftType && preference.shiftType.trim() !== '' && preference.shiftType.toUpperCase() !== 'ALL') {
    const prefType = preference.shiftType.toUpperCase().trim();
    const shiftCategory = getShiftTimingCategory(shift.startTime, shift.endTime, shift.title);

    if (prefType === 'DAY') {
      if (shiftCategory !== 'MORNING' && shiftCategory !== 'EVENING') {
        return false;
      }
    } else if (shiftCategory !== 'ALL' && prefType !== shiftCategory) {
      if (!shift.title.toUpperCase().includes(prefType)) {
        return false;
      }
    }
  }

  // 5. Optional Specific Date Range
  const shiftTimeMs = new Date(shift.date).getTime();
  if (!isNaN(shiftTimeMs)) {
    if (preference.startDate) {
      const start = new Date(preference.startDate);
      if (!isNaN(start.getTime())) {
        start.setHours(0, 0, 0, 0);
        if (shiftTimeMs < start.getTime()) {
          return false;
        }
      }
    }
    if (preference.endDate) {
      const end = new Date(preference.endDate);
      if (!isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        if (shiftTimeMs > end.getTime()) {
          return false;
        }
      }
    }
  }

  // 6. Days of Week (optional)
  if (!matchesDaysOfWeek(new Date(shift.date), preference.daysOfWeek)) {
    return false;
  }

  return true;
}

/**
 * Automated Matching Engine:
 * Scans all active Doctor alert preferences against a newly posted shift.
 * Creates notifications for matching doctors.
 */
export async function matchAlertsForShift(shiftId: string): Promise<{ matchedCount: number; notificationsCreated: number }> {
  try {
    const shift = await prisma.shift.findUnique({
      where: { id: shiftId },
      include: {
        hospital: true,
      },
    });

    if (!shift) {
      console.warn(`[matchAlerts] Shift ${shiftId} not found.`);
      return { matchedCount: 0, notificationsCreated: 0 };
    }

    // Only broadcast for VERIFIED hospitals
    if (shift.hospital.verificationStatus !== 'VERIFIED') {
      console.log(`[matchAlerts] Hospital ${shift.hospital.facilityName} is not VERIFIED. Skipping alert broadcast.`);
      return { matchedCount: 0, notificationsCreated: 0 };
    }

    // Fetch all active alert preferences with doctor and user
    const activeAlerts = await prisma.alertPreference.findMany({
      where: { isActive: true },
      include: {
        doctor: {
          include: {
            user: true,
          },
        },
      },
    });

    let notificationsCreated = 0;
    const notifiedUserIds = new Set<string>();

    for (const alert of activeAlerts) {
      // Ensure doctor profile exists and user is active
      if (!alert.doctor || !alert.doctor.user) continue;

      const userId = alert.doctor.user.id;
      // Skip if already notified for this shift
      if (notifiedUserIds.has(userId)) continue;

      const matches = doesShiftMatchPreference(shift, alert);

      if (matches) {
        notifiedUserIds.add(userId);

        const formattedDate = new Date(shift.date).toLocaleDateString('en-IN', {
          month: 'short',
          day: 'numeric',
          weekday: 'short',
        });

        const alertTitle = `Locum Alert: ${shift.title}`;
        const alertMessage = `${shift.hospital.facilityName} (${shift.hospital.city}) posted a ${shift.department} duty on ${formattedDate} (${shift.startTime}-${shift.endTime}) for ₹${shift.payRate.toLocaleString('en-IN')}/shift matching your criteria.`;

        await prisma.notification.create({
          data: {
            userId: userId,
            shiftId: shift.id,
            title: alertTitle,
            message: alertMessage,
            type: 'SHIFT_ALERT',
            isRead: false,
          },
        });

        notificationsCreated++;
        console.log(`[matchAlerts] Dispatched alert to ${alert.doctor.fullName} (${alert.doctor.user.email})`);
      }
    }

    return { matchedCount: notifiedUserIds.size, notificationsCreated };
  } catch (error) {
    console.error('[matchAlerts] Error matching alerts for shift:', error);
    return { matchedCount: 0, notificationsCreated: 0 };
  }
}
