import { useQuery } from '@tanstack/react-query';
import { getPackages, getSite, getTours, getVehicles } from '@/api/public';

/** Site-wide content (settings, currency, stats...). Loaded once and shared. */
export const useSite = () =>
  useQuery({ queryKey: ['public', 'site'], queryFn: getSite, staleTime: 5 * 60_000 });

export const usePackages = () => useQuery({ queryKey: ['public', 'packages'], queryFn: () => getPackages() });

export const useTours = () => useQuery({ queryKey: ['public', 'tours'], queryFn: getTours });

export const useVehicles = () => useQuery({ queryKey: ['public', 'vehicles'], queryFn: getVehicles });
