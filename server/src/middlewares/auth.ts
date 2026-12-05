import type { RequestHandler } from 'express';
import { verifyToken, AUTH_COOKIE } from '../services/auth.service.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

declare module 'express-serve-static-core' {
  interface Request {
    admin?: { id: number; name: string; email: string };
  }
}

/** Protects /api/admin/* routes: requires a valid login cookie. */
export const requireAdmin: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE] as string | undefined;
  if (!token) throw new ApiError(401, 'Please log in');

  const payload = verifyToken(token);
  if (!payload) throw new ApiError(401, 'Session expired, please log in again');

  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, email: true },
  });
  if (!admin) throw new ApiError(401, 'Please log in');

  req.admin = admin;
  next();
};
