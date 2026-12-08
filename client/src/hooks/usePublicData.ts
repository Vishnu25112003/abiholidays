import { useQuery } from '@tanstack/react-query';
import { getDestination, getPackages, getSite, getTours, getVehicles } from '@/api/public';
import type { Destination } from '@/types';

/** Site-wide content (settings, currency, stats...). Loaded once and shared. */
export const useSite = () =>
  useQuery({ queryKey: ['public', 'site'], queryFn: getSite, staleTime: 5 * 60_000 });

export const usePackages = () => useQuery({ queryKey: ['public', 'packages'], queryFn: () => getPackages() });

export const useTours = () => useQuery({ queryKey: ['public', 'tours'], queryFn: getTours });

export const useVehicles = () => useQuery({ queryKey: ['public', 'vehicles'], queryFn: getVehicles });

/** Active destinations, from the site bundle (already loaded by the layout). */
export function useDestinations() {
  const site = useSite();
  const all: Destination[] = site.data?.destinations ?? [];
  return {
    all,
    india: all.filter((d) => d.category === 'INDIA'),
    international: all.filter((d) => d.category === 'INTERNATIONAL'),
  };
}

export const useDestination = (slug: string) =>
  useQuery({ queryKey: ['public', 'destination', slug], queryFn: () => getDestination(slug), enabled: !!slug });
