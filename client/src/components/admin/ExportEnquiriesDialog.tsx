import CloseIcon from '@mui/icons-material/Close';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { enquiries, type EnquiryExportOptions } from '@/api/admin';
import { errorMessage } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { EnquiryStatus, ServiceType } from '@/types';
import { serviceLabels, statusLabels } from '@/utils/format';

const statuses: EnquiryStatus[] = ['NEW', 'CONTACTED', 'CONFIRMED', 'CLOSED'];
const services = Object.keys(serviceLabels) as ServiceType[];

/** Same keys and order as the server's export columns. */
const columns: { key: string; label: string; essential?: boolean }[] = [
  { key: 'id', label: 'Enquiry #', essential: true },
  { key: 'receivedAt', label: 'Received date & time', essential: true },
  { key: 'fullName', label: 'Name', essential: true },
  { key: 'phone', label: 'Phone', essential: true },
  { key: 'email', label: 'Email', essential: true },
  { key: 'serviceType', label: 'Service', essential: true },
  { key: 'interestedIn', label: 'Interested in (package / tour / vehicle)', essential: true },
  { key: 'destination', label: 'Destination', essential: true },
  { key: 'travelFrom', label: 'Travel from', essential: true },
  { key: 'travelTo', label: 'Travel to', essential: true },
  { key: 'guests', label: 'Travellers', essential: true },
  { key: 'requirements', label: 'Requirements / message' },
  { key: 'status', label: 'Status', essential: true },
  { key: 'adminNote', label: 'Admin note' },
  { key: 'currencyShown', label: 'Currency the visitor saw' },
  { key: 'updatedAt', label: 'Last updated' },
];
const allKeys = columns.map((c) => c.key);
const essentialKeys = columns.filter((c) => c.essential).map((c) => c.key);

type Range = 'all' | 'today' | '7d' | '30d' | 'thisMonth' | 'lastMonth' | 'thisYear' | 'custom';
const ranges: [Range, string][] = [
  ['all', 'All time'],
  ['today', 'Today'],
  ['7d', 'Last 7 days'],
  ['30d', 'Last 30 days'],
  ['thisMonth', 'This month'],
  ['lastMonth', 'Last month'],
  ['thisYear', 'This year'],
  ['custom', 'Custom dates'],
];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
const fromInput = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Turns the chosen range into from/to instants in the admin's own time zone. */
function rangeDates(r: Range, customFrom: string, customTo: string): { from?: Date; to?: Date } {
  const now = new Date();
  switch (r) {
    case 'today':
      return { from: startOfDay(now), to: endOfDay(now) };
    case '7d':
      return { from: startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)), to: endOfDay(now) };
    case '30d':
      return { from: startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)), to: endOfDay(now) };
    case 'thisMonth':
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: endOfDay(now) };
    case 'lastMonth':
      return {
        from: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        to: endOfDay(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    case 'thisYear':
      return { from: new Date(now.getFullYear(), 0, 1), to: endOfDay(now) };
    case 'custom':
      return {
        from: customFrom ? startOfDay(fromInput(customFrom)) : undefined,
        to: customTo ? endOfDay(fromInput(customTo)) : undefined,
      };
    default:
      return {};
  }
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{label}</Typography>
      {hint && <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.25 }}>{hint}</Typography>}
      <Box sx={{ mt: 1 }}>{children}</Box>
    </Box>
  );
}

function ChipToggles<T extends string>({
  options,
  labels,
  value,
  onChange,
}: {
  options: T[];
  labels: Record<string, string>;
  value: T[];
  onChange: (v: T[]) => void;
}) {
  const all = value.length === 0;
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      <Chip
        label="All"
        color={all ? 'primary' : 'default'}
        variant={all ? 'filled' : 'outlined'}
        onClick={() => onChange([])}
      />
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <Chip
            key={o}
            label={labels[o]}
            color={on ? 'primary' : 'default'}
            variant={on ? 'filled' : 'outlined'}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
          />
        );
      })}
    </Box>
  );
}

