// SAMPLE destinations (India / International) and one sample package for each new place.
// Add-only: existing rows are never overwritten. Empty fields on existing destinations are filled in.
// Used by prisma/seed.ts (fresh installs) and scripts/seed-demo-destinations.ts (live databases).
import type { PrismaClient } from '../src/generated/prisma/client.js';
import { DestinationCategory, PackageListType } from '../src/generated/prisma/client.js';
import { slugify } from '../src/utils/slug.js';

const img = (name: string) => `/samples/destinations/${name}.jpg`;
const { INDIA, INTERNATIONAL } = DestinationCategory;

type DemoDestination = {
  name: string;
  category: DestinationCategory;
  region: string;
  tagline: string;
  description: string;
  image: string;
  isFeatured?: boolean;
};

export const demoDestinations: DemoDestination[] = [
  // ── India ──
  {
    name: 'Kerala',
    category: INDIA,
    region: 'South India',
    tagline: 'Backwaters, tea hills and a slow houseboat night',
    description:
      'Glide through the Alleppey backwaters on a private houseboat, wake up in the misty tea estates of Munnar and finish on the beaches of Kovalam. Kerala is green, calm and easy to travel with family.',
    image: img('kerala'),
    isFeatured: true,
  },
  {
    name: 'Goa',
    category: INDIA,
    region: 'West India',
    tagline: 'Beaches, old churches and long sunsets',
    description:
      'North Goa for beach shacks and nightlife, South Goa for quiet coves like Palolem, and Old Goa for Portuguese churches and spice farms. Ideal for a short break or a honeymoon.',
    image: img('goa'),
  },
  {
    name: 'Kashmir',
    category: INDIA,
    region: 'North India',
    tagline: 'Dal Lake shikaras and snow-capped meadows',
    description:
      'Stay on a carved-wood houseboat on Dal Lake, ride the Gulmarg gondola, and drive through the pine valleys of Pahalgam and Sonmarg. Beautiful in every season.',
    image: img('kashmir'),
  },
  {
    name: 'Rajasthan',
    category: INDIA,
    region: 'North India',
    tagline: 'Forts, palaces and desert camps',
    description:
      'The Pink City of Jaipur, the lakes of Udaipur and a night under the stars in the Jaisalmer dunes. Rajasthan is royal India at its most colourful.',
    image: img('rajasthan'),
  },
  {
    name: 'Himachal Pradesh',
    category: INDIA,
    region: 'North India',
    tagline: 'Manali, Shimla and the high mountain roads',
    description:
      'Colonial Shimla, the apple orchards of Kullu and the snow at Solang and Rohtang. A favourite for families, couples and anyone who wants cool mountain air.',
    image: img('himachal'),
  },
  {
    name: 'Andaman Islands',
    category: INDIA,
    region: 'Bay of Bengal',
    tagline: 'White sand, clear water and coral reefs',
    description:
      'Radhanagar Beach on Havelock, snorkelling at Elephant Beach and the history of the Cellular Jail in Port Blair. India’s best island holiday.',
    image: img('andaman'),
  },
  {
    name: 'Ooty & Kodaikanal',
    category: INDIA,
    region: 'South India',
    tagline: 'Hill stations, tea gardens and toy trains',
    description:
      'Ride the Nilgiri Mountain Railway, walk the Ooty tea gardens and row on Kodaikanal lake. Two classic South Indian hill stations in one easy trip.',
    image: img('ooty'),
  },
  {
    name: 'Varanasi',
    category: INDIA,
    region: 'North India',
    tagline: 'The ghats, the Ganga aarti and Sarnath',
    description:
      'A sunrise boat ride along the ghats, the evening Ganga aarti at Dashashwamedh and a visit to Sarnath. A spiritual journey to one of the oldest cities in the world.',
    image: img('varanasi'),
  },

  // ── International ──
  {
    name: 'Maldives',
    category: INTERNATIONAL,
    region: 'Indian Ocean',
    tagline: 'Water villas over a turquoise lagoon',
    description:
      'Seaplane or speedboat transfers to a private island resort, snorkelling straight from your villa and dinners on the sand. The classic honeymoon.',
    image: img('maldives'),
  },
  {
    name: 'Europe',
    category: INTERNATIONAL,
    region: 'Europe',
    tagline: 'Switzerland, Paris and the Alps',
    description:
      'Paris and the Eiffel Tower, the Swiss Alps at Jungfraujoch and Mt Titlis, and the lakes of Lucerne. Group departures with Indian meals every day.',
    image: img('europe'),
  },
  {
    name: 'Japan',
    category: INTERNATIONAL,
    region: 'East Asia',
    tagline: 'Tokyo, Mt Fuji and old Kyoto',
    description:
      'The neon of Tokyo, a day at Lake Kawaguchiko under Mt Fuji, the bullet train to Kyoto and its temples. Best in cherry-blossom and autumn seasons.',
    image: img('japan'),
  },
  {
    name: 'Vietnam',
    category: INTERNATIONAL,
    region: 'South-East Asia',
    tagline: 'Ha Long Bay, Hanoi and Hoi An',
    description:
      'An overnight cruise among the limestone islands of Ha Long Bay, the old quarter of Hanoi and the lantern streets of Hoi An. Great value and easy visas.',
    image: img('vietnam'),
  },
];

