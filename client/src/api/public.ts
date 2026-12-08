import { api } from './client';
import type {
  Destination,
  DestinationCategory,
  DestinationDetail,
  PackageCard,
  PackageDetail,
  ServiceType,
  SiteBundle,
  Tour,
  Vehicle,
} from '@/types';

export const getSite = () => api.get<SiteBundle>('/site').then((r) => r.data);

export const getPackages = (params?: { hero?: boolean; groupDeparture?: boolean }) =>
  api.get<PackageCard[]>('/packages', { params }).then((r) => r.data);

export const getDestinations = (category?: DestinationCategory) =>
  api.get<Destination[]>('/destinations', { params: { category } }).then((r) => r.data);

export const getDestination = (slug: string) =>
  api.get<DestinationDetail>(`/destinations/${slug}`).then((r) => r.data);

export const getPackage = (slug: string) => api.get<PackageDetail>(`/packages/${slug}`).then((r) => r.data);

export const getTours = () => api.get<Tour[]>('/tours').then((r) => r.data);

export const getVehicles = () => api.get<Vehicle[]>('/vehicles').then((r) => r.data);

export type EnquiryPayload = {
  fullName: string;
  phone: string;
  email?: string;
  serviceType: ServiceType;
  destination?: string;
  travelFrom?: string;
  travelTo?: string;
  guests?: number;
  requirements?: string;
  packageId?: number | null;
  tourId?: number | null;
  vehicleId?: number | null;
  currencyShown?: string;
  website?: string;
};

export const sendEnquiry = (payload: EnquiryPayload) =>
  api.post<{ id: number; message?: string }>('/enquiries', payload).then((r) => r.data);
