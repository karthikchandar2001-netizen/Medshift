import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const hospitals = await prisma.hospitalProfile.findMany({
      include: {
        user: { select: { email: true, createdAt: true } },
        _count: { select: { shifts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const doctors = await prisma.doctorProfile.findMany({
      include: {
        user: { select: { email: true, createdAt: true } },
        _count: { select: { applications: true, bookedShifts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const stats = {
      pendingHospitals: hospitals.filter((h) => h.verificationStatus === 'PENDING_VERIFICATION').length,
      verifiedHospitals: hospitals.filter((h) => h.verificationStatus === 'VERIFIED').length,
      pendingDoctors: doctors.filter((d) => d.verificationStatus === 'PENDING_VERIFICATION').length,
      verifiedDoctors: doctors.filter((d) => d.verificationStatus === 'VERIFIED').length,
      totalShifts: await prisma.shift.count(),
    };

    return NextResponse.json({ hospitals, doctors, stats });
  } catch (error) {
    console.error('Admin verifications error:', error);
    return NextResponse.json({ error: 'Failed to load verifications' }, { status: 500 });
  }
}