/** Card details for the destinations the first seed already created. Only empty fields are filled. */
const existingDetails: Record<string, Omit<DemoDestination, 'name' | 'category'>> = {
  azerbaijan: {
    region: 'Caucasus',
    tagline: 'Baku’s Flame Towers and the old walled city',
    description: 'Modern Baku, the medieval Icherisheher and the mountain town of Gabala.',
    image: img('azerbaijan'),
  },
  georgia: {
    region: 'Caucasus',
    tagline: 'Tbilisi, Kazbegi and mountain monasteries',
    description: 'Old Tbilisi, the Ananuri fortress and the Gergeti church under Mt Kazbek.',
    image: '/samples/kazbegi-church.jpg',
  },
  armenia: {
    region: 'Caucasus',
    tagline: 'Khor Virap and the view of Mt Ararat',
    description: 'Yerevan, Lake Sevan and the Khor Virap monastery facing Mt Ararat.',
    image: img('armenia'),
  },
  dubai: {
    region: 'Middle East',
    tagline: 'Skyscrapers, desert dunes and a short flight',
    description: 'The Burj Khalifa, a desert safari with dinner, a Marina dhow cruise and Abu Dhabi.',
    image: '/samples/dubai-skyline.jpg',
  },
  singapore: {
    region: 'South-East Asia',
    tagline: 'Sentosa, Gardens by the Bay and Universal Studios',
    description: 'A clean, easy city break that families love, often combined with Malaysia.',
    image: '/samples/singapore-supertrees.jpg',
  },
  malaysia: {
    region: 'South-East Asia',
    tagline: 'Kuala Lumpur, Genting and Langkawi',
    description: 'The Petronas Towers, the Genting Highlands cable car and the beaches of Langkawi.',
    image: img('malaysia'),
  },
  bali: {
    region: 'South-East Asia',
    tagline: 'Rice terraces, temples and island beaches',
    description: 'Ubud’s rice terraces, sunset at Uluwatu and a day trip to Nusa Penida.',
    image: '/samples/bali-ulun-danu.jpg',
  },
  thailand: {
    region: 'South-East Asia',
    tagline: 'Bangkok, Pattaya and the Phi Phi islands',
    description: 'Temples and markets in Bangkok, Coral Island from Pattaya, and Phuket and Krabi.',
    image: img('thailand'),
  },
};

type DemoPackage = {
  title: string;
  destination: string;
  shortDescription: string;
  days: string[]; // one title per day
  startingPrice: number;
  prices: [number, number, number]; // double, triple, single
  countries: [string, number][];
  highlights: string[];
  hotels: [string, string, number][];
  meals: string;
  isGroupDeparture?: boolean;
};

const commonInclusions = [
  'Hotel stay on twin sharing',
  'Daily breakfast',
  'All transfers and sightseeing by private vehicle',
  'Driver allowances, tolls and parking',
];
const commonExclusions = [
  'Airfare unless mentioned',
  'Lunch and personal expenses',
  'Entry tickets not listed',
];

