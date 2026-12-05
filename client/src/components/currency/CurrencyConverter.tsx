import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import { Box, IconButton, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import { brand } from '@/theme/theme';
import { formatDate } from '@/utils/format';

const names = new Intl.DisplayNames(['en'], { type: 'currency' });
const currencyName = (code: string) => {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};

const numberFmt = (v: number) =>
  new Intl.NumberFormat('en', { maximumFractionDigits: v !== 0 && Math.abs(v) < 1 ? 4 : 2 }).format(v);

/** Google-style converter: type an amount, pick two currencies, swap them. */
export default function CurrencyConverter({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { currencies, base, currency, convert, updatedAt } = useCurrency();
  const [amount, setAmount] = useState('1000');
  const [from, setFrom] = useState(base);
  const [to, setTo] = useState(() =>
    currency !== base ? currency : (currencies.find((c) => c !== base) ?? base),
  );

  const value = Number(amount.replace(/,/g, ''));
  const valid = amount.trim() !== '' && Number.isFinite(value) && value >= 0;
  const result = valid ? convert(value, from, to) : null;
  const unit = convert(1, from, to);
  const dark = tone === 'dark';

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const variant = dark ? ('filled' as const) : ('outlined' as const);
  const fieldSx = dark
    ? {
        '& .MuiFilledInput-root': {
          bgcolor: '#fff',
          borderRadius: 1,
          '&:hover, &.Mui-focused': { bgcolor: '#fff' },
          '&::before, &::after': { display: 'none' },
        },
        '& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused': { color: brand.teal },
        '& .MuiFormHelperText-root': { color: brand.goldLight },
      }
    : undefined;

  const select = (label: string, val: string, onChange: (v: string) => void) => (
    <TextField
      select
      variant={variant}
      label={label}
      value={val}
      onChange={(e) => onChange(e.target.value)}
      sx={{ flex: 1, ...fieldSx }}
    >
      {currencies.map((c) => (
        <MenuItem key={c} value={c}>
          <Box component="span" sx={{ fontWeight: 700, mr: 1, minWidth: 40 }}>
            {c}
          </Box>
          <Box component="span" sx={{ color: 'text.secondary', fontSize: 14 }}>
            {currencyName(c)}
          </Box>
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <Box>
      <Box aria-live="polite" sx={{ mb: 2.5 }}>
        <Typography sx={{ fontSize: 15, color: dark ? 'rgba(255,255,255,0.75)' : 'text.secondary' }}>
          {valid ? `${numberFmt(value)} ${currencyName(from)} equals` : 'Enter an amount to convert'}
        </Typography>
        <Typography
          component="p"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 30, sm: 38 },
            lineHeight: 1.15,
            color: dark ? '#fff' : brand.navy,
            fontVariantNumeric: 'tabular-nums',
            overflowWrap: 'anywhere',
          }}
        >
          {result != null ? `${numberFmt(result)} ${currencyName(to)}` : '—'}
        </Typography>
      </Box>

      <TextField
        variant={variant}
        label="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
        fullWidth
        slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': 'Amount to convert' } }}
        error={!valid && amount !== ''}
        helperText={!valid && amount !== '' ? 'Enter a number, for example 2500' : undefined}
        sx={{
          mb: 2,
          ...fieldSx,
          '& input': { fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
        }}
      />

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, alignItems: 'center' }}>
        {select('From', from, setFrom)}
        <Tooltip title="Swap currencies">
          <IconButton
            onClick={swap}
            aria-label="Swap currencies"
            sx={{
              border: 1,
              borderColor: dark ? 'rgba(255,255,255,0.4)' : 'divider',
              color: dark ? '#fff' : brand.teal,
              transition: 'transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
              '&:active': { transform: 'rotate(180deg)' },
            }}
          >
            <SwapHorizIcon sx={{ display: { xs: 'none', sm: 'block' } }} />
            <SwapVertIcon sx={{ display: { xs: 'block', sm: 'none' } }} />
          </IconButton>
        </Tooltip>
        {select('To', to, setTo)}
      </Box>

      <Typography sx={{ mt: 2, fontSize: 13, color: dark ? 'rgba(255,255,255,0.65)' : 'text.secondary' }}>
        {unit != null && `1 ${from} = ${numberFmt(unit)} ${to}`}
        {updatedAt && ` · Rates updated ${formatDate(updatedAt, true)}`}. Indicative rates for planning only.
      </Typography>
    </Box>
  );
}
