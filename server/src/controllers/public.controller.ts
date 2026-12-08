import type { RequestHandler } from 'express';
import { z } from 'zod';
import * as currency from '../services/currency.service.js';
import * as destinationSvc from '../services/destination.service.js';
import * as enquiries from '../services/enquiry.service.js';
import * as packages from '../services/package.service.js';
import * as settings from '../services/settings.service.js';
import { statService, whyChooseUsService } from '../services/simpleList.service.js';
import * as tours from '../services/tour.service.js';
import * as vehicles from '../services/vehicle.service.js';
import { enquirySchema } from '../validators/enquiry.validator.js';

const boolQuery = z
  .enum(['true', 'false'])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === 'true'));

/** Everything the public site needs on first load, in one request. */
export const getSite: RequestHandler = async (_req, res) => {
  const [content, currencyData, stats, whyChooseUs, destinations] = await Promise.all([
    settings.getAll(),
    currency.getPublic(),
    statService.listPublic(),
    whyChooseUsService.listPublic(),
    destinationSvc.listPublic(),
  ]);
  res.json({ settings: content, currency: currencyData, stats, whyChooseUs, destinations });
};

export const getSettings: RequestHandler = async (_req, res) => {
  res.json(await settings.getAll());
};

export const listPackages: RequestHandler = async (req, res) => {
  const q = z
    .object({
      hero: boolQuery,
      groupDeparture: boolQuery,
      category: z.string().max(20).optional().transform(destinationSvc.parseCategory),
      destination: z.string().trim().max(100).optional(),
    })
    .parse(req.query);
  res.json(await packages.listPublic(q));
};

export const getPackage: RequestHandler = async (req, res) => {
  const { slug } = z.object({ slug: z.string().min(1).max(120) }).parse(req.params);
  res.json(await packages.getPublicBySlug(slug));
};

export const listTours: RequestHandler = async (_req, res) => {
  res.json(await tours.listPublic());
};

export const listVehicles: RequestHandler = async (_req, res) => {
  res.json(await vehicles.listPublic());
};

export const listDestinations: RequestHandler = async (req, res) => {
  res.json(await destinationSvc.listPublic(destinationSvc.parseCategory(req.query.category)));
};

export const getDestination: RequestHandler = async (req, res) => {
  const { slug } = z.object({ slug: z.string().min(1).max(120) }).parse(req.params);
  res.json(await destinationSvc.getPublicBySlug(slug));
};

export const listWhyChooseUs: RequestHandler = async (_req, res) => {
  res.json(await whyChooseUsService.listPublic());
};

export const listStats: RequestHandler = async (_req, res) => {
  res.json(await statService.listPublic());
};

export const getCurrency: RequestHandler = async (_req, res) => {
  res.json(await currency.getPublic());
};

export const createEnquiry: RequestHandler = async (req, res) => {
  const input = enquirySchema.parse(req.body);
  const saved = await enquiries.create(input);
  res.status(201).json({ message: 'Thank you! Our team will contact you shortly.', id: saved?.id ?? null });
};
