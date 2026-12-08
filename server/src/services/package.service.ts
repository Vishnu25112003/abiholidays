import { prisma } from '../config/prisma.js';
import { type DestinationCategory, PackageListType, type Prisma } from '../generated/prisma/client.js';
import { ApiError } from '../utils/ApiError.js';
import { uniqueSlug } from '../utils/slug.js';
import type { PackageInput } from '../validators/package.validator.js';
import { deleteImages, removedIds } from './image.service.js';

const fullInclude = {
  countries: { orderBy: { sortOrder: 'asc' } },
  days: { orderBy: [{ dayNumber: 'asc' }, { sortOrder: 'asc' }] },
  listItems: { orderBy: { sortOrder: 'asc' } },
  hotels: { orderBy: { sortOrder: 'asc' } },
  images: { orderBy: { sortOrder: 'asc' } },
  destinations: {
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, slug: true, category: true, region: true },
  },
} satisfies Prisma.PackageInclude;

type FullPackage = Prisma.PackageGetPayload<{ include: typeof fullInclude }>;

/** Shapes a package for the API: list items split into highlights / inclusions / exclusions. */
function present(p: FullPackage) {
  const { listItems, ...rest } = p;
  const pick = (type: PackageListType) => listItems.filter((i) => i.type === type).map((i) => i.text);
  return {
    ...rest,
    highlights: pick(PackageListType.HIGHLIGHT),
    inclusions: pick(PackageListType.INCLUSION),
    exclusions: pick(PackageListType.EXCLUSION),
  };
}

export const packageCardSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  durationDays: true,
  durationNights: true,
  startingPrice: true,
  priceDouble: true,
  priceTriple: true,
  priceSingle: true,
  groupSize: true,
  hotelCategory: true,
  mealsInfo: true,
  departureInfo: true,
  bannerImage: true,
  showInHero: true,
  isGroupDeparture: true,
  sortOrder: true,
  countries: { orderBy: { sortOrder: 'asc' }, select: { countryName: true, nights: true } },
  listItems: {
    where: { type: PackageListType.HIGHLIGHT },
    orderBy: { sortOrder: 'asc' },
    select: { text: true },
  },
  destinations: {
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, slug: true, category: true, region: true },
  },
} satisfies Prisma.PackageSelect;

type CardRow = Prisma.PackageGetPayload<{ select: typeof packageCardSelect }>;

/** Card shape for lists: highlights as plain strings. */
export const toCard = ({ listItems, ...p }: CardRow) => ({ ...p, highlights: listItems.map((i) => i.text) });

// ───────────── Public ─────────────

export async function listPublic(filters: {
  hero?: boolean;
  groupDeparture?: boolean;
  category?: DestinationCategory;
  destination?: string;
}) {
  const rows = await prisma.package.findMany({
    where: {
      isActive: true,
      ...(filters.hero !== undefined && { showInHero: filters.hero }),
      ...(filters.groupDeparture !== undefined && { isGroupDeparture: filters.groupDeparture }),
      ...((filters.category || filters.destination) && {
        destinations: {
          some: {
            isActive: true,
            ...(filters.category && { category: filters.category }),
            ...(filters.destination && { slug: filters.destination }),
          },
        },
      }),
    },
    orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    select: packageCardSelect,
  });
  return rows.map(toCard);
}

export async function getPublicBySlug(slug: string) {
  const p = await prisma.package.findFirst({ where: { slug, isActive: true }, include: fullInclude });
  if (!p) throw new ApiError(404, 'Package not found');
  return present(p);
}

// ───────────── Admin ─────────────

export async function listAdmin(search?: string) {
  return prisma.package.findMany({
    where: search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { countries: { some: { countryName: { contains: search, mode: 'insensitive' } } } },
            { destinations: { some: { name: { contains: search, mode: 'insensitive' } } } },
          ],
        }
      : undefined,
    orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    select: {
      id: true,
      title: true,
      slug: true,
      durationDays: true,
      durationNights: true,
      startingPrice: true,
      bannerImage: true,
      showInHero: true,
      isGroupDeparture: true,
      isActive: true,
      sortOrder: true,
      updatedAt: true,
      countries: { orderBy: { sortOrder: 'asc' }, select: { countryName: true, nights: true } },
      destinations: {
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, slug: true, category: true },
      },
      _count: { select: { enquiries: true } },
    },
  });
}

