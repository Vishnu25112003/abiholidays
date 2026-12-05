import bcrypt from 'bcryptjs';
import type { CookieOptions } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env, secureCookies } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export const AUTH_COOKIE = 'abi_admin';

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export const authCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: secureCookies,
  sameSite: 'lax',
  path: '/api',
  maxAge: SEVEN_DAYS,
};

export function signToken(adminId: number): string {
  return jwt.sign({ sub: String(adminId) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): { sub: number } | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === 'string' || !payload.sub) return null;
    return { sub: Number(payload.sub) };
  } catch {
    return null;
  }
}

// Used to make failed logins take the same time whether or not the email exists.
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 12);

export async function login(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) throw new ApiError(401, 'Invalid email or password');

  await prisma.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  return {
    token: signToken(admin.id),
    admin: { id: admin.id, name: admin.name, email: admin.email },
  };
}

export async function changePassword(adminId: number, currentPassword: string, newPassword: string) {
  const admin = await prisma.adminUser.findUniqueOrThrow({ where: { id: adminId } });
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  await prisma.adminUser.update({
    where: { id: adminId },
    data: { passwordHash: await bcrypt.hash(newPassword, 12) },
  });
}

export async function updateProfile(adminId: number, data: { name: string; email: string }) {
  return prisma.adminUser.update({
    where: { id: adminId },
    data: { name: data.name, email: data.email.toLowerCase() },
    select: { id: true, name: true, email: true },
  });
}
