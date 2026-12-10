import type {
  Admin,
  AdminCurrency,
  Dashboard,
  DestinationAdmin,
  Enquiry,
  EnquiryStatus,
  ImageInput,
  PackageAdminRow,
  PackageDetail,
  Paged,
  SiteSettings,
  Stat,
  Tour,
  UploadedImage,
  Vehicle,
  WhyChooseUsItem,
} from '@/types';
import { api } from './client';

const get = async <T>(url: string, params?: object) => (await api.get<T>(url, { params })).data;
const post = async <T>(url: string, body?: unknown) => (await api.post<T>(url, body)).data;
const put = async <T>(url: string, body?: unknown) => (await api.put<T>(url, body)).data;
const patch = async <T>(url: string, body?: unknown) => (await api.patch<T>(url, body)).data;
const del = async (url: string, body?: unknown) => {
  await api.delete(url, { data: body });
};

// ── Auth ──
export const auth = {
  me: () => get<{ admin: Admin }>('/admin/auth/me').then((r) => r.admin),
  login: (email: string, password: string) =>
    post<{ admin: Admin }>('/admin/auth/login', { email, password }).then((r) => r.admin),
  logout: () => post('/admin/auth/logout'),
  changePassword: (currentPassword: string, newPassword: string) =>
    put('/admin/auth/password', { currentPassword, newPassword }),
  updateProfile: (data: { name: string; email: string }) =>
    put<{ admin: Admin }>('/admin/auth/profile', data).then((r) => r.admin),
};

export const dashboard = () => get<Dashboard>('/admin/dashboard');

// ── Packages ──
export type PackagePayload = Omit<
  PackageDetail,
  'id' | 'slug' | 'images' | 'countries' | 'days' | 'hotels' | 'sortOrder' | 'destinations'
> & {
  slug?: string | null;
  sortOrder: number;
  images: ImageInput[];
  destinationIds: number[];
  countries: PackageDetail['countries'];
  days: PackageDetail['days'];
  hotels: PackageDetail['hotels'];
};

export const packages = {
  list: (search?: string) => get<PackageAdminRow[]>('/admin/packages', { search: search || undefined }),
  get: (id: number) => get<PackageDetail>(`/admin/packages/${id}`),
  create: (data: PackagePayload) => post<PackageDetail>('/admin/packages', data),
  update: (id: number, data: PackagePayload) => put<PackageDetail>(`/admin/packages/${id}`, data),
  patch: (
    id: number,
    data: Partial<Pick<PackageAdminRow, 'isActive' | 'showInHero' | 'isGroupDeparture' | 'sortOrder'>>,
  ) => patch(`/admin/packages/${id}`, data),
  remove: (id: number) => del(`/admin/packages/${id}`),
};

// ── Tours & vehicles ──
export type TourPayload = Omit<Tour, 'id' | 'slug' | '_count'> & { slug?: string | null };
export const tours = {
  list: () => get<Tour[]>('/admin/tours'),
  create: (data: TourPayload) => post<Tour>('/admin/tours', data),
  update: (id: number, data: TourPayload) => put<Tour>(`/admin/tours/${id}`, data),
  patch: (id: number, data: { isActive?: boolean; sortOrder?: number }) => patch(`/admin/tours/${id}`, data),
  remove: (id: number) => del(`/admin/tours/${id}`),
};

export type VehiclePayload = Omit<Vehicle, 'id' | 'slug' | '_count' | 'images'> & {
  slug?: string | null;
  images: ImageInput[];
};
export const vehicles = {
  list: () => get<Vehicle[]>('/admin/vehicles'),
  create: (data: VehiclePayload) => post<Vehicle>('/admin/vehicles', data),
  update: (id: number, data: VehiclePayload) => put<Vehicle>(`/admin/vehicles/${id}`, data),
  patch: (id: number, data: { isActive?: boolean; sortOrder?: number }) =>
    patch(`/admin/vehicles/${id}`, data),
  remove: (id: number) => del(`/admin/vehicles/${id}`),
};