export async function getAdmin(id: number) {
  const p = await prisma.package.findUnique({ where: { id }, include: fullInclude });
  if (!p) throw new ApiError(404, 'Package not found');
  return present(p);
}

function nestedCreate(input: PackageInput) {
  const list = (type: PackageListType, items: string[]) =>
    items.map((text, i) => ({ type, text, sortOrder: i }));
  return {
    countries: { create: input.countries.map((c, i) => ({ ...c, sortOrder: i })) },
    days: { create: input.days.map((d, i) => ({ ...d, sortOrder: i })) },
    listItems: {
      create: [
        ...list(PackageListType.HIGHLIGHT, input.highlights),
        ...list(PackageListType.INCLUSION, input.inclusions),
        ...list(PackageListType.EXCLUSION, input.exclusions),
      ],
    },
    hotels: { create: input.hotels.map((h, i) => ({ ...h, sortOrder: i })) },
    images: {
      create: input.images.map((img, i) => ({
        url: img.url,
        publicId: img.publicId,
        alt: img.alt,
        sortOrder: i,
      })),
    },
  };
}

function scalarData(input: PackageInput) {
  const {
    countries,
    days,
    highlights,
    inclusions,
    exclusions,
    hotels,
    images,
    slug,
    destinationIds,
    ...scalars
  } = input;
  return scalars;
}

/** Destination links as a relation write. `set` replaces the links; destinations themselves are untouched. */
async function destinationLinks(ids: number[]) {
  const unique = [...new Set(ids)];
  if (unique.length) {
    const found = await prisma.destination.count({ where: { id: { in: unique } } });
    if (found !== unique.length) throw new ApiError(400, 'One of the chosen destinations no longer exists');
  }
  return unique.map((id) => ({ id }));
}

const slugExists = (slug: string) => prisma.package.findUnique({ where: { slug }, select: { id: true } });

export async function create(input: PackageInput) {
  const slug = await uniqueSlug(input.slug || input.title, slugExists);
  const links = await destinationLinks(input.destinationIds ?? []);
  const p = await prisma.package.create({
    data: { ...scalarData(input), slug, ...nestedCreate(input), destinations: { connect: links } },
    include: fullInclude,
  });
  return present(p);
}

export async function update(id: number, input: PackageInput) {
  const existing = await prisma.package.findUnique({
    where: { id },
    select: { bannerPublicId: true, images: { select: { publicId: true } } },
  });
  if (!existing) throw new ApiError(404, 'Package not found');

  const slug = await uniqueSlug(input.slug || input.title, slugExists, id);
  const links = input.destinationIds && (await destinationLinks(input.destinationIds));

  // Replace all child rows in one transaction.
  const p = await prisma.$transaction(async (tx) => {
    // Sequential: a transaction runs on one connection.
    await tx.packageCountry.deleteMany({ where: { packageId: id } });
    await tx.packageDay.deleteMany({ where: { packageId: id } });
    await tx.packageListItem.deleteMany({ where: { packageId: id } });
    await tx.packageHotel.deleteMany({ where: { packageId: id } });
    await tx.packageImage.deleteMany({ where: { packageId: id } });
    return tx.package.update({
      where: { id },
      data: {
        ...scalarData(input),
        slug,
        ...nestedCreate(input),
        ...(links && { destinations: { set: links } }),
      },
      include: fullInclude,
    });
  });

  await deleteImages(
    removedIds(
      [existing.bannerPublicId, ...existing.images.map((i) => i.publicId)],
      [input.bannerPublicId, ...input.images.map((i) => i.publicId)],
    ),
  );
  return present(p);
}

export async function updateFlags(id: number, data: Prisma.PackageUpdateInput) {
  return prisma.package.update({
    where: { id },
    data,
    select: { id: true, isActive: true, showInHero: true, isGroupDeparture: true, sortOrder: true },
  });
}

export async function remove(id: number) {
  const p = await prisma.package.delete({
    where: { id },
    select: { bannerPublicId: true, images: { select: { publicId: true } } },
  });
  await deleteImages([p.bannerPublicId, ...p.images.map((i) => i.publicId)]);
}

export async function reorder(items: { id: number; sortOrder: number }[]) {
  await prisma.$transaction(
    items.map((i) => prisma.package.update({ where: { id: i.id }, data: { sortOrder: i.sortOrder } })),
  );
}