export const demoPackages: DemoPackage[] = [
  {
    title: 'Kerala Backwaters & Hills',
    destination: 'Kerala',
    shortDescription: 'Munnar tea gardens, Thekkady spice trails and a night on an Alleppey houseboat.',
    days: [
      'Arrive Kochi, drive to Munnar',
      'Munnar tea gardens and Mattupetty Dam',
      'Drive to Thekkady, spice plantation walk',
      'Alleppey houseboat cruise with overnight stay',
      'Kochi city tour and departure',
    ],
    startingPrice: 18900,
    prices: [18900, 17400, 27500],
    countries: [['India', 4]],
    highlights: ['Overnight houseboat', 'Munnar tea estates', 'Periyar spice plantation', 'Fort Kochi walk'],
    hotels: [
      ['Munnar', 'Sample 3★ Resort Munnar', 2],
      ['Thekkady', 'Sample 3★ Hotel Thekkady', 1],
      ['Alleppey', 'Deluxe Houseboat', 1],
    ],
    meals: '4 Breakfasts, 1 Lunch, 1 Dinner (houseboat)',
  },
  {
    title: 'Goa Beach Holiday',
    destination: 'Goa',
    shortDescription: 'North and South Goa beaches, Old Goa churches and a Mandovi river cruise.',
    days: [
      'Arrive Goa, evening at leisure',
      'North Goa beaches and Fort Aguada',
      'Old Goa churches and Mandovi river cruise',
      'South Goa: Colva and Palolem',
      'Departure',
    ],
    startingPrice: 14500,
    prices: [14500, 13200, 22800],
    countries: [['India', 4]],
    highlights: ['Calangute & Baga beaches', 'Basilica of Bom Jesus', 'Sunset river cruise', 'Palolem beach'],
    hotels: [['Candolim', 'Sample 4★ Resort Goa', 4]],
    meals: '4 Breakfasts',
  },
  {
    title: 'Kashmir Paradise Tour',
    destination: 'Kashmir',
    shortDescription: 'Dal Lake houseboat, Gulmarg gondola, Pahalgam valleys and Sonmarg glaciers.',
    days: [
      'Arrive Srinagar, shikara ride on Dal Lake',
      'Day trip to Gulmarg, gondola ride',
      'Drive to Pahalgam via saffron fields',
      'Pahalgam: Betaab and Aru valleys',
      'Day trip to Sonmarg',
      'Mughal gardens and departure',
    ],
    startingPrice: 24900,
    prices: [24900, 23200, 36500],
    countries: [['India', 5]],
    highlights: ['Houseboat night on Dal Lake', 'Gulmarg gondola', 'Betaab Valley', 'Thajiwas glacier'],
    hotels: [
      ['Srinagar', 'Deluxe Houseboat Dal Lake', 1],
      ['Pahalgam', 'Sample 3★ Hotel Pahalgam', 2],
      ['Srinagar', 'Sample 3★ Hotel Srinagar', 2],
    ],
    meals: '5 Breakfasts, 5 Dinners',
    isGroupDeparture: true,
  },
  {
    title: 'Royal Rajasthan',
    destination: 'Rajasthan',
    shortDescription: 'Jaipur, Udaipur and Jaisalmer with a night in a desert camp.',
    days: [
      'Arrive Jaipur, evening at Chokhi Dhani',
      'Amber Fort, Hawa Mahal and City Palace',
      'Drive to Jaisalmer',
      'Jaisalmer Fort and Sam dunes camp',
      'Drive to Jodhpur, Mehrangarh Fort',
      'Drive to Udaipur, Lake Pichola boat ride',
      'Departure from Udaipur',
    ],
    startingPrice: 29900,
    prices: [29900, 27800, 44500],
    countries: [['India', 6]],
    highlights: ['Amber Fort', 'Desert camp with folk night', 'Mehrangarh Fort', 'Lake Pichola sunset'],
    hotels: [
      ['Jaipur', 'Sample Heritage Hotel Jaipur', 2],
      ['Jaisalmer', 'Sample Desert Camp', 1],
      ['Jodhpur', 'Sample 3★ Hotel Jodhpur', 1],
      ['Udaipur', 'Sample Lake View Hotel', 2],
    ],
    meals: '6 Breakfasts, 1 Dinner (desert camp)',
  },
  {
    title: 'Shimla Manali Delight',
    destination: 'Himachal Pradesh',
    shortDescription: 'The Mall Road, Kufri snow, Kullu valley rafting and Solang adventure.',
    days: [
      'Arrive Chandigarh, drive to Shimla',
      'Kufri and Shimla Mall Road',
      'Drive to Manali via Kullu',
      'Solang Valley and Atal Tunnel',
      'Manali local: Hadimba temple, Vashisht',
      'Drive back to Chandigarh, departure',
    ],
    startingPrice: 19900,
    prices: [19900, 18400, 29500],
    countries: [['India', 5]],
    highlights: ['Kufri snow point', 'Atal Tunnel', 'Solang Valley', 'Kullu river rafting'],
    hotels: [
      ['Shimla', 'Sample 3★ Hotel Shimla', 2],
      ['Manali', 'Sample 3★ Resort Manali', 3],
    ],
    meals: '5 Breakfasts, 5 Dinners',
    isGroupDeparture: true,
  },
  {
    title: 'Andaman Island Escape',
    destination: 'Andaman Islands',
    shortDescription: 'Port Blair, Havelock’s Radhanagar beach and Neil Island by ferry.',
    days: [
      'Arrive Port Blair, Cellular Jail sound and light show',
      'Ferry to Havelock, Radhanagar Beach',
      'Elephant Beach snorkelling',
      'Ferry to Neil Island, natural bridge',
      'Return to Port Blair, Ross Island',
      'Departure',
    ],
    startingPrice: 27500,
    prices: [27500, 25900, 41000],
    countries: [['India', 5]],
    highlights: ['Radhanagar Beach', 'Snorkelling at Elephant Beach', 'Cellular Jail', 'Neil Island'],
    hotels: [
      ['Port Blair', 'Sample 3★ Hotel Port Blair', 2],
      ['Havelock', 'Sample Beach Resort Havelock', 2],
      ['Neil Island', 'Sample Resort Neil', 1],
    ],
    meals: '5 Breakfasts',
  },
  {
    title: 'Ooty Kodaikanal Hills',
    destination: 'Ooty & Kodaikanal',
    shortDescription: 'Nilgiri toy train, Ooty tea gardens and Kodaikanal’s lake and pine forest.',
    days: [
      'Arrive Coimbatore, drive to Ooty',
      'Nilgiri toy train to Coonoor, tea factory',
      'Ooty lake, botanical garden and Doddabetta',
      'Drive to Kodaikanal',
      'Kodai lake, Coaker’s Walk and pine forest',
      'Drive to Madurai, departure',
    ],
    startingPrice: 16900,
    prices: [16900, 15600, 25200],
    countries: [['India', 5]],
    highlights: ['Nilgiri Mountain Railway', 'Tea factory visit', 'Doddabetta peak', 'Kodai lake boating'],
    hotels: [
      ['Ooty', 'Sample 3★ Hotel Ooty', 3],
      ['Kodaikanal', 'Sample 3★ Resort Kodaikanal', 2],
    ],
    meals: '5 Breakfasts',
  },
  {
    title: 'Varanasi Spiritual Journey',
    destination: 'Varanasi',
    shortDescription: 'Sunrise boat on the Ganga, the evening aarti, Kashi Vishwanath and Sarnath.',
    days: [
      'Arrive Varanasi, evening Ganga aarti',
      'Sunrise boat ride, Kashi Vishwanath temple',
      'Sarnath and the old city lanes',
      'Departure',
    ],
    startingPrice: 12900,
    prices: [12900, 11900, 19800],
    countries: [['India', 3]],
    highlights: ['Ganga aarti at Dashashwamedh', 'Sunrise boat ride', 'Kashi Vishwanath', 'Sarnath'],
    hotels: [['Varanasi', 'Sample 3★ Hotel Varanasi', 3]],
    meals: '3 Breakfasts',
  },
  {
    title: 'Maldives Honeymoon',
    destination: 'Maldives',
    shortDescription: 'A beach villa and a water villa, speedboat transfers and all meals.',
    days: [
      'Arrive Malé, speedboat to the resort',
      'Beach villa, snorkelling on the house reef',
      'Move to the water villa, sunset cruise',
      'Day at leisure, spa or diving',
      'Departure',
    ],
    startingPrice: 89900,
    prices: [89900, 84500, 152000],
    countries: [['Maldives', 4]],
    highlights: ['Water villa stay', 'Sunset dolphin cruise', 'House-reef snorkelling', 'Candle-lit dinner'],
    hotels: [['Maldives', 'Sample 4★ Island Resort', 4]],
    meals: '4 Breakfasts, 4 Lunches, 4 Dinners',
  },
  {
    title: 'Best of Switzerland & Paris',
    destination: 'Europe',
    shortDescription: 'Paris, Mt Titlis, Jungfraujoch and Lucerne with Indian dinners daily.',
    days: [
      'Arrive Paris, Seine cruise',
      'Eiffel Tower and city tour',
      'Disneyland or Louvre (choose one)',
      'TGV to Switzerland',
      'Mt Titlis and Lucerne',
      'Jungfraujoch, top of Europe',
      'Interlaken at leisure',
      'Rhine Falls and departure from Zurich',
    ],
    startingPrice: 189000,
    prices: [189000, 182000, 238000],
    countries: [
      ['France', 3],
      ['Switzerland', 4],
    ],
    highlights: ['Eiffel Tower level 2', 'Jungfraujoch', 'Mt Titlis rotair', 'Seine river cruise'],
    hotels: [
      ['Paris', 'Sample 4★ Hotel Paris', 3],
      ['Zurich region', 'Sample 4★ Hotel Switzerland', 4],
    ],
    meals: '7 Breakfasts, 7 Indian Dinners',
    isGroupDeparture: true,
  },
  {
    title: 'Japan Golden Route',
    destination: 'Japan',
    shortDescription: 'Tokyo, Lake Kawaguchiko under Mt Fuji, the bullet train and Kyoto.',
    days: [
      'Arrive Tokyo',
      'Tokyo: Asakusa, Shibuya and Tokyo Tower',
      'Day trip to Mt Fuji and Lake Kawaguchiko',
      'Bullet train to Kyoto',
      'Kyoto: Fushimi Inari and Kinkaku-ji',
      'Nara deer park, transfer to Osaka',
      'Departure from Osaka',
    ],
    startingPrice: 159000,
    prices: [159000, 152000, 205000],
    countries: [['Japan', 6]],
    highlights: ['Mt Fuji 5th station', 'Shinkansen ride', 'Fushimi Inari gates', 'Nara deer park'],
    hotels: [
      ['Tokyo', 'Sample 4★ Hotel Tokyo', 3],
      ['Kyoto', 'Sample 4★ Hotel Kyoto', 2],
      ['Osaka', 'Sample 4★ Hotel Osaka', 1],
    ],
    meals: '6 Breakfasts',
  },
  {
    title: 'Vietnam Discovery',
    destination: 'Vietnam',
    shortDescription: 'Hanoi’s old quarter, an overnight Ha Long Bay cruise and lantern-lit Hoi An.',
    days: [
      'Arrive Hanoi, old quarter walk',
      'Drive to Ha Long Bay, overnight cruise',
      'Cruise back, fly to Da Nang',
      'Ba Na Hills and the Golden Bridge',
      'Hoi An ancient town',
      'Departure from Da Nang',
    ],
    startingPrice: 64900,
    prices: [64900, 62000, 88500],
    countries: [['Vietnam', 5]],
    highlights: ['Overnight Ha Long cruise', 'Golden Bridge', 'Hoi An lantern town', 'Water puppet show'],
    hotels: [
      ['Hanoi', 'Sample 4★ Hotel Hanoi', 1],
      ['Ha Long Bay', 'Sample Cruise Ship', 1],
      ['Da Nang', 'Sample 4★ Hotel Da Nang', 3],
    ],
    meals: '5 Breakfasts, 1 Lunch, 1 Dinner (cruise)',
  },
];

