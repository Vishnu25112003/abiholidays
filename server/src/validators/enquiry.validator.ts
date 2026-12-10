import { z } from 'zod';
import { optionalText, requiredText } from './common.js';

const optionalDate = z
  .union([z.literal(''), z.coerce.date()])
  .nullish()
  .transform((v) => (v instanceof Date ? v : null));

const optionalId = z.coerce
  .number()
  .int()
  .positive()
  .nullish()
  .transform((v) => v ?? null);

export const serviceTypes = ['PACKAGE', 'TOUR', 'VEHICLE', 'FLIGHT', 'HOTEL', 'GENERAL'] as const;
export const enquiryStatuses = ['NEW', 'CONTACTED', 'CONFIRMED', 'CLOSED'] as const;

/** Public enquiry form. `website` is a hidden honeypot field that real users leave empty. */
export const enquirySchema = z
  .object({
    fullName: requiredText(100),
    phone: z
      .string()
      .trim()
      .min(6, 'Enter a valid phone number')
      .max(25)
      .regex(/^\+?[0-9 ()-]+$/, 'Enter a valid phone number'),
    email: z
      .union([z.literal(''), z.string().trim().email('Enter a valid email').max(150)])
      .nullish()
      .transform((v) => v || null),
    serviceType: z.enum(serviceTypes).default('GENERAL'),
    destination: optionalText(100),
    travelFrom: optionalDate,
    travelTo: optionalDate,
    guests: z.coerce
      .number()
      .int()
      .min(1)
      .max(500)
      .nullish()
      .transform((v) => v ?? null),
    requirements: optionalText(3000),
    packageId: optionalId,
    tourId: optionalId,
    vehicleId: optionalId,
    currencyShown: optionalText(3),
    website: z.string().max(200).optional(),
  })
  .refine((e) => !e.travelFrom || !e.travelTo || e.travelTo >= e.travelFrom, {
    message: 'Return date must be after the start date',
    path: ['travelTo'],
  });
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const enquiryListQuery = z.object({
  status: z.enum(enquiryStatuses).optional(),
  serviceType: z.enum(serviceTypes).optional(),
  search: z.string().trim().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

/** "a,b" or ?x=a&x=b → ['a','b']; empty → undefined. */
const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((v) => {
    if (v === undefined || v === null || v === '') return undefined;
    const arr = (Array.isArray(v) ? v : [v]).flatMap((x) => String(x).split(','));
    const clean = arr.map((x) => x.trim()).filter(Boolean);
    return clean.length ? clean : undefined;
  }, z.array(item).max(50).optional());

export const enquiryExportQuery = z.object({
  format: z.enum(['xlsx', 'csv']).default('xlsx'),
  status: list(z.enum(enquiryStatuses)),
  serviceType: list(z.enum(serviceTypes)),
  search: z.string().trim().max(100).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  columns: list(z.string().max(30)),
  order: z.enum(['newest', 'oldest']).default('newest'),
  /** Browser's Date#getTimezoneOffset(), so times show in the admin's clock. India = -330. */
  tzOffset: z.coerce.number().int().min(-840).max(840).default(-330),
});
export type EnquiryExportQuery = z.infer<typeof enquiryExportQuery>;

export const enquiryUpdateSchema = z
  .object({
    status: z.enum(enquiryStatuses),
    adminNote: z
      .string()
      .trim()
      .max(3000)
      .nullable()
      .transform((v) => v || null),
  })
  .partial();
