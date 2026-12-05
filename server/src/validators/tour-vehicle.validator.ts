import { z } from 'zod';
import { imageInput, optionalPrice, optionalText, requiredText, sortOrder } from './common.js';

export const tourSchema = z.object({
  title: requiredText(150),
  slug: optionalText(100),
  location: requiredText(100),
  shortDescription: requiredText(400),
  description: z.string().max(20_000).default(''),
  duration: optionalText(60),
  price: optionalPrice,
  image: optionalText(1000),
  imagePublicId: optionalText(300),
  isActive: z.boolean().default(true),
  sortOrder,
});
export type TourInput = z.infer<typeof tourSchema>;

export const vehicleSchema = z.object({
  name: requiredText(150),
  slug: optionalText(100),
  type: requiredText(60),
  seats: z.coerce.number().int().min(1).max(100),
  luggage: z.coerce.number().int().min(0).max(100).default(0),
  isAC: z.boolean().default(true),
  features: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  price: optionalPrice,
  priceUnit: z
    .enum(['PER_DAY', 'PER_TRIP', 'PER_KM'])
    .nullish()
    .transform((v) => v ?? null),
  isActive: z.boolean().default(true),
  sortOrder,
  images: z.array(imageInput).max(20).default([]),
});
export type VehicleInput = z.infer<typeof vehicleSchema>;

export const activeFlagsSchema = z
  .object({ isActive: z.boolean(), sortOrder: z.number().int().min(0) })
  .partial();
