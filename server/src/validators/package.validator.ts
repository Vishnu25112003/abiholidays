import { z } from 'zod';
import { imageInput, optionalPrice, optionalText, price, requiredText, sortOrder } from './common.js';

const textList = z.array(z.string().trim().min(1).max(300)).max(50).default([]);

export const packageSchema = z
  .object({
    title: requiredText(150),
    slug: optionalText(100),
    shortDescription: requiredText(400),
    overview: z.string().max(50_000).default(''),
    durationDays: z.coerce.number().int().min(1).max(90),
    durationNights: z.coerce.number().int().min(0).max(90),
    startingPrice: price,
    priceDouble: optionalPrice,
    priceTriple: optionalPrice,
    priceSingle: optionalPrice,
    groupSize: optionalText(100),
    hotelCategory: optionalText(50),
    mealsInfo: optionalText(150),
    departureInfo: optionalText(150),
    bannerImage: optionalText(1000),
    bannerPublicId: optionalText(300),
    showInHero: z.boolean().default(false),
    isGroupDeparture: z.boolean().default(false),
    isActive: z.boolean().default(true),
    sortOrder,
    metaTitle: optionalText(150),
    metaDescription: optionalText(300),

    countries: z
      .array(z.object({ countryName: requiredText(80), nights: z.coerce.number().int().min(0).max(90) }))
      .max(20)
      .default([]),
    days: z
      .array(
        z.object({
          dayNumber: z.coerce.number().int().min(1).max(90),
          title: requiredText(200),
          description: z.string().trim().max(10_000).default(''),
        }),
      )
      .max(90)
      .default([]),
    highlights: textList,
    inclusions: textList,
    exclusions: textList,
    hotels: z
      .array(
        z.object({
          city: requiredText(80),
          hotelName: requiredText(150),
          category: optionalText(50),
          nights: z.coerce.number().int().min(0).max(90),
        }),
      )
      .max(30)
      .default([]),
    images: z.array(imageInput).max(30).default([]),
    // Omitted = keep the current links (older admin screens do not send it).
    destinationIds: z.array(z.coerce.number().int().positive()).max(30).optional(),
  })
  .refine((p) => p.durationNights <= p.durationDays, {
    message: 'Nights cannot be more than days',
    path: ['durationNights'],
  });

export type PackageInput = z.infer<typeof packageSchema>;

/** Quick toggles from the admin list (show/hide, hero, group departure, order). */
export const packageFlagsSchema = z
  .object({
    isActive: z.boolean(),
    showInHero: z.boolean(),
    isGroupDeparture: z.boolean(),
    sortOrder: z.number().int().min(0),
  })
  .partial();
