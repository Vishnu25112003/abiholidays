import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

const BASE = 'INR';
const REFRESH_AFTER_MS = 12 * 60 * 60 * 1000;

export async function getSettings() {
  return prisma.currencySetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

const effectiveRate = (r: { liveRate: unknown; manualRate: unknown; useManual: boolean }) =>
  Number(r.useManual && r.manualRate != null ? r.manualRate : r.liveRate);

/** Public data: enabled currencies and the rate used for each (1 INR = rate). */
export async function getPublic() {
  const settings = await getSettings();
  const rows = await prisma.exchangeRate.findMany({
    where: { currencyCode: { in: settings.enabledCurrencies } },
  });
  const rates: Record<string, number> = { [BASE]: 1 };
  let updatedAt: Date | null = null;
  for (const r of rows) {
    if (r.currencyCode !== BASE) rates[r.currencyCode] = effectiveRate(r);
    if (!updatedAt || r.fetchedAt > updatedAt) updatedAt = r.fetchedAt;
  }
  return {
    baseCurrency: BASE,
    enabledCurrencies: settings.enabledCurrencies.filter((c) => c in rates),
    defaultDisplayCurrency: settings.defaultDisplayCurrency,
    isSelectorEnabled: settings.isSelectorEnabled,
    isConverterEnabled: settings.isConverterEnabled,
    rates,
    updatedAt,
  };
}

/** Admin data: settings plus every known currency with live and manual rates. */
export async function getAdmin() {
  const [settings, rows] = await Promise.all([
    getSettings(),
    prisma.exchangeRate.findMany({ orderBy: { currencyCode: 'asc' } }),
  ]);
  return {
    settings,
    rates: rows.map((r) => ({
      currencyCode: r.currencyCode,
      liveRate: Number(r.liveRate),
      manualRate: r.manualRate == null ? null : Number(r.manualRate),
      useManual: r.useManual,
      effectiveRate: effectiveRate(r),
      source: r.source,
      fetchedAt: r.fetchedAt,
    })),
  };
}

export async function updateSettings(data: {
  enabledCurrencies?: string[];
  defaultDisplayCurrency?: string;
  isSelectorEnabled?: boolean;
  isConverterEnabled?: boolean;
}) {
  const current = await getSettings();
  const enabled = data.enabledCurrencies
    ? [...new Set([BASE, ...data.enabledCurrencies.map((c) => c.toUpperCase())])]
    : current.enabledCurrencies;

  const known = new Set(
    (await prisma.exchangeRate.findMany({ select: { currencyCode: true } })).map((r) => r.currencyCode),
  );
  const unknown = enabled.filter((c) => c !== BASE && !known.has(c));
  if (unknown.length) {
    throw new ApiError(400, `No exchange rate available for: ${unknown.join(', ')}. Refresh rates first.`);
  }

  const defaultDisplayCurrency = (
    data.defaultDisplayCurrency ?? current.defaultDisplayCurrency
  ).toUpperCase();
  if (!enabled.includes(defaultDisplayCurrency)) {
    throw new ApiError(400, 'Default display currency must be one of the enabled currencies');
  }

  await prisma.currencySetting.update({
    where: { id: 1 },
    data: {
      enabledCurrencies: enabled,
      defaultDisplayCurrency,
      isSelectorEnabled: data.isSelectorEnabled,
      isConverterEnabled: data.isConverterEnabled,
    },
  });
  return getAdmin();
}

export async function updateRate(code: string, data: { manualRate?: number | null; useManual?: boolean }) {
  const currencyCode = code.toUpperCase();
  if (currencyCode === BASE) throw new ApiError(400, 'INR is the base currency (rate is always 1)');
  const row = await prisma.exchangeRate.findUnique({ where: { currencyCode } });
  if (!row) throw new ApiError(404, `Unknown currency: ${currencyCode}`);

  const manualRate = data.manualRate === undefined ? row.manualRate : data.manualRate;
  const useManual = data.useManual ?? row.useManual;
  if (useManual && manualRate == null) throw new ApiError(400, 'Enter a manual rate before switching to it');

  await prisma.exchangeRate.update({ where: { currencyCode }, data: { manualRate, useManual } });
  return getAdmin();
}

/** Fetches live rates (base INR) and stores every currency returned. */
export async function refreshRates() {
  const res = await fetch(`${env.EXCHANGE_RATE_API_URL.replace(/\/$/, '')}/${BASE}`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new ApiError(502, `Exchange-rate service returned ${res.status}`);
  const body = (await res.json()) as { result?: string; rates?: Record<string, number> };
  if (body.result !== 'success' || !body.rates)
    throw new ApiError(502, 'Exchange-rate service returned no rates');

  const fetchedAt = new Date();
  const entries = Object.entries(body.rates).filter(([code, rate]) => /^[A-Z]{3}$/.test(code) && rate > 0);
  await prisma.$transaction(
    entries.map(([currencyCode, liveRate]) =>
      prisma.exchangeRate.upsert({
        where: { currencyCode },
        update: { liveRate, source: 'api', fetchedAt },
        create: { currencyCode, liveRate, source: 'api', fetchedAt },
      }),
    ),
  );
  return { updated: entries.length, fetchedAt };
}

/** Refreshes only if the stored live rates are older than 12 hours. */
export async function refreshIfStale() {
  const latest = await prisma.exchangeRate.findFirst({
    where: { source: 'api' },
    orderBy: { fetchedAt: 'desc' },
    select: { fetchedAt: true },
  });
  if (latest && Date.now() - latest.fetchedAt.getTime() < REFRESH_AFTER_MS) return null;
  return refreshRates();
}

export const REFRESH_INTERVAL_MS = REFRESH_AFTER_MS;
