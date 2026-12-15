import { cookies } from 'next/headers';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

const SECRET_KEY = process.env.JWT_SECRET || 'medshift-default-secret-key-medical-app';

export interface SessionUser {
  id: string;
  email: string;
  role: 'DOCTOR' | 'HOSPITAL' | 'ADMIN';
  doctorProfileId?: string;
  hospitalProfileId?: string;
  verificationStatus?: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  name?: string;
}

function sign(payload: string): string {
  const hmac = crypto.createHmac('sha256', SECRET_KEY);
  hmac.update(payload);
  return `${payload}.${hmac.digest('base64url')}`;
}

function verify(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const hmac = crypto.createHmac('sha256', SECRET_KEY);
  hmac.update(payload);
  const expectedSignature = hmac.digest('base64url');
  if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return payload;
  }
  return null;
}

export function createSessionToken(user: SessionUser): string {
  const data = JSON.stringify({
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  const encoded = Buffer.from(data).toString('base64url');
  return sign(encoded);
}

export function parseSessionToken(token: string): SessionUser | null {
  try {
    const payload = verify(token);
    if (!payload) return null;
    const jsonStr = Buffer.from(payload, 'base64url').toString('utf-8');
    const data = JSON.parse(jsonStr);
    if (data.exp && Date.now() > data.exp) return null;
    return {
      id: data.id,
      email: data.email,
      role: data.role,
      doctorProfileId: data.doctorProfileId,
      hospitalProfileId: data.hospitalProfileId,
      verificationStatus: data.verificationStatus,
      name: data.name,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('medshift_session')?.value;
  if (!token) return null;
  return parseSessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: {
      hospitalProfile: true,
      doctorProfile: true,
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    doctorProfile: user.doctorProfile,
    hospitalProfile: user.hospitalProfile,
    verificationStatus:
      user.role === 'DOCTOR'
        ? user.doctorProfile?.verificationStatus
        : user.role === 'HOSPITAL'
        ? user.hospitalProfile?.verificationStatus
        : 'VERIFIED',
    name:
      user.role === 'DOCTOR'
        ? user.doctorProfile?.fullName
        : user.role === 'HOSPITAL'
        ? user.hospitalProfile?.facilityName
        : 'MedShift Admin',
  };
}

export async function setSessionCookie(sessionUser: SessionUser) {
  const token = createSessionToken(sessionUser);
  const cookieStore = await cookies();
  const useSecureCookie =
    process.env.NODE_ENV === 'production' &&
    Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://'));

  cookieStore.set('medshift_session', token, {
    httpOnly: true,
    secure: useSecureCookie,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('medshift_session');
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}
