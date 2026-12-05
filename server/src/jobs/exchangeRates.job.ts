import { REFRESH_INTERVAL_MS, refreshIfStale } from '../services/currency.service.js';

async function run() {
  try {
    const result = await refreshIfStale();
    if (result) console.log(`Exchange rates refreshed (${result.updated} currencies)`);
  } catch (err) {
    // Keep using the last saved rates.
    console.warn('Exchange-rate refresh failed:', err instanceof Error ? err.message : err);
  }
}

/** Refreshes live rates at startup (if stale) and then every 12 hours. */
export function startExchangeRateJob() {
  void run();
  const timer = setInterval(run, REFRESH_INTERVAL_MS);
  timer.unref();
  return timer;
}
