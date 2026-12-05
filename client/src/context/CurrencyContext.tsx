import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { PublicCurrency } from '@/types';

const STORAGE_KEY = 'abi_currency';

type CurrencyContextValue = {
  /** Currency chosen in the header; every price on the site is shown in it. */
  currency: string;
  setCurrency: (code: string) => void;
  /** Currencies the admin has enabled (base first). */
  currencies: string[];
  base: string;
  rates: Record<string, number>;
  selectorEnabled: boolean;
  converterEnabled: boolean;
  updatedAt: string | null;
  /** Converts between any two enabled currencies. Rates are "units per 1 base". */
  convert: (amount: number, from: string, to: string) => number | null;
  /** Formats a base-currency (INR) price in the visitor's chosen currency. */
  formatPrice: (amountInBase: number | null | undefined) => string;
  formatMoney: (amount: number, code: string) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const formatters = new Map<string, Intl.NumberFormat>();
/** Prices of 100 or more are shown in whole units; smaller amounts keep two decimals. */
function formatMoney(amount: number, code: string) {
  const whole = Math.abs(amount) >= 100;
  const key = `${code}:${whole}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: whole ? 0 : 2,
      minimumFractionDigits: whole ? 0 : 2,
    });
    formatters.set(key, f);
  }
  return f.format(amount);
}

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function CurrencyProvider({
  data,
  children,
}: {
  data: PublicCurrency | undefined;
  children: ReactNode;
}) {
  const [chosen, setChosen] = useState<string | null>(readStored);

  const base = data?.baseCurrency ?? 'INR';
  const rates = useMemo(() => data?.rates ?? { [base]: 1 }, [data, base]);
  const currencies = useMemo(() => {
    const list = (data?.enabledCurrencies ?? [base]).filter((c) => c in rates);
    return list.includes(base) ? [base, ...list.filter((c) => c !== base)] : [base, ...list];
  }, [data, base, rates]);
  const selectorEnabled = data?.isSelectorEnabled ?? false;

  // A stored choice only counts while the selector is on and the currency is still enabled.
  const fallback =
    data?.defaultDisplayCurrency && currencies.includes(data.defaultDisplayCurrency)
      ? data.defaultDisplayCurrency
      : base;
  const currency = selectorEnabled && chosen && currencies.includes(chosen) ? chosen : fallback;

  const setCurrency = useCallback((code: string) => {
    setChosen(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* private mode: keep it for this visit only */
    }
  }, []);

  const convert = useCallback(
    (amount: number, from: string, to: string) => {
      const rFrom = rates[from];
      const rTo = rates[to];
      if (!rFrom || !rTo) return null;
      return (amount / rFrom) * rTo;
    },
    [rates],
  );

  const formatPrice = useCallback(
    (amountInBase: number | null | undefined) => {
      if (amountInBase == null) return '';
      const value = convert(amountInBase, base, currency);
      return value == null ? formatMoney(amountInBase, base) : formatMoney(value, currency);
    },
    [convert, base, currency],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      currencies,
      base,
      rates,
      selectorEnabled,
      converterEnabled: data?.isConverterEnabled ?? false,
      updatedAt: data?.updatedAt ?? null,
      convert,
      formatPrice,
      formatMoney,
    }),
    [currency, setCurrency, currencies, base, rates, selectorEnabled, data, convert, formatPrice],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
}
