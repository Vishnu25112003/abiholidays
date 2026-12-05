/**
 * API smoke test: calls every endpoint against a running server and cleans up
 * whatever it creates. Usage (server running): npm run test:smoke
 */
import '../src/config/loadEnv.js';

const BASE = process.env.SMOKE_BASE_URL ?? `http://localhost:${process.env.PORT ?? 5000}/api`;
let cookie = '';
let passed = 0;
let failed = 0;

async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body !== undefined && !(body instanceof FormData) && { 'Content-Type': 'application/json' }),
      ...(cookie && { Cookie: cookie }),
      ...headers,
    },
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  let data: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

function check(name: string, condition: boolean, extra?: unknown) {
  if (condition) {
    passed++;
    console.log(`  ✔ ${name}`);
  } else {
    failed++;
    console.log(`  ✘ ${name}`, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300));
  }
}

async function main() {
  console.log(`Smoke testing ${BASE}\n`);

  console.log('Public');
  let r = await call('GET', '/health');
  check('health → db connected', r.status === 200 && r.data.database === 'connected', r.data);
  r = await call('GET', '/site');
  check(
    'site bundle',
    r.status === 200 && r.data.settings?.contact && r.data.currency?.rates?.INR === 1,
    r.data,
  );
  r = await call('GET', '/packages');
  check('packages list', r.status === 200 && r.data.length >= 1, r.status);
  const firstSlug = r.data[0]?.slug;
  r = await call('GET', '/packages?hero=true');
  check(
    'hero packages',
    r.status === 200 && r.data.every((p: { showInHero: boolean }) => p.showInHero),
    r.data,
  );
  r = await call('GET', `/packages/${firstSlug}`);
  check(
    'package detail',
    r.status === 200 && Array.isArray(r.data.days) && Array.isArray(r.data.inclusions),
    r.status,
  );
  r = await call('GET', '/packages/does-not-exist');
  check('unknown package → 404', r.status === 404);
  for (const path of ['/tours', '/vehicles', '/destinations', '/why-choose-us', '/stats', '/settings']) {
    r = await call('GET', path);
    check(`GET ${path}`, r.status === 200, r.status);
  }
  r = await call('GET', '/currency/rates');
  check(
    'currency rates',
    r.status === 200 && r.data.rates.INR === 1 && r.data.enabledCurrencies.includes('USD'),
    r.data,
  );

  console.log('\nEnquiry form');
  r = await call('POST', '/enquiries', { fullName: '', phone: 'abc' });
  check('invalid enquiry → 400', r.status === 400 && r.data.errors?.length >= 2, r.data);
  r = await call('POST', '/enquiries', {
    fullName: 'Smoke Test',
    phone: '+91 98765 43210',
    email: 'smoke@example.com',
    serviceType: 'PACKAGE',
    packageId: 1,
    travelFrom: '2027-02-01',
    travelTo: '2027-02-10',
    guests: 2,
    requirements: 'Created by smoke test',
    currencyShown: 'USD',
  });
  check('valid enquiry → 201', r.status === 201 && r.data.id, r.data);
  const enquiryId = r.data.id;
  r = await call('POST', '/enquiries', { fullName: 'Bot', phone: '1234567', website: 'spam.example' });
  check('honeypot enquiry ignored', r.status === 201 && r.data.id === null, r.data);

  console.log('\nAuth');
  r = await call('GET', '/admin/dashboard');
  check('admin without login → 401', r.status === 401);
  r = await call('POST', '/admin/auth/login', { email: process.env.ADMIN_EMAIL, password: 'wrong-password' });
  check('wrong password → 401', r.status === 401);
  r = await call('POST', '/admin/auth/login', {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  check('login → 200 + cookie', r.status === 200 && cookie.startsWith('abi_admin='), r.data);
  r = await call('GET', '/admin/auth/me');
  check('me', r.status === 200 && r.data.admin.email === process.env.ADMIN_EMAIL, r.data);

  console.log('\nAdmin');
  r = await call('GET', '/admin/dashboard');
  check('dashboard', r.status === 200 && r.data.counts.newEnquiries >= 1, r.data);

  const pkg = {
    title: 'Smoke Test Package',
    shortDescription: 'Temporary',
    durationDays: 3,
    durationNights: 2,
    startingPrice: 10000,
    priceDouble: 10000,
    countries: [{ countryName: 'Testland', nights: 2 }],
    days: [
      { dayNumber: 1, title: 'Arrive', description: '' },
      { dayNumber: 2, title: 'Explore', description: 'x' },
    ],
    highlights: ['A'],
    inclusions: ['B'],
    exclusions: ['C'],
    hotels: [{ city: 'Test City', hotelName: 'Test Hotel', nights: 2 }],
    images: [{ url: 'https://picsum.photos/seed/smoke/800/600' }],
  };
  r = await call('POST', '/admin/packages', { ...pkg, durationNights: 5 });
  check('package nights > days → 400', r.status === 400);
  r = await call('POST', '/admin/packages', pkg);
  check(
    'create package',
    r.status === 201 && r.data.slug === 'smoke-test-package' && r.data.days.length === 2,
    r.data,
  );
  const pkgId = r.data.id;
  r = await call('POST', '/admin/packages', pkg);
  check(
    'duplicate title gets unique slug',
    r.status === 201 && r.data.slug === 'smoke-test-package-2',
    r.data?.slug,
  );
  const pkgId2 = r.data.id;
  r = await call('PUT', `/admin/packages/${pkgId}`, { ...pkg, title: 'Smoke Test Package Edited', days: [] });
  check(
    'update package',
    r.status === 200 && r.data.days.length === 0 && r.data.title.endsWith('Edited'),
    r.data,
  );
  r = await call('PATCH', `/admin/packages/${pkgId}`, { isActive: false, showInHero: true });
  check('toggle package flags', r.status === 200 && r.data.isActive === false, r.data);
  r = await call('GET', '/admin/packages?search=smoke');
  check('search packages', r.status === 200 && r.data.length === 2, r.data?.length);
  r = await call('DELETE', `/admin/packages/${pkgId}`);
  check('delete package', r.status === 204);
  await call('DELETE', `/admin/packages/${pkgId2}`);
  r = await call('GET', `/admin/packages/${pkgId}`);
  check('deleted package → 404', r.status === 404);

  r = await call('POST', '/admin/tours', {
    title: 'Smoke Tour',
    location: 'Test',
    shortDescription: 'x',
    price: 500,
  });
  check('create tour', r.status === 201, r.data);
  const tourId = r.data.id;
  r = await call('PUT', `/admin/tours/${tourId}`, {
    title: 'Smoke Tour 2',
    location: 'Test',
    shortDescription: 'y',
  });
  check('update tour', r.status === 200 && r.data.price === null, r.data);
  r = await call('DELETE', `/admin/tours/${tourId}`);
  check('delete tour', r.status === 204);

  r = await call('POST', '/admin/vehicles', {
    name: 'Smoke Van',
    type: 'Van',
    seats: 8,
    features: ['AC'],
    priceUnit: 'PER_DAY',
    price: 3000,
    images: [{ url: 'https://picsum.photos/seed/van/800/600' }],
  });
  check('create vehicle', r.status === 201 && r.data.images.length === 1, r.data);
  const vehicleId = r.data.id;
  r = await call('PATCH', `/admin/vehicles/${vehicleId}`, { isActive: false });
  check('hide vehicle', r.status === 200 && r.data.isActive === false, r.data);
  r = await call('DELETE', `/admin/vehicles/${vehicleId}`);
  check('delete vehicle', r.status === 204);

  r = await call('POST', '/admin/why-choose-us', { icon: 'Star', title: 'Smoke', description: 'x' });
  check('create why-choose-us item', r.status === 201, r.data);
  const whyId = r.data.id;
  r = await call('PATCH', `/admin/why-choose-us/${whyId}`, { isActive: false });
  check('patch why-choose-us item', r.status === 200 && r.data.isActive === false, r.data);
  await call('DELETE', `/admin/why-choose-us/${whyId}`);
  r = await call('POST', '/admin/stats', { value: '9', label: 'Smoke' });
  check('create stat', r.status === 201, r.data);
  await call('DELETE', `/admin/stats/${r.data.id}`);
  r = await call('POST', '/admin/destinations', { name: 'Dubai' });
  check('duplicate destination → 409', r.status === 409, r.data);

  console.log('\nWebsite content');
  r = await call('GET', '/admin/settings/contact');
  check('get contact settings', r.status === 200 && Array.isArray(r.data.phones), r.data);
  const originalContact = r.data;
  r = await call('PUT', '/admin/settings/contact', { ...originalContact, address: 'Smoke test address' });
  check('update contact address', r.status === 200 && r.data.address === 'Smoke test address', r.data);
  r = await call('PUT', '/admin/settings/contact', { ...originalContact, emails: ['not-an-email'] });
  check('invalid contact email → 400', r.status === 400);
  await call('PUT', '/admin/settings/contact', originalContact);
  r = await call('GET', '/admin/settings/unknown');
  check('unknown settings key → 400', r.status === 400);

  console.log('\nCurrency');
  r = await call('POST', '/admin/currency/refresh');
  check('refresh live rates', r.status === 200 && r.data.updated > 100, r.data?.message ?? r.data?.updated);
  r = await call('PUT', '/admin/currency/rates/USD', { useManual: true });
  check('manual without rate → 400', r.status === 400);
  r = await call('PUT', '/admin/currency/rates/USD', { manualRate: 0.012, useManual: true });
  const usd = r.data.rates?.find((x: { currencyCode: string }) => x.currencyCode === 'USD');
  check('manual USD rate used', r.status === 200 && usd.effectiveRate === 0.012, usd);
  r = await call('GET', '/currency/rates');
  check('public sees manual rate', r.data.rates.USD === 0.012, r.data.rates);
  await call('PUT', '/admin/currency/rates/USD', { manualRate: null, useManual: false });
  r = await call('PUT', '/admin/currency', { isConverterEnabled: false });
  check('disable converter', r.status === 200 && r.data.settings.isConverterEnabled === false, r.data);
  await call('PUT', '/admin/currency', { isConverterEnabled: true });
  r = await call('PUT', '/admin/currency', { enabledCurrencies: ['USD'], defaultDisplayCurrency: 'EUR' });
  check('default must be enabled → 400', r.status === 400);

  console.log('\nEnquiries');
  r = await call('GET', '/admin/enquiries?status=NEW&search=Smoke');
  check('list + filter enquiries', r.status === 200 && r.data.total >= 1, r.data);
  r = await call('GET', `/admin/enquiries/${enquiryId}`);
  check('enquiry detail with package', r.status === 200 && r.data.itemTitle && r.data.package, r.data);
  r = await call('PATCH', `/admin/enquiries/${enquiryId}`, { status: 'CONTACTED', adminNote: 'Called' });
  check('update enquiry status', r.status === 200 && r.data.status === 'CONTACTED', r.data);
  r = await call('DELETE', `/admin/enquiries/${enquiryId}`);
  check('delete enquiry', r.status === 204);

  console.log('\nUpload');
  const form = new FormData();
  form.append('images', new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }), 'x.jpg');
  r = await call('POST', '/admin/upload?folder=packages', form);
  check('upload responds (201 or 503 if Cloudinary not set)', [201, 503].includes(r.status), r.data);
  const bad = new FormData();
  bad.append('images', new Blob(['hello'], { type: 'text/plain' }), 'x.txt');
  r = await call('POST', '/admin/upload', bad);
  check('non-image upload → 400', r.status === 400, r.data);

  console.log('\nLogout');
  await call('POST', '/admin/auth/logout');
  cookie = '';
  r = await call('GET', '/admin/auth/me');
  check('after logout → 401', r.status === 401);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
