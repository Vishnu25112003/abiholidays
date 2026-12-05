import { prisma } from '../config/prisma.js';

export async function getSummary() {
  const [packages, activePackages, tours, vehicles, newEnquiries, totalEnquiries, latestEnquiries] =
    await prisma.$transaction([
      prisma.package.count(),
      prisma.package.count({ where: { isActive: true } }),
      prisma.tour.count(),
      prisma.vehicle.count(),
      prisma.enquiry.count({ where: { status: 'NEW' } }),
      prisma.enquiry.count(),
      prisma.enquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          fullName: true,
          phone: true,
          serviceType: true,
          itemTitle: true,
          destination: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);
  return {
    counts: { packages, activePackages, tours, vehicles, newEnquiries, totalEnquiries },
    latestEnquiries,
  };
}