/** Country names in package rows that mean one of the destinations. Compared in lower case. */
const countryAliases: Record<string, string> = {
  'united arab emirates': 'dubai',
  uae: 'dubai',
  indonesia: 'bali',
  france: 'europe',
  switzerland: 'europe',
};

type Log = (msg: string) => void;

/**
 * Adds the sample destinations and packages. Returns what it did.
 * Never updates a value that is already set, never deletes anything.
 */
export async function seedDemoDestinations(prisma: PrismaClient, log: Log = console.log) {
  const result = { destinationsCreated: 0, destinationsFilled: 0, packagesCreated: 0 };
  const all = await prisma.destination.findMany();
  const byName = new Map(all.map((d) => [d.name.toLowerCase(), d]));
  const anyFeatured = all.some((d) => d.isFeatured);
  const maxSort = all.reduce((m, d) => Math.max(m, d.sortOrder), 0);

  // 1. Fill empty card fields on destinations that already exist.
  for (const d of all) {
    const extra = existingDetails[d.slug] ?? existingDetails[d.name.toLowerCase()];
    if (!extra) continue;
    const data = {
      ...(!d.region && { region: extra.region }),
      ...(!d.tagline && { tagline: extra.tagline }),
      ...(!d.description && { description: extra.description }),
      ...(!d.image && { image: extra.image }),
    };
    if (Object.keys(data).length) {
      await prisma.destination.update({ where: { id: d.id }, data });
      result.destinationsFilled++;
      log(`  filled empty fields on "${d.name}": ${Object.keys(data).join(', ')}`);
    }
  }

  // 2. Create the new destinations that are missing (matched by name, case-insensitive).
  for (const [i, d] of demoDestinations.entries()) {
    if (byName.has(d.name.toLowerCase())) continue;
    let slug = slugify(d.name);
    if (await prisma.destination.findUnique({ where: { slug }, select: { id: true } })) slug = `${slug}-demo`;
    const created = await prisma.destination.create({
      data: { ...d, slug, isFeatured: Boolean(d.isFeatured && !anyFeatured), sortOrder: maxSort + i + 1 },
    });
    byName.set(created.name.toLowerCase(), created);
    result.destinationsCreated++;
    log(`  + destination "${d.name}" (${d.category})`);
  }

  // 3. One sample package per new place, only if its slug is free.
  const maxPkgSort = (await prisma.package.aggregate({ _max: { sortOrder: true } }))._max.sortOrder ?? 0;
  for (const [i, p] of demoPackages.entries()) {
    const slug = slugify(p.title);
    if (await prisma.package.findUnique({ where: { slug }, select: { id: true } })) continue;
    const dest = byName.get(p.destination.toLowerCase());
    const nights = p.days.length - 1;
    const list = (type: PackageListType, items: string[]) =>
      items.map((text, n) => ({ type, text, sortOrder: n }));
    await prisma.package.create({
      data: {
        title: p.title,
        slug,
        shortDescription: p.shortDescription,
        overview: `${p.shortDescription}\n\nThis is sample content – replace it from the admin panel.`,
        durationDays: p.days.length,
        durationNights: nights,
        startingPrice: p.startingPrice,
        priceDouble: p.prices[0],
        priceTriple: p.prices[1],
        priceSingle: p.prices[2],
        groupSize: p.isGroupDeparture ? 'Group of 20–30' : null,
        hotelCategory: p.hotels.some(([, name]) => name.includes('4★')) ? '4 Star' : '3 Star',
        mealsInfo: p.meals,
        departureInfo: '2027 departures',
        bannerImage: dest?.image ?? null,
        isGroupDeparture: p.isGroupDeparture ?? false,
        sortOrder: maxPkgSort + i + 1,
        countries: {
          create: p.countries.map(([countryName, n], k) => ({ countryName, nights: n, sortOrder: k })),
        },
        days: {
          create: p.days.map((title, k) => ({
            dayNumber: k + 1,
            title,
            description: 'Sample itinerary – replace it from the admin panel.',
            sortOrder: k,
          })),
        },
        listItems: {
          create: [
            ...list(PackageListType.HIGHLIGHT, p.highlights),
            ...list(PackageListType.INCLUSION, commonInclusions),
            ...list(PackageListType.EXCLUSION, commonExclusions),
          ],
        },
        hotels: {
          create: p.hotels.map(([city, hotelName, n], k) => ({
            city,
            hotelName,
            category: hotelName.includes('4★') ? '4 Star' : hotelName.includes('3★') ? '3 Star' : null,
            nights: n,
            sortOrder: k,
          })),
        },
        images: dest?.image ? { create: [{ url: dest.image, alt: dest.name, sortOrder: 0 }] } : undefined,
        destinations: dest ? { connect: [{ id: dest.id }] } : undefined,
      },
    });
    result.packagesCreated++;
    log(`  + package "${p.title}"${dest ? ` → ${dest.name}` : ''}`);
  }
  return result;
}

