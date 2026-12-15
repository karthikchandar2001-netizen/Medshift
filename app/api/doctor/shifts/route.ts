import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getShiftTimingCategory } from '@/lib/matchAlerts';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const city = searchParams.get('city');
    const department = searchParams.get('department');
    const minPay = searchParams.get('minPay');
    const shiftTiming = searchParams.get('timing'); // MORNING, EVENING, NIGHT, 24HR
    const date = searchParams.get('date');

    // ONLY fetch shifts from VERIFIED hospitals
    // and shifts that are currently OPEN
    const whereClause: any = {
      status: 'OPEN',
      hospital: {
        verificationStatus: 'VERIFIED',
      },
    };

    if (city && city.trim() !== '') {
      whereClause.hospital.city = {
        contains: city.trim(),
      };
    }

    if (department && department !== 'ALL') {
      whereClause.department = department;
    }

    if (minPay && !isNaN(parseFloat(minPay))) {
      whereClause.payRate = {
        gte: parseFloat(minPay),
      };
    }

    if (date) {
      const searchDate = new Date(date);
      if (!isNaN(searchDate.getTime())) {
        const startOfDay = new Date(searchDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(searchDate);
        endOfDay.setHours(23, 59, 59, 999);
        whereClause.date = {
          gte: startOfDay,
          lte: endOfDay,
        };
      }
    }

    let shifts = await prisma.shift.findMany({
      where: whereClause,
      include: {
        hospital: {
          select: {
            id: true,
            facilityName: true,
            facilityType: true,
            city: true,
            fullAddress: true,
            contactPerson: true,
            contactPhone: true,
            verificationStatus: true,
          },
        },
        applications: {
          select: {
            id: true,
            doctorId: true,
            status: true,
          },
        },
      },
      orderBy: [{ isUrgent: 'desc' }, { date: 'asc' }],
    });

    // In-memory filter for timing category if requested
    if (shiftTiming && shiftTiming !== 'ALL') {
      shifts = shifts.filter((s) => {
        const cat = getShiftTimingCategory(s.startTime, s.endTime, s.title);
        return cat === shiftTiming;
      });
    }

    // Attach doctor-specific application state
    const currentDoctorId = user?.doctorProfile?.id;
    const formattedShifts = shifts.map((s) => {
      const myApplication = currentDoctorId
        ? s.applications.find((a) => a.doctorId === currentDoctorId)
        : null;

      return {
        ...s,
        hasApplied: Boolean(myApplication),
        myApplicationStatus: myApplication?.status || null,
        timingCategory: getShiftTimingCategory(s.startTime, s.endTime, s.title),
      };
    });

    // Also fetch doctor's applications / confirmed bookings so doctors can view confirmed address & phone
    let myApplications: any[] = [];
    if (currentDoctorId) {
      myApplications = await prisma.shiftApplication.findMany({
        where: { doctorId: currentDoctorId },
        include: {
          shift: {
            include: {
              hospital: {
                select: {
                  id: true,
                  facilityName: true,
                  facilityType: true,
                  city: true,
                  fullAddress: true,
                  contactPerson: true,
                  contactPhone: true,
                  verificationStatus: true,
                },
              },
            },
          },
        },
        orderBy: { appliedAt: 'desc' },
      });
    }

    return NextResponse.json({
      shifts: formattedShifts,
      myApplications,
      doctor: user?.doctorProfile || null,
    });
  } catch (error) {
    console.error('Fetch doctor shifts error:', error);
    return NextResponse.json({ error: 'Failed to fetch available shifts' }, { status: 500 });
  }
}
