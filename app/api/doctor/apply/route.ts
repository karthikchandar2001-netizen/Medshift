import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'DOCTOR' || !user.doctorProfile) {
      return NextResponse.json({ error: 'Unauthorized doctor portal access' }, { status: 403 });
    }

    // STRICT VERIFICATION CHECK: Only VERIFIED doctors can accept/claim shifts!
    if (user.doctorProfile.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        {
          error:
            'NMC Credentials not yet verified. Only VERIFIED doctors can claim locum shifts. Your profile is currently PENDING_VERIFICATION.',
        },
        { status: 403 }
      );
    }

    const { shiftId } = await request.json();
    if (!shiftId) {
      return NextResponse.json({ error: 'Shift ID is required' }, { status: 400 });
    }

    const shift = await prisma.shift.findUnique({
      where: { id: shiftId },
      include: {
        hospital: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!shift) {
      return NextResponse.json({ error: 'Shift not found' }, { status: 404 });
    }

    if (shift.status !== 'OPEN') {
      return NextResponse.json({ error: 'This shift has already been filled or closed.' }, { status: 400 });
    }

    // Check if already applied
    const existing = await prisma.shiftApplication.findUnique({
      where: {
        shiftId_doctorId: {
          shiftId: shift.id,
          doctorId: user.doctorProfile.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'You have already claimed/applied for this shift.' }, { status: 400 });
    }

    // Create application
    const application = await prisma.shiftApplication.create({
      data: {
        shiftId: shift.id,
        doctorId: user.doctorProfile.id,
        status: 'PENDING',
      },
    });

    // Notify the Hospital facility admin
    await prisma.notification.create({
      data: {
        userId: shift.hospital.userId,
        shiftId: shift.id,
        title: `Doctor Applied: ${user.doctorProfile.fullName}`,
        message: `${user.doctorProfile.fullName} (Verified NMC: ${user.doctorProfile.nmcNumber}) has claimed your shift "${shift.title}". View applicant details to confirm booking.`,
        type: 'SHIFT_ALERT',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Shift claimed successfully! Waiting for hospital facility confirmation.',
      application,
      hospitalDetails: {
        facilityName: shift.hospital.facilityName,
        fullAddress: shift.hospital.fullAddress,
        contactPerson: shift.hospital.contactPerson,
        contactPhone: shift.hospital.contactPhone,
        payout: shift.payRate,
      },
    });
  } catch (error) {
    console.error('Doctor apply error:', error);
    return NextResponse.json({ error: 'Failed to claim shift' }, { status: 500 });
  }
}
