import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Generic CRUD for the simple ordered lists managed in admin:
 * Why choose us items, stats and destinations.
 */
type Delegate = {
  findMany(args: object): Promise<unknown[]>;
  findUnique(args: object): Promise<unknown>;
  create(args: object): Promise<unknown>;
  update(args: object): Promise<unknown>;
  delete(args: object): Promise<unknown>;
};

function makeListService(delegate: Delegate, label: string) {
  const order = [{ sortOrder: 'asc' }, { id: 'asc' }];
  return {
    listPublic: () => delegate.findMany({ where: { isActive: true }, orderBy: order }),
    listAdmin: () => delegate.findMany({ orderBy: order }),
    async get(id: number) {
      const row = await delegate.findUnique({ where: { id } });
      if (!row) throw new ApiError(404, `${label} not found`);
      return row;
    },
    create: (data: object) => delegate.create({ data }),
    update: (id: number, data: object) => delegate.update({ where: { id }, data }),
    remove: (id: number) => delegate.delete({ where: { id } }),
  };
}

export const whyChooseUsService = makeListService(prisma.whyChooseUsItem as unknown as Delegate, 'Item');
export const statService = makeListService(prisma.stat as unknown as Delegate, 'Stat');
export const destinationService = makeListService(prisma.destination as unknown as Delegate, 'Destination');
export type ListService = ReturnType<typeof makeListService>;
