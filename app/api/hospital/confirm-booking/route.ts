import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'HOSPITAL' || !user.hospitalProfile) {
      return NextResponse.json({ error: 'Unauthorized hospital portal access' }, { status: 403 });
    }

    const { shiftId, doctorId } = await request.json();

    if (!shiftId || !doctorId) {
      return NextResponse.json({ error: 'Shift ID and Doctor ID are required' }, { status: 400 });
    }

    // Verify shift belongs to this hospital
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

    const doctor = await prisma.doctorProfile.findUnique({
      where: { id: doctorId },
      include: { user: true },
    });

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Update shift to FILLED and assign bookedDoctorId
    const updatedShift = await prisma.shift.update({
      where: { id: shiftId },
      data: {
        status: 'FILLED',
        bookedDoctorId: doctorId,
      },
    });

    // Update the chosen application to ACCEPTED
    await prisma.shiftApplication.updateMany({
      where: { shiftId, doctorId },
      data: { status: 'ACCEPTED' },
    });

    // Mark other applications as REJECTED
    await prisma.shiftApplication.updateMany({
      where: {
        shiftId,
        doctorId: { not: doctorId },
      },
      data: { status: 'REJECTED' },
    });

    // Notify the accepted doctor with contact details and address
    await prisma.notification.create({
      data: {
        userId: doctor.userId,
        shiftId: shift.id,
        title: `Booking Confirmed: ${shift.title}`,
        message: `Your duty for "${shift.title}" at ${shift.hospital.facilityName} is confirmed! Report to: ${shift.hospital.fullAddress}. Contact: ${shift.hospital.contactPerson} (${shift.hospital.contactPhone}). Payout: ₹${shift.payRate.toLocaleString('en-IN')}.`,
        type: 'APPLICATION_ACCEPTED',
      },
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
    console.error('Confirm booking error:', error);
    return NextResponse.json({ error: 'Failed to confirm booking' }, { status: 500 });
  }
}