/** Admin → Enquiries → Export: download enquiries as an Excel workbook or CSV file. */
export default function ExportEnquiriesDialog({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  /** Filters currently applied on the Enquiries page, used as the starting point. */
  initial: { status?: EnquiryStatus; serviceType?: string; search?: string };
}) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const notify = useToast();
  const [format, setFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [range, setRange] = useState<Range>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [status, setStatus] = useState<EnquiryStatus[]>([]);
  const [service, setService] = useState<ServiceType[]>([]);
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<'newest' | 'oldest'>('newest');
  const [cols, setCols] = useState<string[]>(essentialKeys);
  const [downloading, setDownloading] = useState(false);

  // Start from whatever the page is showing each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    setStatus(initial.status ? [initial.status] : []);
    setService(initial.serviceType ? [initial.serviceType as ServiceType] : []);
    setSearch(initial.search ?? '');
  }, [open, initial.status, initial.serviceType, initial.search]);

  const badCustom = range === 'custom' && !!customFrom && !!customTo && customFrom > customTo;
  const options: EnquiryExportOptions = useMemo(() => {
    const { from, to } = rangeDates(range, customFrom, customTo);
    return {
      format,
      status,
      serviceType: service,
      search: search.trim() || undefined,
      from: from?.toISOString(),
      to: to?.toISOString(),
      columns: cols,
      order,
      tzOffset: new Date().getTimezoneOffset(),
    };
  }, [format, range, customFrom, customTo, status, service, search, cols, order]);

  const countFilters = {
    status: options.status,
    serviceType: options.serviceType,
    search: options.search,
    from: options.from,
    to: options.to,
    tzOffset: options.tzOffset,
  };
  const count = useQuery({
    queryKey: ['admin', 'enquiries', 'export-count', countFilters],
    queryFn: () => enquiries.exportCount(countFilters),
    enabled: open && !badCustom,
  });

  const download = async () => {
    setDownloading(true);
    try {
      const { blob, fileName } = await enquiries.exportFile(options);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      notify(`Downloaded ${fileName}`);
      onClose();
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setDownloading(false);
    }
  };

  const n = count.data?.count;
  const tooMany = n !== undefined && count.data && n > count.data.max;

  return (
    <Dialog open={open} onClose={onClose} fullScreen={phone} fullWidth maxWidth="sm" scroll="paper">
      <DialogTitle sx={{ pr: 6 }}>
        Export enquiries
        <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.5 }}>
          Download enquiries as a spreadsheet. Choose which ones and which details to include.
        </Typography>
        <IconButton aria-label="Close" onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          <Field label="File type">
            <ToggleButtonGroup
              exclusive
              size="small"
              value={format}
              onChange={(_e, v) => v && setFormat(v)}
              aria-label="File type"
            >
              <ToggleButton value="xlsx" sx={{ px: 2 }}>
                Excel (.xlsx)
              </ToggleButton>
              <ToggleButton value="csv" sx={{ px: 2 }}>
                CSV
              </ToggleButton>
            </ToggleButtonGroup>
            <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1 }}>
              {format === 'xlsx'
                ? 'Formatted sheet with filters, frozen header, coloured status and a Summary sheet with totals.'
                : 'Plain comma-separated file for Google Sheets, CRMs or other tools.'}
            </Typography>
          </Field>

          <Field label="Received">
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <TextField select size="small" label="Date range" value={range} onChange={(e) => setRange(e.target.value as Range)}>
                {ranges.map(([k, l]) => (
                  <MenuItem key={k} value={k}>
                    {l}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label="Order"
                value={order}
                onChange={(e) => setOrder(e.target.value as 'newest' | 'oldest')}
              >
                <MenuItem value="newest">Newest first</MenuItem>
                <MenuItem value="oldest">Oldest first</MenuItem>
              </TextField>
            </Box>
            {range === 'custom' && (
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: '1fr 1fr', mt: 1.5 }}>
                <TextField
                  size="small"
                  type="date"
                  label="From"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  size="small"
                  type="date"
                  label="To"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  error={badCustom}
                  helperText={badCustom ? 'Must be after the start date' : undefined}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Box>
            )}
          </Field>

          <Field label="Status">
            <ChipToggles options={statuses} labels={statusLabels} value={status} onChange={setStatus} />
          </Field>

          <Field label="Service">
            <ChipToggles options={services} labels={serviceLabels} value={service} onChange={setService} />
          </Field>

          <Field label="Search" hint="Only enquiries whose name, phone, email, destination or package match.">
            <TextField
              size="small"
              fullWidth
              placeholder="Leave empty to include everyone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>

          <Field label={`Columns (${cols.length} of ${columns.length})`}>
            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
              <Button size="small" onClick={() => setCols(allKeys)}>
                Select all
              </Button>
              <Button size="small" onClick={() => setCols(essentialKeys)}>
                Essentials
              </Button>
              <Button size="small" onClick={() => setCols(['fullName', 'phone', 'email'])}>
                Contacts only
              </Button>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}>
              {columns.map((c) => (
                <FormControlLabel
                  key={c.key}
                  sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 14 } }}
                  control={
                    <Checkbox
                      size="small"
                      checked={cols.includes(c.key)}
                      onChange={(e) =>
                        setCols(
                          e.target.checked
                            ? allKeys.filter((k) => k === c.key || cols.includes(k))
                            : cols.filter((k) => k !== c.key),
                        )
                      }
                    />
                  }
                  label={c.label}
                />
              ))}
            </Box>
          </Field>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Typography sx={{ fontSize: 14 }} role="status" aria-live="polite">
          {badCustom
            ? 'Fix the dates to continue.'
            : count.isLoading
              ? 'Counting…'
              : count.isError
                ? 'Could not count enquiries.'
                : n === 0
                  ? 'No enquiries match these filters.'
                  : (
                    <>
                      <b>{n?.toLocaleString('en-IN')}</b> {n === 1 ? 'enquiry' : 'enquiries'} will be exported
                    </>
                  )}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={downloading ? <CircularProgress size={16} color="inherit" /> : <FileDownloadOutlinedIcon />}
            disabled={downloading || badCustom || !n || cols.length === 0}
            onClick={download}
          >
            {downloading ? 'Preparing…' : `Download ${format === 'xlsx' ? 'Excel' : 'CSV'}`}
          </Button>
        </Stack>
      </DialogActions>
      {tooMany && (
        <Alert severity="warning" sx={{ borderRadius: 0 }}>
          Only the first {count.data!.max.toLocaleString('en-IN')} enquiries fit in one file. Narrow the dates to get the rest.
        </Alert>
      )}
    </Dialog>
  );
}
