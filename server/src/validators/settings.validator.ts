import { z } from 'zod';
import type { SettingKey } from '../config/defaultSettings.js';

const text = (max = 300) => z.string().trim().max(max).default('');
const required = (max = 200) => z.string().trim().min(1, 'Required').max(max);
const image = z.string().trim().max(1000).nullable().default(null);
const publicId = z.string().trim().max(300).nullable().default(null);
const url = z.union([z.literal(''), z.string().trim().url().max(500)]).default('');

const heading = z.object({ title: required(120), intro: text(400) });

/** One validation schema per website-content block (SiteSetting key). */
export const settingSchemas = {
  general: z.object({
    siteName: required(100),
    tagline: text(200),
    logo: image,
    logoPublicId: publicId,
    favicon: image,
    faviconPublicId: publicId,
    metaTitle: text(150),
    metaDescription: text(300),
  }),
  hero: z.object({
    titleSolid: required(60),
    titleOutline: text(60),
    subtitle: text(400),
    backgroundImage: image,
    backgroundPublicId: publicId,
    primaryButtonText: required(40),
    secondaryButtonText: text(40),
    slides: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(40),
          image: z.string().trim().min(1, 'Add a photo').max(1000),
          imagePublicId: publicId,
          eyebrow: text(80),
          title: text(80),
          highlight: text(60),
          text: text(300),
          buttonText: text(40),
          buttonLink: text(300),
          active: z.boolean().default(true),
        }),
      )
      .max(20)
      .default([]),
    includePackages: z.boolean().default(true),
    maxSlides: z.coerce.number().int().min(1).max(20).default(6),
    intervalSeconds: z.coerce.number().int().min(3).max(30).default(6),
  }),
  about: z.object({
    title: required(120),
    text: text(5000),
    image,
    imagePublicId: publicId,
    points: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  }),
  founder: z.object({
    title: required(120),
    name: text(100),
    designation: text(100),
    photo: image,
    photoPublicId: publicId,
    message: text(5000),
  }),
  missionVision: z.object({ mission: text(2000), vision: text(2000) }),
  cta: z.object({ title: required(150), text: text(500), buttonText: required(60) }),
  contact: z.object({
    phones: z.array(z.string().trim().min(3).max(30)).max(5).default([]),
    emails: z.array(z.string().trim().email().max(150)).max(5).default([]),
    whatsapp: z
      .string()
      .trim()
      .max(20)
      .regex(/^\+?[0-9 ]*$/, 'Only digits, spaces and a leading +')
      .default(''),
    address: text(500),
    mapEmbedUrl: url,
    workingHours: text(150),
  }),
  social: z.object({
    facebook: url,
    instagram: url,
    youtube: url,
    linkedin: url,
    twitter: url,
  }),
  footer: z.object({ aboutText: text(500), copyright: text(200) }),
  headings: z.object({
    packages: heading,
    tours: heading,
    vehicles: heading,
    whyChooseUs: heading,
    booking: heading,
    currencyConverter: heading,
  }),
  sections: z.object({
    hero: z.boolean(),
    search: z.boolean(),
    groupDeparture: z.boolean(),
    stats: z.boolean(),
    packages: z.boolean(),
    tours: z.boolean(),
    vehicles: z.boolean(),
    about: z.boolean(),
    founder: z.boolean(),
    whyChooseUs: z.boolean(),
    missionVision: z.boolean(),
    cta: z.boolean(),
    booking: z.boolean(),
    currencyConverter: z.boolean(),
  }),
  enquiryPopup: z.object({
    enabled: z.boolean(),
    delaySeconds: z.coerce.number().int().min(0).max(60),
    showAgainAfterDays: z.coerce.number().int().min(0).max(60),
    title: required(80),
    text: text(300),
  }),
} satisfies Record<SettingKey, z.ZodType>;

export const settingKeySchema = z.enum(Object.keys(settingSchemas) as [SettingKey, ...SettingKey[]]);
