import type { PackageCard } from '@/types';

export const durationOptions = [
  { value: '', label: 'Any length' },
  { value: 'short', label: 'Up to 5 nights' },
  { value: 'mid', label: '6 to 9 nights' },
  { value: 'long', label: '10 nights or more' },
];

const lengthTest: Record<string, (nights: number) => boolean> = {
  short: (n) => n <= 5,
  mid: (n) => n >= 6 && n <= 9,
  long: (n) => n >= 10,
};

/** Matches the destination against country names, title and description. */
export function filterPackages(list: PackageCard[], destination: string, length: string) {
  const q = destination.trim().toLowerCase();
  return list.filter((p) => {
    if (length && lengthTest[length] && !lengthTest[length](p.durationNights)) return false;
    if (!q) return true;
    return (
      p.countries.some((c) => c.countryName.toLowerCase().includes(q)) ||
      p.title.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q)
    );
  });
}
