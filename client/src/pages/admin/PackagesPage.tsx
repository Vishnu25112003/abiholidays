import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Box,
  Button,
  Chip,
  MenuItem,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { packages } from '@/api/admin';
import { errorMessage } from '@/api/client';
import PageHeader from '@/components/admin/PageHeader';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import type { PackageAdminRow } from '@/types';
import { durationLabel, formatINR } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

export default function PackagesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'' | 'INDIA' | 'INTERNATIONAL' | 'NONE'>('');

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const q = useQuery({
    queryKey: ['admin', 'packages', search],
    queryFn: () => packages.list(search),
    placeholderData: keepPreviousData,
  });
  const heroCount = q.data?.filter((p) => p.showInHero && p.isActive).length ?? 0;
  const rows = (q.data ?? []).filter((p) =>
    !category
      ? true
      : category === 'NONE'
        ? p.destinations.length === 0
        : p.destinations.some((d) => d.category === category),
  );
  const unlinked = q.data?.filter((p) => p.destinations.length === 0).length ?? 0;

  const toggle = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof packages.patch>[1] }) =>
      packages.patch(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
    onError: (err) => notify(errorMessage(err), 'error'),
  });

  const remove = async (p: PackageAdminRow) => {
    const ok = await confirm({
      title: `Delete "${p.title}"?`,
      message: 'The package, its itinerary and its images will be removed. Enquiries about it are kept.',
      confirmText: 'Delete package',
      danger: true,
    });
    if (!ok) return;
    try {
      await packages.remove(p.id);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      notify('Package deleted');
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Packages"
        description="Multi-day holiday packages. Link each one to its destinations so it shows under India or International. Switch on “Hero” to add it to the homepage photo slider (it needs a banner image)."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/admin/packages/new">
            New package
          </Button>
        }
      />

      {heroCount > 8 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {heroCount} packages are in the homepage slider. It shows all of them, but fewer than 8 slides is easier for
          visitors to take in.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderColor: 'divider' }}>
        <Box sx={{ p: 2, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Search by title or country…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ width: 1, maxWidth: 420 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { 'aria-label': 'Search packages' },
            }}
          />
          <TextField
            select
            size="small"
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            sx={{ minWidth: 200 }}
            slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': 'Filter by destination type' } }}
          >
            <MenuItem value="">All destinations</MenuItem>
            <MenuItem value="INDIA">India</MenuItem>
            <MenuItem value="INTERNATIONAL">International</MenuItem>
            <MenuItem value="NONE">Not linked yet ({unlinked})</MenuItem>
          </TextField>
        </Box>
        {q.isError && (
          <Alert severity="error" sx={{ mx: 2, mb: 2 }}>
            {errorMessage(q.error)}
          </Alert>
        )}
        <Box sx={{ overflowX: 'auto' }}>
          <ResponsiveTable size="small">
            <TableHead>
              <TableRow>
                <TableCell>Package</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell align="right">From (pp)</TableCell>
                <TableCell align="center">Live</TableCell>
                <TableCell align="center">Hero</TableCell>
                <TableCell align="center">Group dep.</TableCell>
                <TableCell align="center">Order</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {q.isLoading &&
                [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={8}>
                      <Skeleton height={48} />
                    </TableCell>
                  </TableRow>
                ))}
              {rows.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', minWidth: { sm: 260 } }}>
                      <Box
                        sx={{
                          width: 64,
                          height: 44,
                          flexShrink: 0,
                          borderRadius: 0.5,
                          overflow: 'hidden',
                          bgcolor: 'grey.100',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {p.bannerImage ? (
                          <Box
                            component="img"
                            src={p.bannerImage}
                            alt=""
                            sx={{ width: 1, height: 1, objectFit: 'cover' }}
                          />
                        ) : (
                          <ImageOutlinedIcon fontSize="small" color="disabled" />
                        )}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          component={RouterLink}
                          to={`/admin/packages/${p.id}`}
                          sx={{
                            fontWeight: 600,
                            fontSize: 14,
                            color: 'text.primary',
                            textDecoration: 'none',
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          {p.title}
                        </Typography>
                        <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                          {p.countries.map((c) => `${c.countryName} ${c.nights}N`).join(' · ') ||
                            'No countries'}
                          {p._count.enquiries > 0 && ` · ${p._count.enquiries} enquiries`}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {p.destinations.length ? (
                            p.destinations.map((d) => (
                              <Chip
                                key={d.id}
                                size="small"
                                label={d.name}
                                color={d.category === 'INDIA' ? 'warning' : 'secondary'}
                                variant="outlined"
                                sx={{ height: 20, fontSize: 11 }}
                              />
                            ))
                          ) : (
                            <Chip size="small" label="No destination" sx={{ height: 20, fontSize: 11 }} />
                          )}
                        </Box>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {durationLabel(p.durationDays, p.durationNights)}
                  </TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                    {formatINR(p.startingPrice)}
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      size="small"
                      checked={p.isActive}
                      onChange={(e) => toggle.mutate({ id: p.id, data: { isActive: e.target.checked } })}
                      slotProps={{ input: { 'aria-label': `Show ${p.title} on website` } }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      size="small"
                      color="warning"
                      checked={p.showInHero}
                      onChange={(e) => toggle.mutate({ id: p.id, data: { showInHero: e.target.checked } })}
                      slotProps={{ input: { 'aria-label': `Show ${p.title} in hero` } }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      size="small"
                      color="secondary"
                      checked={p.isGroupDeparture}
                      onChange={(e) =>
                        toggle.mutate({ id: p.id, data: { isGroupDeparture: e.target.checked } })
                      }
                      slotProps={{ input: { 'aria-label': `Mark ${p.title} as group departure` } }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <TextField
                      size="small"
                      type="number"
                      defaultValue={p.sortOrder}
                      onBlur={(e) => {
                        const v = Number(e.target.value);
                        if (v !== p.sortOrder && v >= 0) toggle.mutate({ id: p.id, data: { sortOrder: v } });
                      }}
                      sx={{ width: 72 }}
                      slotProps={{ htmlInput: { min: 0, 'aria-label': `Order of ${p.title}` } }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {!p.isActive && <Chip size="small" label="Hidden" sx={{ mr: 1 }} />}
                    <Tooltip title="View on website">
                      <IconButton
                        size="small"
                        component="a"
                        href={`/packages/${p.slug}`}
                        target="_blank"
                        aria-label="View on website"
                      >
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/admin/packages/${p.id}`)}
                        aria-label={`Edit ${p.title}`}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {q.isSuccess && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} sx={{ py: 6, textAlign: 'center' }}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {search || category ? 'No packages match these filters' : 'No packages yet'}
                    </Typography>
                    {!search && (
                      <Button
                        sx={{ mt: 1 }}
                        startIcon={<AddIcon />}
                        component={RouterLink}
                        to="/admin/packages/new"
                      >
                        Create the first package
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </ResponsiveTable>
        </Box>
      </Paper>
    </>
  );
}
