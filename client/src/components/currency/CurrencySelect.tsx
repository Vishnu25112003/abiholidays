import { MenuItem, Select, type SxProps, type Theme } from '@mui/material';
import { useCurrency } from '@/context/CurrencyContext';

/** Header currency picker. Changing it re-prices the whole site. */
export default function CurrencySelect({
  sx,
  tone = 'light',
}: {
  sx?: SxProps<Theme>;
  tone?: 'light' | 'dark';
}) {
  const { currency, setCurrency, currencies, selectorEnabled } = useCurrency();
  if (!selectorEnabled || currencies.length < 2) return null;
  const dark = tone === 'dark';
  return (
    <Select
      size="small"
      value={currency}
      onChange={(e) => setCurrency(e.target.value)}
      inputProps={{ 'aria-label': 'Show prices in' }}
      sx={[
        {
          fontSize: 13,
          fontWeight: 700,
          color: dark ? '#fff' : 'text.primary',
          '& .MuiSelect-select': { py: 0.5, pl: 1.25 },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: dark ? 'rgba(255,255,255,0.35)' : 'divider' },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: dark ? 'rgba(255,255,255,0.7)' : 'text.secondary',
          },
          '& .MuiSvgIcon-root': { color: 'inherit' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {currencies.map((c) => (
        <MenuItem key={c} value={c} sx={{ fontSize: 14, fontWeight: 600 }}>
          {c}
        </MenuItem>
      ))}
    </Select>
  );
}