// ── Simple lists ──
function listApi<T extends { id: number }>(base: string) {
  return {
    list: () => get<T[]>(base),
    create: (data: Omit<T, 'id'>) => post<T>(base, data),
    update: (id: number, data: Omit<T, 'id'>) => put<T>(`${base}/${id}`, data),
    patch: (id: number, data: Partial<Omit<T, 'id'>>) => patch<T>(`${base}/${id}`, data),
    remove: (id: number) => del(`${base}/${id}`),
  };
}
export const whyChooseUs = listApi<WhyChooseUsItem>('/admin/why-choose-us');
export const stats = listApi<Stat>('/admin/stats');

// ── Destinations ──
export type DestinationPayload = Omit<DestinationAdmin, 'id' | 'packageCount' | 'slug'> & { slug?: string | null };
export const destinations = {
  list: () => get<DestinationAdmin[]>('/admin/destinations'),
  create: (data: DestinationPayload) => post<DestinationAdmin>('/admin/destinations', data),
  update: (id: number, data: DestinationPayload) => put<DestinationAdmin>(`/admin/destinations/${id}`, data),
  patch: (id: number, data: Partial<DestinationPayload>) =>
    patch<DestinationAdmin>(`/admin/destinations/${id}`, data),
  remove: (id: number) => del(`/admin/destinations/${id}`),
};

// ── Website content ──
export const settings = {
  all: () => get<SiteSettings>('/admin/settings'),
  update: <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    put<SiteSettings[K]>(`/admin/settings/${key}`, value),
};

// ── Currency ──
export const currency = {
  get: () => get<AdminCurrency>('/admin/currency'),
  updateSettings: (data: Partial<AdminCurrency['settings']>) => put<AdminCurrency>('/admin/currency', data),
  updateRate: (code: string, data: { manualRate?: number | null; useManual?: boolean }) =>
    put<AdminCurrency>(`/admin/currency/rates/${code}`, data),
  refresh: () => post<AdminCurrency & { updated: number }>('/admin/currency/refresh'),
};

// ── Enquiries ──
export type EnquiryFilters = {
  status?: EnquiryStatus;
  serviceType?: string;
  search?: string;
  page: number;
  pageSize: number;
};
export type EnquiryExportOptions = {
  format: 'xlsx' | 'csv';
  status: string[];
  serviceType: string[];
  search?: string;
  from?: string;
  to?: string;
  columns: string[];
  order: 'newest' | 'oldest';
  tzOffset: number;
};
const exportParams = (o: Partial<EnquiryExportOptions>) => ({
  ...o,
  status: o.status?.join(',') || undefined,
  serviceType: o.serviceType?.join(',') || undefined,
  columns: o.columns?.join(',') || undefined,
});

export const enquiries = {
  exportCount: (o: Omit<EnquiryExportOptions, 'format' | 'columns' | 'order'>) =>
    get<{ count: number; max: number }>('/admin/enquiries/export/count', exportParams(o)),
  /** Downloads the file; the name comes from the server (abi-holidays-enquiries-YYYY-MM-DD.xlsx). */
  exportFile: async (o: EnquiryExportOptions) => {
    const res = await api.get<Blob>('/admin/enquiries/export', { params: exportParams(o), responseType: 'blob' });
    const cd = String(res.headers['content-disposition'] ?? '');
    const fileName = /filename="?([^";]+)"?/.exec(cd)?.[1] ?? `enquiries.${o.format}`;
    return { blob: res.data, fileName };
  },
  list: (f: EnquiryFilters) => get<Paged<Enquiry>>('/admin/enquiries', f),
  get: (id: number) => get<Enquiry>(`/admin/enquiries/${id}`),
  newCount: () => get<{ count: number }>('/admin/enquiries/new-count').then((r) => r.count),
  update: (id: number, data: { status?: EnquiryStatus; adminNote?: string | null }) =>
    patch<Enquiry>(`/admin/enquiries/${id}`, data),
  remove: (id: number) => del(`/admin/enquiries/${id}`),
};

// ── Images ──
export type UploadFolder = 'packages' | 'destinations' | 'tours' | 'vehicles' | 'content' | 'general';
export async function uploadImages(files: File[], folder: UploadFolder) {
  const form = new FormData();
  files.forEach((f) => form.append('images', f));
  return (await api.post<{ images: UploadedImage[] }>(`/admin/upload?folder=${folder}`, form)).data.images;
}
export const deleteUpload = (publicId: string) => del('/admin/upload', { publicId });
