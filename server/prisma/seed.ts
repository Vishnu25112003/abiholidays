// Seed script: creates the admin account, default website content and SAMPLE
// packages, tours and vehicles. Safe to run more than once.
// Run with: npm run db:seed
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env.js';
import { defaultSettings, settingKeys } from '../src/config/defaultSettings.js';
import { prisma } from '../src/config/prisma.js';
import { sampleImages } from '../src/config/sampleImages.js';
import { PackageListType, PriceUnit } from '../src/generated/prisma/client.js';
import { slugify } from '../src/utils/slug.js';
import { linkPackageDestinations, seedDemoDestinations } from './demoDestinations.js';

async function seedAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set – skipping admin user.');
    return;
  }
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
  await prisma.adminUser.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: {},
    create: { name: env.ADMIN_NAME, email: env.ADMIN_EMAIL, passwordHash },
  });
  console.log(`Admin user: ${env.ADMIN_EMAIL}`);
}

async function seedSettings() {
  for (const key of settingKeys) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: defaultSettings[key] },
    });
  }

  await prisma.currencySetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });

  // Starting rates (1 INR = x). Replaced by live rates once the server fetches them.
  const rates: Record<string, number> = { INR: 1, USD: 0.0117, AED: 0.043, EUR: 0.0101 };
  for (const [currencyCode, liveRate] of Object.entries(rates)) {
    await prisma.exchangeRate.upsert({
      where: { currencyCode },
      update: {},
      create: { currencyCode, liveRate, source: 'seed' },
    });
  }
}

async function seedLists() {
  if ((await prisma.stat.count()) === 0) {
    await prisma.stat.createMany({
      data: [
        { value: '12+', label: 'Years Experience', sortOrder: 1 },
        { value: '1,500+', label: 'Happy Travellers', sortOrder: 2 },
        { value: '25+', label: 'Destinations', sortOrder: 3 },
        { value: '24/7', label: 'Travel Support', sortOrder: 4 },
      ],
    });
  }

  if ((await prisma.whyChooseUsItem.count()) === 0) {
    const items = [
      ['TravelExplore', 'Destination Expertise', 'Specialists who know every route, season and hidden gem.'],
      ['Groups', 'Group Tour Handling', 'Smooth group departures with experienced tour leaders.'],
      ['Public', 'Global Partner Network', 'Trusted hotels and ground partners in every destination.'],
      ['Sell', 'Best Value Pricing', 'Transparent, competitive prices with no hidden costs.'],
      ['DirectionsCar', 'Own Transportation', 'Comfortable vehicles for airport transfers and sightseeing.'],
      ['Hotel', 'Quality Hotels', 'Carefully selected hotels in great locations.'],
      ['SupportAgent', '24/7 Support', 'We are reachable throughout your trip.'],
      ['Tune', 'Personalised Plans', 'Itineraries tailored to your dates, budget and interests.'],
      ['Handshake', 'B2B & B2C Service', 'Serving direct travellers and travel agents alike.'],
    ];
    await prisma.whyChooseUsItem.createMany({
      data: items.map(([icon, title, description], i) => ({ icon, title, description, sortOrder: i + 1 })),
    });
  }

  if ((await prisma.destination.count()) === 0) {
    const names = ['Azerbaijan', 'Georgia', 'Armenia', 'Dubai', 'Singapore', 'Malaysia', 'Bali', 'Thailand'];
    await prisma.destination.createMany({
      data: names.map((name, i) => ({ name, slug: slugify(name), sortOrder: i + 1 })),
    });
  }
}

type SamplePackage = {
  title: string;
  slug: string;
  shortDescription: string;
  days: number;
  startingPrice: number;
  prices: [number, number, number];
  countries: [string, number][];
  highlights: string[];
  hotels: [string, string, number][];
  showInHero?: boolean;
  isGroupDeparture?: boolean;
};

