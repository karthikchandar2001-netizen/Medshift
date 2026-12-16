import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const { type, id, status, reason } = await request.json();

    if (!type || !id || !['VERIFIED', 'REJECTED', 'PENDING_VERIFICATION'].includes(status)) {
      return NextResponse.json({ error: 'Invalid verification parameters' }, { status: 400 });
    }

    if (type === 'HOSPITAL') {
      const hospital = await prisma.hospitalProfile.update({
        where: { id },
        data: { verificationStatus: status },
        include: { user: true },
      });

      // Send in-app notification to the hospital user
      await prisma.notification.create({
        data: {
          userId: hospital.userId,
          title: `Facility Verification: ${status === 'VERIFIED' ? 'Approved' : 'Updated'}`,
          message:
            status === 'VERIFIED'
              ? `Congratulations! ${hospital.facilityName} has been approved by a MedShift demo admin. You can now post live locum shifts.`
              : `Your facility verification status is now ${status}. ${reason || 'Please review your submitted details or contact support.'}`,
          type: 'VERIFICATION_UPDATE',
        },
      });

      return NextResponse.json({ success: true, profile: hospital });
    } else if (type === 'DOCTOR') {
      const doctor = await prisma.doctorProfile.update({
        where: { id },
        data: { verificationStatus: status },
        include: { user: true },
      });

      const doctorDisplayName = doctor.fullName.trim().toLowerCase().startsWith('dr.')
        ? doctor.fullName.trim()
        : `Dr. ${doctor.fullName.trim()}`;

      // Send in-app notification to the doctor user
      await prisma.notification.create({
        data: {
          userId: doctor.userId,
          title: `Doctor Profile: ${status === 'VERIFIED' ? 'Approved' : 'Updated'}`,
          message:
            status === 'VERIFIED'
              ? `Congratulations ${doctorDisplayName}! Your demo profile (${doctor.nmcNumber}) has been approved by a MedShift demo admin. You can now claim and accept shifts directly.`
              : `Your account verification status is now ${status}. ${reason || 'Please ensure your registration ID is entered correctly.'}`,
          type: 'VERIFICATION_UPDATE',
        },
      });

      return NextResponse.json({ success: true, profile: doctor });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Verify error:', error);
    return NextResponse.json({ error: 'Failed to update verification status' }, { status: 500 });
  }
}
