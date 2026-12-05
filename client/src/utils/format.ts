const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatINR = (amount: number | null | undefined) => (amount == null ? '—' : inr.format(amount));

export function formatDate(value: string | Date | null | undefined, withTime = false) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime && { hour: '2-digit', minute: '2-digit' }),
  });
}

/** "2 hours ago" style label for recent dates. */
export function timeAgo(value: string | Date) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return formatDate(value);
}

export const durationLabel = (days: number, nights: number) => `${days}D / ${nights}N`;

/** wa.me link with an optional pre-filled message. */
export function whatsappLink(number: string, message?: string) {
  const digits = number.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export const serviceLabels: Record<string, string> = {
  PACKAGE: 'Package',
  TOUR: 'Tour',
  VEHICLE: 'Vehicle',
  FLIGHT: 'Flight',
  HOTEL: 'Hotel',
  GENERAL: 'General',
};

export const statusLabels: Record<string, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CONFIRMED: 'Confirmed',
  CLOSED: 'Closed',
};

export const priceUnitLabels: Record<string, string> = {
  PER_DAY: 'per day',
  PER_TRIP: 'per trip',
  PER_KM: 'per km',
};

/** "Azerbaijan · Georgia · Armenia" */
export const countriesLine = (p: { countries: { countryName: string }[] }) =>
  p.countries.map((c) => c.countryName).join(' · ');
