import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { uniqueSlug } from '../utils/slug.js';
import type { TourInput } from '../validators/tour-vehicle.validator.js';
import { deleteImages } from './image.service.js';

const slugExists = (slug: string) => prisma.tour.findUnique({ where: { slug }, select: { id: true } });
const order = [{ sortOrder: 'asc' as const }, { id: 'desc' as const }];

export const listPublic = () => prisma.tour.findMany({ where: { isActive: true }, orderBy: order });

export const listAdmin = () =>
  prisma.tour.findMany({ orderBy: order, include: { _count: { select: { enquiries: true } } } });

export async function get(id: number) {
  const tour = await prisma.tour.findUnique({ where: { id } });
  if (!tour) throw new ApiError(404, 'Tour not found');
  return tour;
}

export async function create(input: TourInput) {
  const { slug, ...data } = input;
  return prisma.tour.create({ data: { ...data, slug: await uniqueSlug(slug || input.title, slugExists) } });
}

export async function update(id: number, input: TourInput) {
  const existing = await get(id);
  const { slug, ...data } = input;
  const tour = await prisma.tour.update({
    where: { id },
    data: { ...data, slug: await uniqueSlug(slug || input.title, slugExists, id) },
  });
  if (existing.imagePublicId && existing.imagePublicId !== input.imagePublicId) {
    await deleteImages([existing.imagePublicId]);
  }
  return tour;
}

export const updateFlags = (id: number, data: { isActive?: boolean; sortOrder?: number }) =>
  prisma.tour.update({ where: { id }, data });

export async function remove(id: number) {
  const tour = await prisma.tour.delete({ where: { id } });
  await deleteImages([tour.imagePublicId]);
}
