import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, phone, city, nmcNumber, graduationYear, licenseUrl } = body;

    if (!email || !password || !fullName || !phone || !city || !nmcNumber || !graduationYear) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered. Please log in.' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: 'DOCTOR',
        doctorProfile: {
          create: {
            fullName,
            phone,
            city,
            nmcNumber,
            graduationYear: parseInt(graduationYear, 10),
            licenseUrl: licenseUrl || 'license_document_pending.pdf',
            verificationStatus: 'PENDING_VERIFICATION',
          },
        },
      },
      include: {
        doctorProfile: true,
      },
    });

    // Notify admins
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'New Doctor Verification Request',
          message: `${fullName} (${nmcNumber}) submitted registration documents for verification.`,
          type: 'VERIFICATION_UPDATE',
        },
      });
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      role: 'DOCTOR',
      doctorProfileId: user.doctorProfile?.id,
      verificationStatus: 'PENDING_VERIFICATION',
      name: fullName,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName,
        verificationStatus: 'PENDING_VERIFICATION',
      },
    });
  } catch (error) {
    console.error('Doctor registration error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration.' },
      { status: 500 }
    );
  }
}
