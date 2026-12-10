import { Router } from 'express';
import * as a from '../controllers/admin.controller.js';
import * as auth from '../controllers/auth.controller.js';
import { requireAdmin } from '../middlewares/auth.js';
import { loginLimiter } from '../middlewares/rateLimits.js';
import { imageUpload } from '../middlewares/upload.js';
import { statService, whyChooseUsService } from '../services/simpleList.service.js';
import { statSchema, whyChooseUsSchema } from '../validators/content.validator.js';

const router = Router();

// ── Auth (login is the only route that does not need a session) ──
router.post('/auth/login', loginLimiter, auth.login);
router.post('/auth/logout', auth.logout);

router.use(requireAdmin);
// Admin responses must never be cached.
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/auth/me', auth.me);
router.put('/auth/password', auth.changePassword);
router.put('/auth/profile', auth.updateProfile);

// ── Dashboard ──
router.get('/dashboard', a.getDashboard);

// ── Packages ──
router.get('/packages', a.listPackages);
router.post('/packages', a.createPackage);
router.put('/packages/reorder', a.reorderPackages);
router.get('/packages/:id', a.getPackage);
router.put('/packages/:id', a.updatePackage);
router.patch('/packages/:id', a.patchPackage);
router.delete('/packages/:id', a.deletePackage);

// ── Tours ──
router.get('/tours', a.listTours);
router.post('/tours', a.createTour);
router.get('/tours/:id', a.getTour);
router.put('/tours/:id', a.updateTour);
router.patch('/tours/:id', a.patchTour);
router.delete('/tours/:id', a.deleteTour);

// ── Vehicles ──
router.get('/vehicles', a.listVehicles);
router.post('/vehicles', a.createVehicle);
router.get('/vehicles/:id', a.getVehicle);
router.put('/vehicles/:id', a.updateVehicle);
router.patch('/vehicles/:id', a.patchVehicle);
router.delete('/vehicles/:id', a.deleteVehicle);

// ── Simple lists ──
router.use('/why-choose-us', a.listRouter(whyChooseUsService, whyChooseUsSchema));
router.use('/stats', a.listRouter(statService, statSchema));

// ── Destinations (India / International) ──
router.get('/destinations', a.listDestinations);
router.post('/destinations', a.createDestination);
router.get('/destinations/:id', a.getDestination);
router.put('/destinations/:id', a.updateDestination);
router.patch('/destinations/:id', a.patchDestination);
router.delete('/destinations/:id', a.deleteDestination);

// ── Website content ──
router.get('/settings', a.getAllSettings);
router.get('/settings/:key', a.getSetting);
router.put('/settings/:key', a.updateSetting);

// ── Currency ──
router.get('/currency', a.getCurrency);
router.put('/currency', a.updateCurrencySettings);
router.post('/currency/refresh', a.refreshCurrency);
router.put('/currency/rates/:code', a.updateCurrencyRate);

// ── Enquiries ──
router.get('/enquiries', a.listEnquiries);
router.get('/enquiries/new-count', a.countNewEnquiries);
router.get('/enquiries/export/count', a.countEnquiryExport);
router.get('/enquiries/export', a.exportEnquiries);
router.get('/enquiries/:id', a.getEnquiry);
router.patch('/enquiries/:id', a.updateEnquiry);
router.delete('/enquiries/:id', a.deleteEnquiry);

// ── Images (Cloudinary) ──
router.post('/upload', imageUpload.array('images', 10), a.uploadImages);
router.delete('/upload', a.deleteUploadedImage);

export default router;
