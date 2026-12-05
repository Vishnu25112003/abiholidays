import { z } from 'zod';
import { requiredText, sortOrder } from './common.js';

export const whyChooseUsSchema = z.object({
  icon: requiredText(60),
  title: requiredText(100),
  description: z.string().trim().max(500).default(''),
  sortOrder,
  isActive: z.boolean().default(true),
});

export const statSchema = z.object({
  value: requiredText(20),
  label: requiredText(60),
  sortOrder,
  isActive: z.boolean().default(true),
});

export const destinationSchema = z.object({
  name: requiredText(80),
  sortOrder,
  isActive: z.boolean().default(true),
});

export const currencySettingsSchema = z
  .object({
    enabledCurrencies: z
      .array(
        z
          .string()
          .trim()
          .regex(/^[A-Za-z]{3}$/),
      )
      .min(1)
      .max(30),
    defaultDisplayCurrency: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3}$/),
    isSelectorEnabled: z.boolean(),
    isConverterEnabled: z.boolean(),
  })
  .partial();

export const currencyRateSchema = z
  .object({
    manualRate: z.number().positive().max(1_000_000).nullable(),
    useManual: z.boolean(),
  })
  .partial();

export const loginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8, 'Use at least 8 characters').max(200),
});

export const profileSchema = z.object({
  name: requiredText(100),
  email: z.string().trim().email().max(150),
});
