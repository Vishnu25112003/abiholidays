import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, isProd, secureCookies } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import routes from './routes/index.js';
import seoRoutes from './routes/seo.routes.js';

export const app = express();

// Number of proxies in front of the app (Render = 1; Vercel rewrite + Render = 2) so rate limits see the visitor's IP.
app.set('trust proxy', env.TRUST_PROXY);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        // MUI writes its styles into <style> tags at runtime.
        styleSrc: ["'self'", "'unsafe-inline'"],
        // Cloudinary uploads and image links pasted in the admin panel.
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        // Google Maps embed in the contact section.
        frameSrc: ["'self'", 'https://www.google.com', 'https://maps.google.com'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: secureCookies ? [] : null,
      },
    },
  }),
);
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(isProd ? 'combined' : 'dev'));

app.use('/api', routes);
app.use(seoRoutes);

// Serve the built website (client/dist) when it exists, so one Node app runs the whole site.
const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = env.CLIENT_DIST ? path.resolve(env.CLIENT_DIST) : path.resolve(here, '../../client/dist');
const indexHtml = path.join(clientDist, 'index.html');

if (existsSync(indexHtml)) {
  // File names under /assets contain a content hash, so browsers may keep them for a year.
  app.use('/assets', express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(clientDist, { index: false, maxAge: '1h' }));
  // Any other page address (e.g. /packages/bali) is handled by the React app.
  app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || /^\/(api|assets)\//.test(req.path)) return next();
    res.set('Cache-Control', 'no-cache');
    res.sendFile(indexHtml);
  });
}

app.use(notFound);
app.use(errorHandler);