const samplePackages: SamplePackage[] = [
  {
    title: 'Caucasus Grand Tour',
    slug: 'caucasus-grand-tour',
    shortDescription:
      'Azerbaijan, Georgia and Armenia in one journey – old towns, mountains and monasteries.',
    days: 10,
    startingPrice: 98500,
    prices: [98500, 101000, 127500],
    countries: [
      ['Azerbaijan', 3],
      ['Georgia', 4],
      ['Armenia', 2],
    ],
    highlights: ['Baku Old City', 'Gabala cable car', 'Tbilisi old town', 'Kazbegi mountains', 'Lake Sevan'],
    hotels: [
      ['Baku', 'Sample 4★ Hotel Baku', 3],
      ['Tbilisi', 'Sample 4★ Hotel Tbilisi', 4],
      ['Yerevan', 'Sample 4★ Hotel Yerevan', 2],
    ],
    showInHero: true,
    isGroupDeparture: true,
  },
  {
    title: 'Dubai Delight',
    slug: 'dubai-delight',
    shortDescription: 'Desert safari, Burj Khalifa, Dhow cruise dinner and a full day at Abu Dhabi.',
    days: 5,
    startingPrice: 42500,
    prices: [42500, 40500, 58000],
    countries: [['United Arab Emirates', 4]],
    highlights: [
      'Burj Khalifa 124th floor',
      'Desert safari with BBQ',
      'Marina Dhow cruise',
      'Abu Dhabi city tour',
    ],
    hotels: [['Dubai', 'Sample 4★ Hotel Dubai', 4]],
    showInHero: true,
  },
  {
    title: 'Bali Island Escape',
    slug: 'bali-island-escape',
    shortDescription: 'Beaches, rice terraces, temples and a Nusa Penida day trip.',
    days: 6,
    startingPrice: 54900,
    prices: [54900, 52900, 74000],
    countries: [['Indonesia', 5]],
    highlights: ['Ubud rice terraces', 'Uluwatu temple sunset', 'Nusa Penida tour', 'Kintamani volcano view'],
    hotels: [
      ['Ubud', 'Sample 4★ Resort Ubud', 2],
      ['Kuta', 'Sample 4★ Hotel Kuta', 3],
    ],
    showInHero: true,
  },
  {
    title: 'Singapore & Malaysia Combo',
    slug: 'singapore-malaysia-combo',
    shortDescription: 'Sentosa, Gardens by the Bay, Kuala Lumpur city tour and Genting Highlands.',
    days: 7,
    startingPrice: 68500,
    prices: [68500, 66000, 92000],
    countries: [
      ['Singapore', 3],
      ['Malaysia', 3],
    ],
    highlights: ['Sentosa Island', 'Gardens by the Bay', 'Petronas Towers', 'Genting Highlands'],
    hotels: [
      ['Singapore', 'Sample 4★ Hotel Singapore', 3],
      ['Kuala Lumpur', 'Sample 4★ Hotel KL', 3],
    ],
  },
];

