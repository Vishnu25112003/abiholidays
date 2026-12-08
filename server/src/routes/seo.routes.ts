import { Router } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

// Search-engine files served from the site root: /sitemap.xml and /robots.txt.
const router = Router();

const escapeXml = (s: string) =>
  s.replace(
    /[<>&'"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!,
  );

router.get('/sitemap.xml', async (_req, res) => {
  const base = env.SITE_URL.replace(/\/$/, '');
  const packages = await prisma.package.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
    orderBy: { sortOrder: 'asc' },
  });
  const destinations = await prisma.destination.findMany({
    where: { isActive: true },
    select: { slug: true },
    orderBy: { sortOrder: 'asc' },
  });
  const urls = [
    { loc: `${base}/`, priority: '1.0' },
    { loc: `${base}/destinations`, priority: '0.9' },
    { loc: `${base}/packages`, priority: '0.9' },
    { loc: `${base}/tours`, priority: '0.8' },
    { loc: `${base}/vehicles`, priority: '0.8' },
    ...destinations.map((d) => ({ loc: `${base}/destinations/${d.slug}`, priority: '0.8' })),
    ...packages.map((p) => ({
      loc: `${base}/packages/${p.slug}`,
      lastmod: p.updatedAt.toISOString().slice(0, 10),
      priority: '0.8',
    })),
  ];
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${escapeXml(u.loc)}</loc>${'lastmod' in u ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`,
    )
    .join('\n');
  res
    .type('application/xml')
    .set('Cache-Control', 'public, max-age=3600')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    );
});

router.get('/robots.txt', (_req, res) => {
  const base = env.SITE_URL.replace(/\/$/, '');
  res
    .type('text/plain')
    .send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
});

export default router;
