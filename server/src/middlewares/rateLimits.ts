import { rateLimit } from 'express-rate-limit';

const message = (text: string) => ({ message: text });

/** Login: 10 attempts per 15 minutes per IP. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('Too many login attempts. Please try again in 15 minutes.'),
});

/** Public enquiry form: 10 enquiries per 15 minutes per IP. */
export const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('Too many enquiries. Please try again later or contact us on WhatsApp.'),
});
