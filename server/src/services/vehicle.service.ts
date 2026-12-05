import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { uniqueSlug } from '../utils/slug.js';
import type { VehicleInput } from '../validators/tour-vehicle.validator.js';
import { deleteImages, removedIds } from './image.service.js';

const slugExists = (slug: string) => prisma.vehicle.findUnique({ where: { slug }, select: { id: true } });
const order = [{ sortOrder: 'asc' as const }, { id: 'desc' as const }];
const images = { orderBy: { sortOrder: 'asc' as const } };

export const listPublic = () =>
  prisma.vehicle.findMany({ where: { isActive: true }, orderBy: order, include: { images } });

export const listAdmin = () =>
  prisma.vehicle.findMany({
    orderBy: order,
    include: { images, _count: { select: { enquiries: true } } },
  });

export async function get(id: number) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id }, include: { images } });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return vehicle;
}

function imageCreate(input: VehicleInput) {
  return {
    create: input.images.map((img, i) => ({
      url: img.url,
      publicId: img.publicId,
      alt: img.alt,
      sortOrder: i,
    })),
  };
}

export async function create(input: VehicleInput) {
  const { slug, images: _images, ...data } = input;
  return prisma.vehicle.create({
    data: { ...data, slug: await uniqueSlug(slug || input.name, slugExists), images: imageCreate(input) },
    include: { images },
  });
}

export async function update(id: number, input: VehicleInput) {
  const existing = await get(id);
  const { slug, images: _images, ...data } = input;
  const newSlug = await uniqueSlug(slug || input.name, slugExists, id);

  const vehicle = await prisma.$transaction(async (tx) => {
    await tx.vehicleImage.deleteMany({ where: { vehicleId: id } });
    return tx.vehicle.update({
      where: { id },
      data: { ...data, slug: newSlug, images: imageCreate(input) },
      include: { images },
    });
  });

  await deleteImages(
    removedIds(
      existing.images.map((i) => i.publicId),
      input.images.map((i) => i.publicId),
    ),
  );
  return vehicle;
}

export const updateFlags = (id: number, data: { isActive?: boolean; sortOrder?: number }) =>
  prisma.vehicle.update({ where: { id }, data });

export async function remove(id: number) {
  const vehicle = await prisma.vehicle.delete({ where: { id }, include: { images: true } });
  await deleteImages(vehicle.images.map((i) => i.publicId));
}
