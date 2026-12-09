import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import StarIcon from '@mui/icons-material/Star';
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Tab,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { destinations, type DestinationPayload } from '@/api/admin';
import { errorMessage, fieldErrors } from '@/api/client';
import EditDrawer from '@/components/admin/EditDrawer';
import ImageField from '@/components/admin/ImageField';
import PageHeader from '@/components/admin/PageHeader';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import type { DestinationAdmin, DestinationCategory } from '@/types';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

type TabValue = DestinationCategory | 'ALL';

const empty: DestinationPayload = {
  name: '',
  slug: '',
  category: 'INDIA',
  region: '',
  tagline: '',
  description: '',
  image: null,
  imagePublicId: null,
  isFeatured: false,
  showInMenu: true,
  isActive: true,
  sortOrder: 0,
};

const categoryNames: Record<DestinationCategory, string> = { INDIA: 'India', INTERNATIONAL: 'International' };

type Flag = 'isActive' | 'showInMenu' | 'isFeatured';

export default function DestinationsPage() {
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState<TabValue>('INDIA');
  const [editing, setEditing] = useState<{ id: number | null; data: DestinationPayload } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const q = useQuery({ queryKey: ['admin', 'destinations'], queryFn: destinations.list });
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const save = useMutation({
    mutationFn: ({ id, data }: { id: number | null; data: DestinationPayload }) =>
      id ? destinations.update(id, data) : destinations.create(data),
    onSuccess: (saved, v) => {
      invalidate();
      notify(v.id ? 'Destination saved' : 'Destination created');
      setTab(saved.category);
      setEditing(null);
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      notify(errorMessage(err), 'error');
    },
  });

  const toggle = useMutation({
    mutationFn: ({ id, flag, value }: { id: number; flag: Flag; value: boolean }) =>
      destinations.patch(id, { [flag]: value }),
    onSuccess: invalidate,
    onError: (err) => notify(errorMessage(err), 'error'),
  });

  const all = q.data ?? [];
  const rows = tab === 'ALL' ? all : all.filter((d) => d.category === tab);
  const counts = {
    INDIA: all.filter((d) => d.category === 'INDIA').length,
    INTERNATIONAL: all.filter((d) => d.category === 'INTERNATIONAL').length,
  };

  const open = (d?: DestinationAdmin) => {
    setErrors({});
    if (d) {
      const { id, ...rest } = d;
      delete (rest as Partial<DestinationAdmin>).packageCount;
      setEditing({ id, data: { ...empty, ...rest } });
    } else {
      setEditing({ id: null, data: { ...empty, category: tab === 'ALL' ? 'INDIA' : tab } });
    }
  };
  const set = <K extends keyof DestinationPayload>(key: K, value: DestinationPayload[K]) =>
    setEditing((e) => (e ? { ...e, data: { ...e.data, [key]: value } } : e));

  const remove = async (d: DestinationAdmin) => {
    if (
      !(await confirm({
        title: `Delete "${d.name}"?`,
        message:
          d.packageCount > 0
            ? `${d.packageCount} ${d.packageCount === 1 ? 'package is' : 'packages are'} linked to it. The packages are kept; they are only removed from this destination. To hide it for now, turn off "Live" instead.`
            : 'Packages are not affected. To hide it for now, turn off "Live" instead.',
        confirmText: 'Delete',
        danger: true,
      }))
    )
      return;
    try {
      await destinations.remove(d.id);
      invalidate();
      notify('Destination deleted');
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const err = (key: string) => (errors[key] ? { error: true, helperText: errors[key] } : {});
  const d = editing?.data;

  const flagSwitch = (row: DestinationAdmin, flag: Flag, label: string) => (
    <Switch
      size="small"
      color={flag === 'isFeatured' ? 'warning' : 'primary'}
      checked={row[flag]}
      onChange={(e) => toggle.mutate({ id: row.id, flag, value: e.target.checked })}
      slotProps={{ input: { 'aria-label': `${label}: ${row.name}` } }}
    />
  );

  return (
    <>
      <PageHeader
        title="Destinations"
        description="Places shown in the website’s Destinations menu, split into India and International. Link packages to them from each package’s page."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => open()}>
            New destination
          </Button>
        }
      />
      {q.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage(q.error)}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderColor: 'divider', overflow: 'hidden' }}>
        <Tabs
          value={tab}
          onChange={(_, v: TabValue) => setTab(v)}
          sx={{ px: 1.5, borderBottom: 1, borderColor: 'divider' }}
          aria-label="Destination category"
        >
          <Tab value="INDIA" label={`India (${counts.INDIA})`} />
          <Tab value="INTERNATIONAL" label={`International (${counts.INTERNATIONAL})`} />
          <Tab value="ALL" label={`All (${all.length})`} />
        </Tabs>
        <Box sx={{ overflowX: 'auto' }}>
          <ResponsiveTable size="small">
            <TableHead>
              <TableRow>
                <TableCell>Destination</TableCell>
                {tab === 'ALL' && <TableCell>Category</TableCell>}
                <TableCell align="right">Packages</TableCell>
                <TableCell align="center">Live</TableCell>
                <TableCell align="center">In menu</TableCell>
                <TableCell align="center">
                  <Tooltip title="“Destination of the month” on the home page">
                    <span>Featured</span>
                  </Tooltip>
                </TableCell>
                <TableCell align="right">Order</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {q.isLoading &&
                [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={8}>
                      <Skeleton height={44} />
                    </TableCell>
                  </TableRow>
                ))}
              {rows.map((row) => (
                <TableRow key={row.id} hover sx={{ opacity: row.isActive ? 1 : 0.6 }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', minWidth: { sm: 260 } }}>
                      <Box
                        sx={{
                          width: 56,
                          height: 40,
                          borderRadius: 0.5,
                          overflow: 'hidden',
                          bgcolor: 'grey.100',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {row.image ? (
                          <Box component="img" src={row.image} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
                        ) : (
                          <ImageOutlinedIcon fontSize="small" color="disabled" />
                        )}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {row.name}
                          {row.isFeatured && <StarIcon sx={{ fontSize: 15, color: 'warning.main' }} aria-label="Featured" />}
                        </Typography>
                        <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                          {row.region || '—'} · /destinations/{row.slug}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  {tab === 'ALL' && <TableCell>{categoryNames[row.category]}</TableCell>}
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {row.packageCount}
                  </TableCell>
                  <TableCell align="center">{flagSwitch(row, 'isActive', 'Show on website')}</TableCell>
                  <TableCell align="center">{flagSwitch(row, 'showInMenu', 'Show in Destinations menu')}</TableCell>
                  <TableCell align="center">{flagSwitch(row, 'isFeatured', 'Featured')}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {row.sortOrder}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="View on website">
                      <IconButton
                        size="small"
                        component="a"
                        href={`/destinations/${row.slug}`}
                        target="_blank"
                        rel="noopener"
                        aria-label={`View ${row.name} on the website`}
                        disabled={!row.isActive}
                      >
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => open(row)} aria-label={`Edit ${row.name}`}>
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => remove(row)} aria-label={`Delete ${row.name}`}>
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
                      No {tab === 'ALL' ? '' : `${categoryNames[tab]} `}destinations yet
                    </Typography>
                    <Button sx={{ mt: 1 }} startIcon={<AddIcon />} onClick={() => open()}>
                      Add a destination
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </ResponsiveTable>
        </Box>
      </Paper>

      <EditDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit destination' : 'New destination'}
        onClose={() => setEditing(null)}
        onSubmit={() => editing && save.mutate(editing)}
        saving={save.isPending}
      >
        {d && (
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Name"
                required
                placeholder="Kerala"
                value={d.name}
                onChange={(e) => set('name', e.target.value)}
                sx={{ flex: 1.4 }}
                {...err('name')}
              />
              <TextField
                select
                label="Category"
                value={d.category}
                onChange={(e) => set('category', e.target.value as DestinationCategory)}
                sx={{ flex: 1 }}
              >
                <MenuItem value="INDIA">India</MenuItem>
                <MenuItem value="INTERNATIONAL">International</MenuItem>
              </TextField>
            </Stack>
            <TextField
              label="Region label"
              placeholder={d.category === 'INDIA' ? 'South India' : 'Middle East'}
              value={d.region ?? ''}
              onChange={(e) => set('region', e.target.value)}
              helperText="Small label on the card, above the name."
              {...err('region')}
            />
            <TextField
              label="Tagline"
              placeholder="Backwaters, tea hills and a houseboat night"
              value={d.tagline ?? ''}
              onChange={(e) => set('tagline', e.target.value)}
              {...err('tagline')}
            />
            <TextField
              label="Description"
              multiline
              minRows={4}
              value={d.description}
              onChange={(e) => set('description', e.target.value)}
              helperText="Shown at the top of the destination’s page."
              {...err('description')}
            />
            <ImageField
              label="Photo"
              value={{ url: d.image, publicId: d.imagePublicId }}
              onChange={(v) => {
                set('image', v.url);
                set('imagePublicId', v.publicId);
              }}
              folder="destinations"
              aspectRatio="4 / 3"
              helperText="Landscape photo, at least 1600 px wide. Used on cards, in the menu and as the page banner."
            />
            <TextField
              label="Web address"
              value={d.slug ?? ''}
              onChange={(e) => set('slug', e.target.value)}
              helperText="Leave empty to make it from the name."
              slotProps={{ input: { startAdornment: <Typography color="text.secondary" sx={{ fontSize: 14, mr: 0.5 }}>/destinations/</Typography> } }}
              {...err('slug')}
            />
            <Box>
              <FormControlLabel
                control={<Switch checked={d.isActive} onChange={(e) => set('isActive', e.target.checked)} />}
                label="Show on website"
              />
              <FormControlLabel
                control={<Switch checked={d.showInMenu} onChange={(e) => set('showInMenu', e.target.checked)} />}
                label="List in the Destinations menu"
              />
              <FormControlLabel
                control={
                  <Switch color="warning" checked={d.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} />
                }
                label="Destination of the month (home page)"
              />
            </Box>
            <TextField
              size="small"
              label="Order"
              type="number"
              value={d.sortOrder}
              onChange={(e) => set('sortOrder', Number(e.target.value))}
              helperText="Lower numbers show first"
              sx={{ width: 180 }}
            />
          </Stack>
        )}
      </EditDrawer>
    </>
  );
}
