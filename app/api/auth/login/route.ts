import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        doctorProfile: true,
        hospitalProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const verificationStatus =
      user.role === 'DOCTOR'
        ? user.doctorProfile?.verificationStatus
        : user.role === 'HOSPITAL'
        ? user.hospitalProfile?.verificationStatus
        : 'VERIFIED';

    const name =
      user.role === 'DOCTOR'
        ? user.doctorProfile?.fullName
        : user.role === 'HOSPITAL'
        ? user.hospitalProfile?.facilityName
        : 'MedShift Administrator';

    await setSessionCookie({
      id: user.id,
      email: user.email,
      role: user.role,
      doctorProfileId: user.doctorProfile?.id,
      hospitalProfileId: user.hospitalProfile?.id,
      verificationStatus,
      name,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name,
        verificationStatus,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error during login.' },
      { status: 500 }
    );
  }
}
