import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      facilityName,
      facilityType,
      city,
      fullAddress,
      contactPerson,
      contactPhone,
      licenseId,
      documentUrl,
    } = body;

    if (
      !email ||
      !password ||
      !facilityName ||
      !facilityType ||
      !city ||
      !fullAddress ||
      !contactPerson ||
      !contactPhone ||
      !licenseId
    ) {
      return NextResponse.json(
        { error: 'All required fields must be filled.' },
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
        role: 'HOSPITAL',
        hospitalProfile: {
          create: {
            facilityName,
            facilityType,
            city,
            fullAddress,
            contactPerson,
            contactPhone,
            licenseId,
            documentUrl: documentUrl || 'hospital_license_pending.pdf',
            verificationStatus: 'PENDING_VERIFICATION',
          },
        },
      },
      include: {
        hospitalProfile: true,
      },
    });

    // Notify admins
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'New Hospital Verification Request',
          message: `${facilityName} (${city}) registered with License ID ${licenseId}.`,
          type: 'VERIFICATION_UPDATE',
        },
      });
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      role: 'HOSPITAL',
      hospitalProfileId: user.hospitalProfile?.id,
      verificationStatus: 'PENDING_VERIFICATION',
      name: facilityName,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        facilityName,
        verificationStatus: 'PENDING_VERIFICATION',
      },
    });
  } catch (error) {
    console.error('Hospital registration error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during hospital registration.' },
      { status: 500 }
    );
  }
}
