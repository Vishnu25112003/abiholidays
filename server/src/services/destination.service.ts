import { prisma } from '../config/prisma.js';
import { DestinationCategory, type Prisma } from '../generated/prisma/client.js';
import { ApiError } from '../utils/ApiError.js';
import { uniqueSlug } from '../utils/slug.js';
import type { DestinationInput } from '../validators/destination.validator.js';
import { deleteImages, removedIds } from './image.service.js';
import { packageCardSelect, toCard } from './package.service.js';

const order: Prisma.DestinationOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { name: 'asc' }];

const publicSelect = {
  id: true,
  name: true,
  slug: true,
  category: true,
  region: true,
  tagline: true,
  description: true,
  image: true,
  isFeatured: true,
  showInMenu: true,
  sortOrder: true,
  _count: { select: { packages: { where: { isActive: true } } } },
} satisfies Prisma.DestinationSelect;

type PublicRow = Prisma.DestinationGetPayload<{ select: typeof publicSelect }>;

const withCount = ({ _count, ...d }: PublicRow) => ({ ...d, packageCount: _count.packages });

export function parseCategory(value: unknown): DestinationCategory | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.toUpperCase();
  return v === 'INDIA' || v === 'INTERNATIONAL' ? (v as DestinationCategory) : undefined;
}

// ───────────── Public ─────────────

export async function listPublic(category?: DestinationCategory) {
  const rows = await prisma.destination.findMany({
    where: { isActive: true, ...(category && { category }) },
    orderBy: order,
    select: publicSelect,
  });
  return rows.map(withCount);
}

export async function getPublicBySlug(slug: string) {
  const d = await prisma.destination.findFirst({
    where: { slug, isActive: true },
    select: {
      ...publicSelect,
      packages: {
        where: { isActive: true },
        orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
        select: packageCardSelect,
      },
    },
  });
  if (!d) throw new ApiError(404, 'Destination not found');
  const { packages, ...rest } = d;
  return { ...withCount(rest), packages: packages.map(toCard) };
}

// ───────────── Admin ─────────────

export function listAdmin() {
  return prisma.destination
    .findMany({
      orderBy: [{ category: 'asc' }, ...order],
      select: {
        ...publicSelect,
        isActive: true,
        imagePublicId: true,
        _count: { select: { packages: true } },
      },
    })
    .then((rows) => rows.map(({ _count, ...d }) => ({ ...d, packageCount: _count.packages })));
}

export async function get(id: number) {
  const d = await prisma.destination.findUnique({ where: { id } });
  if (!d) throw new ApiError(404, 'Destination not found');
  return d;
}

const slugExists = (slug: string) => prisma.destination.findUnique({ where: { slug }, select: { id: true } });

async function ensureNameFree(name: string, ignoreId?: number) {
  const found = await prisma.destination.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
    select: { id: true },
  });
  if (found && found.id !== ignoreId) throw new ApiError(409, `A destination named "${name}" already exists`);
}

export async function create(input: DestinationInput) {
  await ensureNameFree(input.name);
  const slug = await uniqueSlug(input.slug || input.name, slugExists);
  return prisma.destination.create({ data: { ...input, slug } });
}

export async function update(id: number, input: Partial<DestinationInput>) {
  const existing = await get(id);
  if (input.name) await ensureNameFree(input.name, id);
  const { slug: _slug, ...fields } = input;
  const data: Prisma.DestinationUpdateInput = { ...fields };
  if (input.slug !== undefined || input.name !== undefined) {
    data.slug = await uniqueSlug(input.slug || input.name || existing.name, slugExists, id);
  }
  const saved = await prisma.destination.update({ where: { id }, data });
  if (input.imagePublicId !== undefined) {
    await deleteImages(removedIds([existing.imagePublicId], [saved.imagePublicId]));
  }
  return saved;
}

/** Deleting a destination only unlinks it from packages; the packages themselves stay. */
export async function remove(id: number) {
  const d = await prisma.destination.delete({ where: { id }, select: { imagePublicId: true } });
  await deleteImages([d.imagePublicId]);
}