/**
 * Links each package to the destinations its country rows name (e.g. "United Arab Emirates" → Dubai).
 * Only touches packages with no destination yet, so links chosen in admin are never changed.
 */
export async function linkPackageDestinations(prisma: PrismaClient, log: Log = console.log) {
  const destinations = await prisma.destination.findMany({ select: { id: true, name: true, slug: true } });
  const find = (country: string) => {
    const key = country.trim().toLowerCase();
    const target = countryAliases[key] ?? key;
    return destinations.find((d) => d.name.toLowerCase() === target || d.slug === slugify(target));
  };

  const packages = await prisma.package.findMany({
    select: {
      id: true,
      title: true,
      countries: { select: { countryName: true } },
      destinations: { select: { id: true } },
    },
  });

  let added = 0;
  for (const p of packages) {
    if (p.destinations.length) continue;
    const wanted = [
      ...new Set(
        p.countries.map((c) => find(c.countryName)?.id).filter((id): id is number => id !== undefined),
      ),
    ];
    if (!wanted.length) continue;
    await prisma.package.update({
      where: { id: p.id },
      data: { destinations: { connect: wanted.map((id) => ({ id })) } },
    });
    added += wanted.length;
    const names = wanted.map((id) => destinations.find((d) => d.id === id)?.name).join(', ');
    log(`  linked "${p.title}" → ${names}`);
  }
  return { linksAdded: added };
}
