import { Router } from 'express';
import * as c from '../controllers/public.controller.js';
import { enquiryLimiter } from '../middlewares/rateLimits.js';

const router = Router();

router.get('/site', c.getSite);
router.get('/settings', c.getSettings);
router.get('/packages', c.listPackages);
router.get('/packages/:slug', c.getPackage);
router.get('/tours', c.listTours);
router.get('/vehicles', c.listVehicles);
router.get('/destinations', c.listDestinations);
router.get('/destinations/:slug', c.getDestination);
router.get('/why-choose-us', c.listWhyChooseUs);
router.get('/stats', c.listStats);
router.get('/currency/rates', c.getCurrency);
router.post('/enquiries', enquiryLimiter, c.createEnquiry);

export default router;
