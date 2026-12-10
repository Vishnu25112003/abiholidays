import type { RequestHandler } from 'express';
import { Router } from 'express';
import type { ZodType } from 'zod';
import { z } from 'zod';
import * as currency from '../services/currency.service.js';
import * as dashboard from '../services/dashboard.service.js';
import * as destinations from '../services/destination.service.js';
import * as enquiries from '../services/enquiry.service.js';
import * as enquiryExport from '../services/enquiryExport.service.js';
import { deleteImages, uploadFolders, uploadImage } from '../services/image.service.js';
import * as packages from '../services/package.service.js';
import * as settings from '../services/settings.service.js';
import type { ListService } from '../services/simpleList.service.js';
import * as tours from '../services/tour.service.js';
import * as vehicles from '../services/vehicle.service.js';
import { ApiError } from '../utils/ApiError.js';
import { parseId, reorderSchema } from '../validators/common.js';
import { currencyRateSchema, currencySettingsSchema } from '../validators/content.validator.js';
import { destinationPatchSchema, destinationSchema } from '../validators/destination.validator.js';
import { enquiryExportQuery, enquiryListQuery, enquiryUpdateSchema } from '../validators/enquiry.validator.js';
import { packageFlagsSchema, packageSchema } from '../validators/package.validator.js';
import { settingKeySchema } from '../validators/settings.validator.js';
import { activeFlagsSchema, tourSchema, vehicleSchema } from '../validators/tour-vehicle.validator.js';

// ───────────── Dashboard ─────────────

export const getDashboard: RequestHandler = async (_req, res) => {
  res.json(await dashboard.getSummary());
};

// ───────────── Packages ─────────────

export const listPackages: RequestHandler = async (req, res) => {
  const { search } = z.object({ search: z.string().trim().max(100).optional() }).parse(req.query);
  res.json(await packages.listAdmin(search));
};
export const getPackage: RequestHandler = async (req, res) => {
  res.json(await packages.getAdmin(parseId(req.params)));
};
export const createPackage: RequestHandler = async (req, res) => {
  res.status(201).json(await packages.create(packageSchema.parse(req.body)));
};
export const updatePackage: RequestHandler = async (req, res) => {
  res.json(await packages.update(parseId(req.params), packageSchema.parse(req.body)));
};
export const patchPackage: RequestHandler = async (req, res) => {
  res.json(await packages.updateFlags(parseId(req.params), packageFlagsSchema.parse(req.body)));
};
export const deletePackage: RequestHandler = async (req, res) => {
  await packages.remove(parseId(req.params));
  res.status(204).end();
};
export const reorderPackages: RequestHandler = async (req, res) => {
  await packages.reorder(reorderSchema.parse(req.body).items);
  res.json({ message: 'Order saved' });
};

// ───────────── Tours ─────────────

export const listTours: RequestHandler = async (_req, res) => {
  res.json(await tours.listAdmin());
};
export const getTour: RequestHandler = async (req, res) => {
  res.json(await tours.get(parseId(req.params)));
};
export const createTour: RequestHandler = async (req, res) => {
  res.status(201).json(await tours.create(tourSchema.parse(req.body)));
};
export const updateTour: RequestHandler = async (req, res) => {
  res.json(await tours.update(parseId(req.params), tourSchema.parse(req.body)));
};
export const patchTour: RequestHandler = async (req, res) => {
  res.json(await tours.updateFlags(parseId(req.params), activeFlagsSchema.parse(req.body)));
};
export const deleteTour: RequestHandler = async (req, res) => {
  await tours.remove(parseId(req.params));
  res.status(204).end();
};

// ───────────── Vehicles ─────────────

export const listVehicles: RequestHandler = async (_req, res) => {
  res.json(await vehicles.listAdmin());
};
export const getVehicle: RequestHandler = async (req, res) => {
  res.json(await vehicles.get(parseId(req.params)));
};
export const createVehicle: RequestHandler = async (req, res) => {
  res.status(201).json(await vehicles.create(vehicleSchema.parse(req.body)));
};
export const updateVehicle: RequestHandler = async (req, res) => {
  res.json(await vehicles.update(parseId(req.params), vehicleSchema.parse(req.body)));
};
export const patchVehicle: RequestHandler = async (req, res) => {
  res.json(await vehicles.updateFlags(parseId(req.params), activeFlagsSchema.parse(req.body)));
};
export const deleteVehicle: RequestHandler = async (req, res) => {
  await vehicles.remove(parseId(req.params));
  res.status(204).end();
};

// ───────────── Destinations ─────────────

export const listDestinations: RequestHandler = async (_req, res) => {
  res.json(await destinations.listAdmin());
};
export const getDestination: RequestHandler = async (req, res) => {
  res.json(await destinations.get(parseId(req.params)));
};
export const createDestination: RequestHandler = async (req, res) => {
  res.status(201).json(await destinations.create(destinationSchema.parse(req.body)));
};
export const updateDestination: RequestHandler = async (req, res) => {
  res.json(await destinations.update(parseId(req.params), destinationSchema.parse(req.body)));
};
export const patchDestination: RequestHandler = async (req, res) => {
  res.json(await destinations.update(parseId(req.params), destinationPatchSchema.parse(req.body)));
};
export const deleteDestination: RequestHandler = async (req, res) => {
  await destinations.remove(parseId(req.params));
  res.status(204).end();
};

