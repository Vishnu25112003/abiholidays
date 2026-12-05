import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
import { ApiError } from '../utils/ApiError.js';
import type { EnquiryInput } from '../validators/enquiry.validator.js';

/** Saves a public enquiry. Returns null (silently) for bot submissions. */
export async function create(input: EnquiryInput) {
  const { website, ...data } = input;
  if (website) return null; // honeypot filled → bot

  // Look up the item title so the enquiry still makes sense if the item is deleted later.
  let itemTitle: string | null = null;
  if (data.packageId) {
    const p = await prisma.package.findUnique({ where: { id: data.packageId }, select: { title: true } });
    if (!p) data.packageId = null;
    itemTitle = p?.title ?? null;
  } else if (data.tourId) {
    const t = await prisma.tour.findUnique({ where: { id: data.tourId }, select: { title: true } });
    if (!t) data.tourId = null;
    itemTitle = t?.title ?? null;
  } else if (data.vehicleId) {
    const v = await prisma.vehicle.findUnique({ where: { id: data.vehicleId }, select: { name: true } });
    if (!v) data.vehicleId = null;
    itemTitle = v?.name ?? null;
  }

  return prisma.enquiry.create({ data: { ...data, itemTitle }, select: { id: true, createdAt: true } });
}

export async function list(q: {
  status?: Prisma.EnquiryWhereInput['status'];
  serviceType?: Prisma.EnquiryWhereInput['serviceType'];
  search?: string;
  from?: Date;
  to?: Date;
  page: number;
  pageSize: number;
}) {
  const where: Prisma.EnquiryWhereInput = {
    status: q.status,
    serviceType: q.serviceType,
    ...((q.from || q.to) && { createdAt: { gte: q.from, lte: q.to } }),
    ...(q.search && {
      OR: [
        { fullName: { contains: q.search, mode: 'insensitive' } },
        { phone: { contains: q.search } },
        { email: { contains: q.search, mode: 'insensitive' } },
        { destination: { contains: q.search, mode: 'insensitive' } },
        { itemTitle: { contains: q.search, mode: 'insensitive' } },
      ],
    }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
    prisma.enquiry.count({ where }),
  ]);
  return { items, total, page: q.page, pageSize: q.pageSize };
}

export async function get(id: number) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      package: { select: { id: true, title: true, slug: true } },
      tour: { select: { id: true, title: true } },
      vehicle: { select: { id: true, name: true } },
    },
  });
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return enquiry;
}

export const update = (id: number, data: Prisma.EnquiryUpdateInput) =>
  prisma.enquiry.update({ where: { id }, data });

export const remove = (id: number) => prisma.enquiry.delete({ where: { id } });

export const countNew = () => prisma.enquiry.count({ where: { status: 'NEW' } });
