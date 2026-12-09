import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  FormControlLabel,
  MenuItem,
  Skeleton,
  Stack,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { currency } from '@/api/admin';
import { errorMessage } from '@/api/client';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import { useToast } from '@/context/ToastContext';
import type { AdminCurrency } from '@/types';
import { formatDate } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

export default function CurrencyPage() {
  const queryClient = useQueryClient();
  const notify = useToast();
  const q = useQuery({ queryKey: ['admin', 'currency'], queryFn: currency.get });

  const onSaved = (data: AdminCurrency, message: string) => {
    queryClient.setQueryData(['admin', 'currency'], data);
    queryClient.invalidateQueries({ queryKey: ['site'] });
    notify(message);
  };
  const onError = (err: unknown) => notify(errorMessage(err), 'error');

  const settingsMutation = useMutation({
    mutationFn: currency.updateSettings,
    onSuccess: (d) => onSaved(d, 'Currency settings saved'),
    onError,
  });
  const refresh = useMutation({
    mutationFn: currency.refresh,
    onSuccess: (d) => onSaved(d, `Live rates updated (${d.updated} currencies)`),
    onError,
  });

  const s = q.data?.settings;
  const allCodes = q.data?.rates.map((r) => r.currencyCode) ?? [];
  const enabledRates =
    q.data?.rates.filter((r) => s?.enabledCurrencies.includes(r.currencyCode) && r.currencyCode !== 'INR') ??
    [];
  const lastFetched = q.data?.rates.reduce<string | null>(
    (m, r) => (r.source === 'api' && (!m || r.fetchedAt > m) ? r.fetchedAt : m),
    null,
  );

  return (
    <>
      <PageHeader
        title="Currency"
        description="Prices are entered in INR. Visitors can view them in any enabled currency, and use the converter."
        actions={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => refresh.mutate()}
            disabled={refresh.isPending}
          >
            {refresh.isPending ? 'Updating…' : 'Update live rates now'}
          </Button>
        }
      />
      {q.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage(q.error)}
        </Alert>
      )}
      {q.isLoading && <Skeleton variant="rectangular" height={300} />}

      {s && (
        <Stack spacing={3} sx={{ maxWidth: 960 }}>
          <Panel title="Website options">
            <Stack spacing={2.5}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={s.isSelectorEnabled}
                      onChange={(e) => settingsMutation.mutate({ isSelectorEnabled: e.target.checked })}
                    />
                  }
                  label="Currency selector in the header"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={s.isConverterEnabled}
                      onChange={(e) => settingsMutation.mutate({ isConverterEnabled: e.target.checked })}
                    />
                  }
                  label="Currency converter"
                />
              </Box>
              <Autocomplete
                multiple
                options={allCodes}
                value={s.enabledCurrencies}
                onChange={(_e, v) =>
                  settingsMutation.mutate({ enabledCurrencies: v.includes('INR') ? v : ['INR', ...v] })
                }
                renderValue={(value, getItemProps) =>
                  value.map((code, index) => {
                    const { key, ...props } = getItemProps({ index });
                    return <Chip key={key} label={code} size="small" {...props} disabled={code === 'INR'} />;
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Enabled currencies"
                    helperText="INR is always enabled. Type a code such as GBP, SGD or MYR to add it."
                  />
                )}
              />
              <TextField
                select
                label="Default currency for new visitors"
                value={s.defaultDisplayCurrency}
                onChange={(e) => settingsMutation.mutate({ defaultDisplayCurrency: e.target.value })}
                sx={{ maxWidth: 320 }}
              >
                {s.enabledCurrencies.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Panel>

          <Panel
            title="Exchange rates"
            description={`1 INR equals… Live rates refresh automatically every 12 hours${lastFetched ? ` · last update ${formatDate(lastFetched, true)}` : ''}.`}
            noPadding
          >
            <Box sx={{ overflowX: 'auto' }}>
              <ResponsiveTable size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Currency</TableCell>
                    <TableCell align="right">Live rate</TableCell>
                    <TableCell>Manual rate</TableCell>
                    <TableCell>Use</TableCell>
                    <TableCell align="right">₹10,000 shows as</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {enabledRates.map((r) => (
                    <RateRow key={r.currencyCode} rate={r} onSaved={onSaved} onError={onError} />
                  ))}
                  {enabledRates.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                        Enable a currency above to set its rate.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </ResponsiveTable>
            </Box>
          </Panel>
        </Stack>
      )}
    </>
  );
}

function RateRow({
  rate,
  onSaved,
  onError,
}: {
  rate: AdminCurrency['rates'][number];
  onSaved: (d: AdminCurrency, m: string) => void;
  onError: (e: unknown) => void;
}) {
  const [manual, setManual] = useState(rate.manualRate?.toString() ?? '');
  useEffect(() => setManual(rate.manualRate?.toString() ?? ''), [rate.manualRate]);

  const update = useMutation({
    mutationFn: (data: { manualRate?: number | null; useManual?: boolean }) =>
      currency.updateRate(rate.currencyCode, data),
    onSuccess: (d) => onSaved(d, `${rate.currencyCode} rate saved`),
    onError,
  });

  const manualValue = manual === '' ? null : Number(manual);
  const changed = manualValue !== rate.manualRate;

  return (
    <TableRow>
      <TableCell sx={{ fontWeight: 700 }}>{rate.currencyCode}</TableCell>
      <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {rate.liveRate.toFixed(6)}
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <TextField
            size="small"
            type="number"
            placeholder="e.g. 0.012"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            sx={{ width: 140 }}
            slotProps={{
              htmlInput: { step: 'any', min: 0, 'aria-label': `Manual rate for ${rate.currencyCode}` },
            }}
          />
          {changed && (
            <Button
              size="small"
              disabled={update.isPending || (manualValue != null && !(manualValue > 0))}
              onClick={() =>
                update.mutate({ manualRate: manualValue, ...(manualValue == null && { useManual: false }) })
              }
            >
              Save
            </Button>
          )}
        </Stack>
      </TableCell>
      <TableCell>
        <TextField
          select
          size="small"
          value={rate.useManual ? 'manual' : 'live'}
          onChange={(e) => update.mutate({ useManual: e.target.value === 'manual' })}
          sx={{ width: 120 }}
          slotProps={{ htmlInput: { 'aria-label': `Rate source for ${rate.currencyCode}` } }}
        >
          <MenuItem value="live">Live</MenuItem>
          <MenuItem value="manual" disabled={rate.manualRate == null}>
            Manual
          </MenuItem>
        </TextField>
      </TableCell>
      <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
        <Typography component="span" sx={{ fontSize: 14 }}>
          {new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: rate.currencyCode,
            maximumFractionDigits: 2,
          }).format(10000 * rate.effectiveRate)}
        </Typography>
      </TableCell>
    </TableRow>
  );
}