async function seedPackages() {
  if ((await prisma.package.count()) > 0) return;

  for (const [index, p] of samplePackages.entries()) {
    const nights = p.days - 1;
    await prisma.package.create({
      data: {
        title: p.title,
        slug: p.slug,
        shortDescription: p.shortDescription,
        overview: `${p.shortDescription}\n\nThis is sample content – replace it from the admin panel.`,
        durationDays: p.days,
        durationNights: nights,
        startingPrice: p.startingPrice,
        priceDouble: p.prices[0],
        priceTriple: p.prices[1],
        priceSingle: p.prices[2],
        groupSize: p.isGroupDeparture ? 'Standard group of 30' : null,
        hotelCategory: '4 Star',
        mealsInfo: `${nights} Breakfasts, ${nights} Dinners`,
        departureInfo: '2027 departures',
        bannerImage: sampleImages.packages[p.slug]?.[0] ?? null,
        showInHero: p.showInHero ?? false,
        isGroupDeparture: p.isGroupDeparture ?? false,
        sortOrder: index + 1,
        countries: {
          create: p.countries.map(([countryName, n], i) => ({ countryName, nights: n, sortOrder: i })),
        },
        days: {
          create: Array.from({ length: p.days }, (_, i) => ({
            dayNumber: i + 1,
            title:
              i === 0
                ? 'Arrival & transfer to hotel'
                : i === p.days - 1
                  ? 'Departure'
                  : `Day ${i + 1} sightseeing`,
            description: 'Sample itinerary text – replace it from the admin panel.',
            sortOrder: i,
          })),
        },
        listItems: {
          create: [
            ...p.highlights.map((text, i) => ({ type: PackageListType.HIGHLIGHT, text, sortOrder: i })),
            ...[
              'Hotel accommodation',
              'Daily breakfast and dinner',
              'Airport transfers',
              'Sightseeing as per itinerary',
            ].map((text, i) => ({ type: PackageListType.INCLUSION, text, sortOrder: i })),
            ...['International airfare', 'Visa fees', 'Travel insurance', 'Personal expenses'].map(
              (text, i) => ({
                type: PackageListType.EXCLUSION,
                text,
                sortOrder: i,
              }),
            ),
          ],
        },
        hotels: {
          create: p.hotels.map(([city, hotelName, n], i) => ({
            city,
            hotelName,
            category: '4 Star',
            nights: n,
            sortOrder: i,
          })),
        },
        images: {
          create: (sampleImages.packages[p.slug] ?? []).map((url, n) => ({
            url,
            alt: `${p.title} photo ${n + 1}`,
            sortOrder: n + 1,
          })),
        },
      },
    });
  }
}

async function seedToursAndVehicles() {
  if ((await prisma.tour.count()) === 0) {
    const tours = [
      [
        'Desert Safari with BBQ Dinner',
        'desert-safari',
        'Dubai',
        'Dune bashing, camel ride and live shows.',
        'Evening',
        3500,
      ],
      [
        'Nusa Penida Day Trip',
        'nusa-penida-day-trip',
        'Bali',
        'Kelingking beach, Broken beach and Angel’s Billabong.',
        'Full day',
        6200,
      ],
      [
        'Kazbegi Mountain Tour',
        'kazbegi-mountain-tour',
        'Georgia',
        'Ananuri fortress, Gudauri viewpoint and Gergeti church.',
        'Full day',
        4800,
      ],
    ] as const;
    await prisma.tour.createMany({
      data: tours.map(([title, slug, location, shortDescription, duration, price], i) => ({
        title,
        slug,
        location,
        shortDescription,
        description: `${shortDescription} Sample content – replace it from the admin panel.`,
        duration,
        price,
        image: sampleImages.tours[slug] ?? null,
        sortOrder: i + 1,
      })),
    });
  }

  if ((await prisma.vehicle.count()) === 0) {
    const vehicles = [
      {
        name: 'Sedan (Toyota Etios or similar)',
        slug: 'sedan',
        type: 'Sedan',
        seats: 4,
        luggage: 2,
        price: 2500,
      },
      { name: 'Toyota Innova Crysta', slug: 'innova-crysta', type: 'SUV', seats: 7, luggage: 4, price: 3800 },
      {
        name: 'Tempo Traveller',
        slug: 'tempo-traveller',
        type: 'Tempo Traveller',
        seats: 12,
        luggage: 8,
        price: 5500,
      },
    ];
    for (const [i, v] of vehicles.entries()) {
      await prisma.vehicle.create({
        data: {
          ...v,
          isAC: true,
          features: ['Air conditioned', 'Professional driver', 'Clean & sanitised'],
          priceUnit: PriceUnit.PER_DAY,
          sortOrder: i + 1,
          images: {
            create: sampleImages.vehicles[v.slug]
              ? [{ url: sampleImages.vehicles[v.slug], alt: v.name }]
              : [],
          },
        },
      });
    }
  }
}

async function main() {
  await seedAdmin();
  await seedSettings();
  await seedLists();
  await seedPackages();
  await seedToursAndVehicles();
  await linkPackageDestinations(prisma);
  await seedDemoDestinations(prisma);
  console.log('Seed completed.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
