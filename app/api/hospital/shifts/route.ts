import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { matchAlertsForShift } from '@/lib/matchAlerts';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'HOSPITAL' || !user.hospitalProfile) {
      return NextResponse.json({ error: 'Unauthorized hospital portal access' }, { status: 403 });
    }

    const shifts = await prisma.shift.findMany({
      where: { hospitalId: user.hospitalProfile.id },
      include: {
        applications: {
          include: {
            doctor: true,
          },
        },
        bookedDoctor: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      shifts,
      hospital: user.hospitalProfile,
    });
  } catch (error) {
    console.error('Fetch hospital shifts error:', error);
    return NextResponse.json({ error: 'Failed to fetch shifts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'HOSPITAL' || !user.hospitalProfile) {
      return NextResponse.json({ error: 'Unauthorized hospital portal access' }, { status: 403 });
    }

    // STRICT VERIFICATION CHECK: Only VERIFIED hospitals can publish shifts!
    if (user.hospitalProfile.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        {
          error:
            'Facility is not yet verified. Only VERIFIED hospitals/clinics can publish locum shifts. Your registration is currently PENDING_VERIFICATION.',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, department, date, startTime, endTime, payRate, mealsAccommodation, isUrgent } = body;

    if (!title || !department || !date || !startTime || !endTime || !payRate) {
      return NextResponse.json({ error: 'Please provide all required shift details.' }, { status: 400 });
    }

    const shiftDate = new Date(date);
    if (isNaN(shiftDate.getTime())) {
      return NextResponse.json({ error: 'Invalid shift date format.' }, { status: 400 });
    }

    const shift = await prisma.shift.create({
      data: {
        hospitalId: user.hospitalProfile.id,
        title,
        department,
        date: shiftDate,
        startTime,
        endTime,
        payRate: parseFloat(payRate),
        mealsAccommodation: Boolean(mealsAccommodation),
        isUrgent: Boolean(isUrgent),
        status: 'OPEN',
      },
      include: {
        hospital: true,
      },
    });

    // Run Automated Matching Engine against Doctor Alert Rules
    const alertResult = await matchAlertsForShift(shift.id);

    return NextResponse.json({
      success: true,
      shift,
      alertsDispatched: alertResult.notificationsCreated,
      message: `Shift posted successfully! Notified ${alertResult.notificationsCreated} matching doctor(s).`,
    });
  } catch (error) {
    console.error('Create shift error:', error);
    return NextResponse.json({ error: 'Failed to create shift' }, { status: 500 });
  }
}
