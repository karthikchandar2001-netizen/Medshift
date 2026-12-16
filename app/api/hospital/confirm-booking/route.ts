import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'HOSPITAL' || !user.hospitalProfile) {
      return NextResponse.json({ error: 'Unauthorized hospital portal access' }, { status: 403 });
    }

    if (user.hospitalProfile.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        { error: 'Only verified facilities can confirm shift bookings.' },
        { status: 403 }
      );
    }

    const { shiftId, doctorId } = await request.json();

    if (!shiftId || !doctorId) {
      return NextResponse.json({ error: 'Shift ID and Doctor ID are required' }, { status: 400 });
    }

    // Verify shift belongs to this hospital and is currently OPEN
    const shift = await prisma.shift.findFirst({
      where: {
        id: shiftId,
        hospitalId: user.hospitalProfile.id,
      },
      include: {
        hospital: true,
      },
    });

    if (!shift) {
      return NextResponse.json({ error: 'Shift not found or unauthorized' }, { status: 404 });
    }

    if (shift.status !== 'OPEN') {
      return NextResponse.json(
        { error: `Only OPEN shifts can be confirmed. This shift is currently ${shift.status}.` },
        { status: 400 }
      );
    }

    // Verify doctor exists and is VERIFIED
    const doctor = await prisma.doctorProfile.findUnique({
      where: { id: doctorId },
      include: { user: true },
    });

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    if (doctor.verificationStatus !== 'VERIFIED') {
      return NextResponse.json(
        { error: 'Only VERIFIED doctors can be confirmed for a shift.' },
        { status: 403 }
      );
    }

    // Verify the doctor actually applied to this shift with a PENDING application
    const application = await prisma.shiftApplication.findUnique({
      where: {
        shiftId_doctorId: {
          shiftId,
          doctorId,
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Cannot confirm booking: this doctor has not applied to this shift.' },
        { status: 400 }
      );
    }

    if (application.status !== 'PENDING') {
      return NextResponse.json(
        { error: `Cannot confirm booking: application is already ${application.status}.` },
        { status: 400 }
      );
    }

    // Atomically confirm booking only if shift is still OPEN
    const updatedShift = await prisma.$transaction(async (tx) => {
      const claimResult = await tx.shift.updateMany({
        where: {
          id: shiftId,
          hospitalId: user.hospitalProfile!.id,
          status: 'OPEN',
        },
        data: {
          status: 'FILLED',
          bookedDoctorId: doctorId,
        },
      });

      if (claimResult.count !== 1) {
        throw new Error('SHIFT_NOT_OPEN');
      }

      await tx.shiftApplication.update({
        where: {
          shiftId_doctorId: {
            shiftId,
            doctorId,
          },
        },
        data: { status: 'ACCEPTED' },
      });

      await tx.shiftApplication.updateMany({
        where: {
          shiftId,
          doctorId: { not: doctorId },
        },
        data: { status: 'REJECTED' },
      });

      await tx.notification.create({
        data: {
          userId: doctor.userId,
          shiftId: shift.id,
          title: `Booking Confirmed: ${shift.title}`,
          message: `Your duty for "${shift.title}" at ${shift.hospital.facilityName} is confirmed! Report to: ${shift.hospital.fullAddress}. Contact: ${shift.hospital.contactPerson} (${shift.hospital.contactPhone}). Payout: ₹${shift.payRate.toLocaleString('en-IN')}.`,
          type: 'APPLICATION_ACCEPTED',
        },
      });

      return tx.shift.findUnique({ where: { id: shiftId } });
    });

    const doctorDisplayName = doctor.fullName.trim().toLowerCase().startsWith('dr.')
      ? doctor.fullName.trim()
      : `Dr. ${doctor.fullName.trim()}`;

    return NextResponse.json({
      success: true,
      message: `Successfully booked ${doctorDisplayName} for this shift.`,
      shift: updatedShift,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'SHIFT_NOT_OPEN') {
      return NextResponse.json(
        { error: 'This shift is no longer open for booking.' },
        { status: 409 }
      );
    }
    console.error('Confirm booking error:', error);
    return NextResponse.json({ error: 'Failed to confirm booking' }, { status: 500 });
  }
}