// ───────────── Simple lists (why choose us, stats) ─────────────

export function listRouter(service: ListService, schema: ZodType<object>) {
  const partial = (schema as unknown as z.ZodObject).partial();
  const router = Router();
  router.get('/', async (_req, res) => {
    res.json(await service.listAdmin());
  });
  router.get('/:id', async (req, res) => {
    res.json(await service.get(parseId(req.params)));
  });
  router.post('/', async (req, res) => {
    res.status(201).json(await service.create(schema.parse(req.body)));
  });
  router.put('/:id', async (req, res) => {
    res.json(await service.update(parseId(req.params), schema.parse(req.body)));
  });
  router.patch('/:id', async (req, res) => {
    res.json(await service.update(parseId(req.params), partial.parse(req.body)));
  });
  router.delete('/:id', async (req, res) => {
    await service.remove(parseId(req.params));
    res.status(204).end();
  });
  return router;
}

// ───────────── Website content ─────────────

export const getAllSettings: RequestHandler = async (_req, res) => {
  res.json(await settings.getAll());
};
export const getSetting: RequestHandler = async (req, res) => {
  res.json(await settings.get(settingKeySchema.parse(req.params.key)));
};
export const updateSetting: RequestHandler = async (req, res) => {
  res.json(await settings.update(settingKeySchema.parse(req.params.key), req.body));
};

// ───────────── Currency ─────────────

export const getCurrency: RequestHandler = async (_req, res) => {
  res.json(await currency.getAdmin());
};
export const updateCurrencySettings: RequestHandler = async (req, res) => {
  res.json(await currency.updateSettings(currencySettingsSchema.parse(req.body)));
};
export const updateCurrencyRate: RequestHandler = async (req, res) => {
  const code = z
    .string()
    .regex(/^[A-Za-z]{3}$/)
    .parse(req.params.code);
  res.json(await currency.updateRate(code, currencyRateSchema.parse(req.body)));
};
export const refreshCurrency: RequestHandler = async (_req, res) => {
  const result = await currency.refreshRates();
  res.json({ ...result, ...(await currency.getAdmin()) });
};

// ───────────── Enquiries ─────────────

export const listEnquiries: RequestHandler = async (req, res) => {
  res.json(await enquiries.list(enquiryListQuery.parse(req.query)));
};
export const getEnquiry: RequestHandler = async (req, res) => {
  res.json(await enquiries.get(parseId(req.params)));
};
export const updateEnquiry: RequestHandler = async (req, res) => {
  res.json(await enquiries.update(parseId(req.params), enquiryUpdateSchema.parse(req.body)));
};
export const deleteEnquiry: RequestHandler = async (req, res) => {
  await enquiries.remove(parseId(req.params));
  res.status(204).end();
};
export const countEnquiryExport: RequestHandler = async (req, res) => {
  const q = enquiryExportQuery.parse(req.query);
  res.json({ count: await enquiryExport.countForExport(q), max: enquiryExport.MAX_EXPORT_ROWS });
};
export const exportEnquiries: RequestHandler = async (req, res) => {
  const q = enquiryExportQuery.parse(req.query);
  const day = (d: Date) => new Date(d.getTime() - q.tzOffset * 60_000).toISOString().slice(0, 10);
  const filters = [
    `Received: ${q.from || q.to ? `${q.from ? day(q.from) : 'start'} to ${q.to ? day(q.to) : 'today'}` : 'All dates'}`,
    `Status: ${q.status?.join(', ') || 'All'}`,
    `Service: ${q.serviceType?.join(', ') || 'All'}`,
    ...(q.search ? [`Search: ${q.search}`] : []),
    `Order: ${q.order === 'oldest' ? 'Oldest first' : 'Newest first'}`,
  ];
  const body =
    q.format === 'csv' ? await enquiryExport.buildCsv(q) : await enquiryExport.buildXlsx(q, filters);
  res.setHeader(
    'Content-Type',
    q.format === 'csv'
      ? 'text/csv; charset=utf-8'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', `attachment; filename="${enquiryExport.fileName(q)}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.send(body);
};
export const countNewEnquiries: RequestHandler = async (_req, res) => {
  res.json({ count: await enquiries.countNew() });
};

// ───────────── Image upload (Cloudinary) ─────────────

const folderQuery = z.object({ folder: z.enum(uploadFolders).default('general') });

export const uploadImages: RequestHandler = async (req, res) => {
  const { folder } = folderQuery.parse(req.query);
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (!files.length) throw new ApiError(400, 'No image received. Send files in the "images" field.');
  const uploaded = [];
  for (const file of files) uploaded.push(await uploadImage(file, folder));
  res.status(201).json({ images: uploaded });
};

export const deleteUploadedImage: RequestHandler = async (req, res) => {
  const { publicId } = z
    .object({ publicId: z.string().trim().startsWith('abiholidays/').max(300) })
    .parse(req.body);
  await deleteImages([publicId]);
  res.status(204).end();
};
