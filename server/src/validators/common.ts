import { z } from 'zod';

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const parseId = (params: unknown) => idParam.parse(params).id;

/** Optional text: empty strings become null. */
export const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

export const requiredText = (max = 200) => z.string().trim().min(1, 'Required').max(max);

/** Whole-rupee amount. */
export const price = z.coerce.number().int().min(0).max(100_000_000);
export const optionalPrice = price.nullish().transform((v) => v ?? null);

/** Absolute http(s) URL, or a path on this site such as /samples/bali.jpg. */
export const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => /^\/[^\s/]\S*$/.test(v) || /^https?:\/\/\S+$/.test(v), 'Enter a full image URL');

export const imageInput = z.object({
  url: imageUrl,
  publicId: optionalText(300),
  alt: z.string().trim().max(200).default(''),
});

export const sortOrder = z.coerce.number().int().min(0).max(100_000).default(0);

/** Reorder payload: [{ id, sortOrder }] */
export const reorderSchema = z.object({
  items: z.array(z.object({ id: z.number().int().positive(), sortOrder: z.number().int().min(0) })).max(500),
});
