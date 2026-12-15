import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'DOCTOR' || !user.doctorProfile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const alerts = await prisma.alertPreference.findMany({
      where: { doctorId: user.doctorProfile.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Fetch alerts error:', error);
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'DOCTOR' || !user.doctorProfile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { preferredCity, minPayRate, shiftType, daysOfWeek, department, startDate, endDate } = body;

    const parsedStart = startDate ? new Date(startDate) : null;
    const parsedEnd = endDate ? new Date(endDate) : null;

    const alert = await prisma.alertPreference.create({
      data: {
        doctorId: user.doctorProfile.id,
        preferredCity: preferredCity ? preferredCity.trim() : null,
        minPayRate: minPayRate && !isNaN(parseFloat(minPayRate)) ? parseFloat(minPayRate) : null,
        shiftType: shiftType && shiftType !== 'ALL' ? shiftType : null,
        daysOfWeek: daysOfWeek && daysOfWeek !== 'ALL' ? daysOfWeek : null,
        startDate: parsedStart && !isNaN(parsedStart.getTime()) ? parsedStart : null,
        endDate: parsedEnd && !isNaN(parsedEnd.getTime()) ? parsedEnd : null,
        department: department && department !== 'ALL' ? department : null,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, alert });
  } catch (error) {
    console.error('Create alert error:', error);
    return NextResponse.json({ error: 'Failed to create alert preference' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'DOCTOR' || !user.doctorProfile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Alert ID is required' }, { status: 400 });
    }

    await prisma.alertPreference.deleteMany({
      where: {
        id,
        doctorId: user.doctorProfile.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete alert error:', error);
    return NextResponse.json({ error: 'Failed to delete alert' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'DOCTOR' || !user.doctorProfile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id, isActive } = await request.json();

    const updated = await prisma.alertPreference.updateMany({
      where: {
        id,
        doctorId: user.doctorProfile.id,
      },
      data: {
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, updated });
  } catch (error) {
    console.error('Toggle alert error:', error);
    return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 });
  }
}
