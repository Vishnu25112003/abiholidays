import { z } from 'zod';
import { imageUrl, optionalText, requiredText, sortOrder } from './common.js';

export const destinationSchema = z.object({
  name: requiredText(80),
  slug: optionalText(100),
  category: z.enum(['INDIA', 'INTERNATIONAL']).default('INTERNATIONAL'),
  region: optionalText(60),
  tagline: optionalText(160),
  description: z.string().trim().max(5_000).default(''),
  image: imageUrl.nullish().transform((v) => v || null),
  imagePublicId: optionalText(300),
  isFeatured: z.boolean().default(false),
  showInMenu: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder,
});

export type DestinationInput = z.infer<typeof destinationSchema>;

/** PATCH: only the fields sent are changed (no defaults filled in). */
export const destinationPatchSchema = z
  .object({
    name: requiredText(80),
    slug: optionalText(100),
    category: z.enum(['INDIA', 'INTERNATIONAL']),
    region: optionalText(60),
    tagline: optionalText(160),
    description: z.string().trim().max(5_000),
    image: imageUrl.nullish().transform((v) => v || null),
    imagePublicId: optionalText(300),
    isFeatured: z.boolean(),
    showInMenu: z.boolean(),
    isActive: z.boolean(),
    sortOrder: z.coerce.number().int().min(0).max(100_000),
  })
  .partial();
