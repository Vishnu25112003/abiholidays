import type { RequestHandler } from 'express';
import * as auth from '../services/auth.service.js';
import { changePasswordSchema, loginSchema, profileSchema } from '../validators/content.validator.js';

export const login: RequestHandler = async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const { token, admin } = await auth.login(email, password);
  res.cookie(auth.AUTH_COOKIE, token, auth.authCookieOptions);
  res.json({ admin });
};

export const logout: RequestHandler = (_req, res) => {
  const { maxAge: _maxAge, ...options } = auth.authCookieOptions;
  res.clearCookie(auth.AUTH_COOKIE, options);
  res.json({ message: 'Logged out' });
};

export const me: RequestHandler = (req, res) => {
  res.json({ admin: req.admin });
};

export const changePassword: RequestHandler = async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  await auth.changePassword(req.admin!.id, currentPassword, newPassword);
  res.json({ message: 'Password changed' });
};

export const updateProfile: RequestHandler = async (req, res) => {
  const data = profileSchema.parse(req.body);
  res.json({ admin: await auth.updateProfile(req.admin!.id, data) });
};
