import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import SearchIcon from '@mui/icons-material/Search';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import {
  Alert,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Tab,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { enquiries } from '@/api/admin';
import { errorMessage } from '@/api/client';
import ExportEnquiriesDialog from '@/components/admin/ExportEnquiriesDialog';
import PageHeader from '@/components/admin/PageHeader';
import StatusChip from '@/components/admin/StatusChip';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import type { Enquiry, EnquiryStatus } from '@/types';
import { formatDate, serviceLabels, statusLabels, timeAgo, whatsappLink } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

const statuses: EnquiryStatus[] = ['NEW', 'CONTACTED', 'CONFIRMED', 'CLOSED'];

export default function EnquiriesPage() {
  const [params, setParams] = useSearchParams();
  const status = (params.get('status') as EnquiryStatus | null) ?? undefined;
  const openId = params.get('open') ? Number(params.get('open')) : null;
  const [serviceType, setServiceType] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [exportOpen, setExportOpen] = useState(false);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const q = useQuery({
    queryKey: ['admin', 'enquiries', { status, serviceType, search, page, pageSize }],
    queryFn: () =>
      enquiries.list({
        status,
        serviceType: serviceType || undefined,
        search: search || undefined,
        page: page + 1,
        pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Every enquiry from the website arrives here. Open one to call, WhatsApp or email the traveller and track its status."
        actions={
          <Button variant="contained" startIcon={<FileDownloadOutlinedIcon />} onClick={() => setExportOpen(true)}>
            Export to Excel
          </Button>
        }
      />
      <ExportEnquiriesDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        initial={{ status, serviceType, search }}
      />

      <Paper variant="outlined" sx={{ borderColor: 'divider' }}>
        <Tabs
          value={status ?? 'ALL'}
          onChange={(_e, v: string) => {
            setPage(0);
            setParam('status', v === 'ALL' ? null : v);
          }}
          variant="scrollable"
          sx={{ px: 1, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="ALL" label="All" />
          {statuses.map((s) => (
            <Tab key={s} value={s} label={statusLabels[s]} />
          ))}
        </Tabs>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ p: 2 }}>
          <TextField
            size="small"
            placeholder="Search name, phone, email, destination…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ flex: 1, maxWidth: { sm: 420 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { 'aria-label': 'Search enquiries' },
            }}
          />
          <TextField
            select
            size="small"
            label="Service"
            value={serviceType}
            onChange={(e) => {
              setServiceType(e.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">All services</MenuItem>
            {Object.entries(serviceLabels).map(([k, v]) => (
              <MenuItem key={k} value={k}>
                {v}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {q.isError && (
          <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
            {errorMessage(q.error)}
          </Alert>
        )}

        <Box sx={{ overflowX: 'auto' }}>
          <ResponsiveTable size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Interested in</TableCell>
                <TableCell>Travel dates</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Received</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {q.isLoading &&
                [0, 1, 2, 3].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={7}>
                      <Skeleton />
                    </TableCell>
                  </TableRow>
                ))}
              {q.data?.items.map((e) => (
                <TableRow
                  key={e.id}
                  hover
                  selected={openId === e.id}
                  onClick={() => setParam('open', String(e.id))}
                  sx={{
                    cursor: 'pointer',
                    ...(e.status === 'NEW' && { '& td:first-of-type': { fontWeight: 700 } }),
                  }}
                >
                  <TableCell>{e.fullName}</TableCell>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                    {e.phone}
                  </TableCell>
                  <TableCell>{serviceLabels[e.serviceType]}</TableCell>
                  <TableCell
                    sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {e.itemTitle ?? e.destination ?? '—'}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {e.travelFrom
                      ? `${formatDate(e.travelFrom)}${e.travelTo ? ` – ${formatDate(e.travelTo)}` : ''}`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <StatusChip status={e.status} />
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                    {timeAgo(e.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
              {q.data && q.data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
                    <Typography sx={{ fontWeight: 600 }}>No enquiries found</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 14 }}>
                      {search || status || serviceType
                        ? 'Try a different search or filter.'
                        : 'Enquiries sent from the website will appear here.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </ResponsiveTable>
        </Box>
        <TablePagination
          component="div"
          count={q.data?.total ?? 0}
          page={page}
          onPageChange={(_e, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 20, 50, 100]}
        />
      </Paper>

      <EnquiryDrawer id={openId} onClose={() => setParam('open', null)} />
    </>
  );
}

function EnquiryDrawer({ id, onClose }: { id: number | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const q = useQuery({
    queryKey: ['admin', 'enquiry', id],
    queryFn: () => enquiries.get(id!),
    enabled: id != null,
  });
  const [note, setNote] = useState('');

  useEffect(() => setNote(q.data?.adminNote ?? ''), [q.data?.id, q.data?.adminNote]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const update = useMutation({
    mutationFn: (data: Partial<Pick<Enquiry, 'status' | 'adminNote'>>) => enquiries.update(id!, data),
    onSuccess: () => {
      invalidate();
      notify('Enquiry updated');
    },
    onError: (err) => notify(errorMessage(err), 'error'),
  });

  const remove = async () => {
    if (
      !(await confirm({
        title: 'Delete this enquiry?',
        message: 'This cannot be undone.',
        confirmText: 'Delete',
        danger: true,
      }))
    )
      return;
    try {
      await enquiries.remove(id!);
      invalidate();
      notify('Enquiry deleted');
      onClose();
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const e = q.data;
  const row = (label: string, value: React.ReactNode) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 1, py: 0.75 }}>
      <Typography color="text.secondary" sx={{ fontSize: 13 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 14, wordBreak: 'break-word' }}>{value || '—'}</Typography>
    </Box>
  );

  return (
    <Drawer
      anchor="right"
      open={id != null}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: 1, sm: 460 } } } }}
    >
      <Stack
        direction="row"
        sx={{ px: 2.5, py: 2, alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}
      >
        <Typography sx={{ flex: 1, fontWeight: 700, fontSize: 17 }}>Enquiry #{id}</Typography>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>

      {q.isLoading && (
        <Box sx={{ p: 2.5 }}>
          <Skeleton height={40} />
          <Skeleton height={200} />
        </Box>
      )}
      {q.isError && (
        <Alert severity="error" sx={{ m: 2 }}>
          {errorMessage(q.error)}
        </Alert>
      )}

      {e && (
        <Box sx={{ p: 2.5, overflowY: 'auto' }}>
          <Typography sx={{ fontSize: 20, fontWeight: 700 }}>{e.fullName}</Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13, mb: 2 }}>
            Received {formatDate(e.createdAt, true)}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              startIcon={<CallOutlinedIcon />}
              href={`tel:${e.phone.replace(/\s/g, '')}`}
            >
              Call
            </Button>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<WhatsAppIcon />}
              href={whatsappLink(
                e.phone,
                `Hello ${e.fullName}, thank you for your enquiry with ABI Holidays.`,
              )}
              target="_blank"
              rel="noopener"
            >
              WhatsApp
            </Button>
            {e.email && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<EmailOutlinedIcon />}
                href={`mailto:${e.email}`}
              >
                Email
              </Button>
            )}
          </Stack>

          <Divider sx={{ mb: 1 }} />
          {row('Phone', e.phone)}
          {row('Email', e.email)}
          {row('Service', serviceLabels[e.serviceType])}
          {row(
            'Interested in',
            e.package ? (
              <Box
                component={RouterLink}
                to={`/admin/packages/${e.package.id}`}
                sx={{ color: 'secondary.main' }}
              >
                {e.itemTitle}
              </Box>
            ) : (
              e.itemTitle
            ),
          )}
          {row('Destination', e.destination)}
          {row(
            'Travel dates',
            e.travelFrom && `${formatDate(e.travelFrom)}${e.travelTo ? ` – ${formatDate(e.travelTo)}` : ''}`,
          )}
          {row('Guests', e.guests)}
          {row('Currency viewed', e.currencyShown)}
          {row(
            'Requirements',
            e.requirements && <span style={{ whiteSpace: 'pre-wrap' }}>{e.requirements}</span>,
          )}
          <Divider sx={{ my: 2 }} />

          <TextField
            select
            fullWidth
            size="small"
            label="Status"
            value={e.status}
            onChange={(ev) => update.mutate({ status: ev.target.value as EnquiryStatus })}
            sx={{ mb: 2 }}
          >
            {statuses.map((s) => (
              <MenuItem key={s} value={s}>
                {statusLabels[s]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Internal note"
            placeholder="e.g. Called on Monday, sending quote by Wednesday"
            value={note}
            onChange={(ev) => setNote(ev.target.value)}
          />
          <Stack direction="row" sx={{ mt: 1.5, justifyContent: 'space-between' }}>
            <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={remove}>
              Delete
            </Button>
            <Button
              variant="contained"
              disabled={update.isPending || note === (e.adminNote ?? '')}
              onClick={() => update.mutate({ adminNote: note })}
            >
              Save note
            </Button>
          </Stack>
        </Box>
      )}
    </Drawer>
  );
}
