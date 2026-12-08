import type { Destination, PackageCard } from '@/types';

export const durationOptions = [
  { value: '', label: 'Any length' },
  { value: 'short', label: 'Up to 5 nights' },
  { value: 'mid', label: '6 to 9 nights' },
  { value: 'long', label: '10 nights or more' },
];

export const categoryOptions = [
  { value: '', label: 'All' },
  { value: 'india', label: 'India' },
  { value: 'international', label: 'International' },
] as const;

const lengthTest: Record<string, (nights: number) => boolean> = {
  short: (n) => n <= 5,
  mid: (n) => n >= 6 && n <= 9,
  long: (n) => n >= 10,
};

const textMatch = (p: PackageCard, q: string) =>
  p.countries.some((c) => c.countryName.toLowerCase().includes(q)) ||
  p.title.toLowerCase().includes(q) ||
  p.shortDescription.toLowerCase().includes(q);

/** The destination a ?destination= value means: its slug or its name (older links use the name). */
export function findDestination(destinations: Destination[], value: string) {
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  return destinations.find((d) => d.slug === v || d.name.toLowerCase() === v);
}

/**
 * Filters by India / International, destination and trip length.
 * Packages linked to destinations are matched by those links; packages not linked yet
 * fall back to matching the text against their countries, title and description.
 */
export function filterPackages(
  list: PackageCard[],
  opts: { destination: string; length: string; category: string; destinations: Destination[] },
) {
  const dest = findDestination(opts.destinations, opts.destination);
  const q = opts.destination.trim().toLowerCase();
  const cat = opts.category === 'india' ? 'INDIA' : opts.category === 'international' ? 'INTERNATIONAL' : '';
  return list.filter((p) => {
    const links = p.destinations ?? [];
    if (opts.length && lengthTest[opts.length] && !lengthTest[opts.length](p.durationNights)) return false;
    if (cat) {
      if (links.length ? !links.some((d) => d.category === cat) : cat === 'INDIA') return false;
    }
    if (!q) return true;
    if (dest && links.length) return links.some((d) => d.id === dest.id);
    return textMatch(p, dest ? dest.name.toLowerCase() : q);
  });
}
