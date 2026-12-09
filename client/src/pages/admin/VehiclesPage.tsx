import AcUnitIcon from '@mui/icons-material/AcUnit';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { vehicles, type VehiclePayload } from '@/api/admin';
import { errorMessage, fieldErrors } from '@/api/client';
import EditDrawer from '@/components/admin/EditDrawer';
import GalleryField from '@/components/admin/GalleryField';
import PageHeader from '@/components/admin/PageHeader';
import StringListField from '@/components/admin/StringListField';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import type { PriceUnit, Vehicle } from '@/types';
import { formatINR, priceUnitLabels } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

const vehicleTypes = ['Sedan', 'SUV', 'MUV', 'Van', 'Tempo Traveller', 'Mini Bus', 'Bus', 'Luxury'];

const empty: VehiclePayload = {
  name: '',
  slug: '',
  type: 'Sedan',
  seats: 4,
  luggage: 2,
  isAC: true,
  features: [],
  price: null,
  priceUnit: 'PER_DAY',
  isActive: true,
  sortOrder: 0,
  images: [],
};

export default function VehiclesPage() {
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<{ id: number | null; data: VehiclePayload } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const q = useQuery({ queryKey: ['admin', 'vehicles'], queryFn: vehicles.list });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const save = useMutation({
    mutationFn: ({ id, data }: { id: number | null; data: VehiclePayload }) => {
      const clean = { ...data, features: data.features.filter((f) => f.trim()) };
      return id ? vehicles.update(id, clean) : vehicles.create(clean);
    },
    onSuccess: (_r, v) => {
      invalidate();
      notify(v.id ? 'Vehicle saved' : 'Vehicle added');
      setEditing(null);
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      notify(errorMessage(err), 'error');
    },
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => vehicles.patch(id, { isActive }),
    onSuccess: invalidate,
    onError: (err) => notify(errorMessage(err), 'error'),
  });

  const open = (v?: Vehicle) => {
    setErrors({});
    setEditing(
      v
        ? {
            id: v.id,
            data: {
              ...empty,
              ...v,
              images: v.images.map((i) => ({ url: i.url, publicId: i.publicId ?? null, alt: i.alt ?? '' })),
            },
          }
        : { id: null, data: empty },
    );
  };
  const set = <K extends keyof VehiclePayload>(key: K, value: VehiclePayload[K]) =>
    setEditing((e) => (e ? { ...e, data: { ...e.data, [key]: value } } : e));

  const remove = async (v: Vehicle) => {
    if (
      !(await confirm({
        title: `Delete "${v.name}"?`,
        message: 'Its photos are removed too. Enquiries are kept.',
        confirmText: 'Delete',
        danger: true,
      }))
    )
      return;
    try {
      await vehicles.remove(v.id);
      invalidate();
      notify('Vehicle deleted');
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const err = (key: string) => (errors[key] ? { error: true, helperText: errors[key] } : {});
  const d = editing?.data;

  return (
    <>
      <PageHeader
        title="Vehicles"
        description="The client's own fleet for airport transfers and sightseeing."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => open()}>
            Add vehicle
          </Button>
        }
      />
      {q.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage(q.error)}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderColor: 'divider', overflowX: 'auto' }}>
        <ResponsiveTable size="small">
          <TableHead>
            <TableRow>
              <TableCell>Vehicle</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="center">Seats</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="center">Live</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {q.isLoading &&
              [0, 1].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton height={44} />
                  </TableCell>
                </TableRow>
              ))}
            {q.data?.map((v) => (
              <TableRow key={v.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', minWidth: { sm: 220 } }}>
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
                      {v.images[0] ? (
                        <Box
                          component="img"
                          src={v.images[0].url}
                          alt=""
                          sx={{ width: 1, height: 1, objectFit: 'cover' }}
                        />
                      ) : (
                        <ImageOutlinedIcon fontSize="small" color="disabled" />
                      )}
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{v.name}</Typography>
                      <Typography
                        color="text.secondary"
                        sx={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        {v.isAC && <AcUnitIcon sx={{ fontSize: 13 }} />} {v.isAC ? 'AC' : 'Non-AC'} ·{' '}
                        {v.luggage} bags
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{v.type}</TableCell>
                <TableCell align="center">{v.seats}</TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {v.price == null
                    ? 'On request'
                    : `${formatINR(v.price)} ${v.priceUnit ? priceUnitLabels[v.priceUnit] : ''}`}
                </TableCell>
                <TableCell align="center">
                  <Switch
                    size="small"
                    checked={v.isActive}
                    onChange={(e) => toggle.mutate({ id: v.id, isActive: e.target.checked })}
                    slotProps={{ input: { 'aria-label': `Show ${v.name} on website` } }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => open(v)} aria-label={`Edit ${v.name}`}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => remove(v)} aria-label={`Delete ${v.name}`}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {q.data?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                  <Typography sx={{ fontWeight: 600 }}>No vehicles yet</Typography>
                  <Button sx={{ mt: 1 }} startIcon={<AddIcon />} onClick={() => open()}>
                    Add the first vehicle
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </ResponsiveTable>
      </Paper>

      <EditDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit vehicle' : 'Add vehicle'}
        onClose={() => setEditing(null)}
        onSubmit={() => editing && save.mutate(editing)}
        saving={save.isPending}
        width={560}
      >
        {d && (
          <Stack spacing={2}>
            <TextField
              label="Name"
              required
              placeholder="Toyota Innova Crysta"
              value={d.name}
              onChange={(e) => set('name', e.target.value)}
              {...err('name')}
            />
            <Autocomplete
              freeSolo
              options={vehicleTypes}
              value={d.type}
              onInputChange={(_e, v) => set('type', v)}
              renderInput={(params) => <TextField {...params} label="Type" required {...err('type')} />}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Seats"
                type="number"
                required
                value={d.seats}
                onChange={(e) => set('seats', Number(e.target.value))}
                sx={{ flex: 1 }}
                slotProps={{ htmlInput: { min: 1 } }}
                {...err('seats')}
              />
              <TextField
                label="Luggage (bags)"
                type="number"
                value={d.luggage}
                onChange={(e) => set('luggage', Number(e.target.value))}
                sx={{ flex: 1 }}
                slotProps={{ htmlInput: { min: 0 } }}
              />
            </Stack>
            <FormControlLabel
              control={<Switch checked={d.isAC} onChange={(e) => set('isAC', e.target.checked)} />}
              label="Air conditioned"
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Price (INR)"
                type="number"
                value={d.price ?? ''}
                onChange={(e) => set('price', e.target.value === '' ? null : Number(e.target.value))}
                helperText="Empty = on request"
                sx={{ flex: 1 }}
                slotProps={{
                  input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
                  htmlInput: { min: 0 },
                }}
              />
              <TextField
                select
                label="Price unit"
                value={d.priceUnit ?? ''}
                onChange={(e) => set('priceUnit', (e.target.value || null) as PriceUnit | null)}
                sx={{ flex: 1 }}
              >
                {Object.entries(priceUnitLabels).map(([k, v]) => (
                  <MenuItem key={k} value={k}>
                    {v}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <StringListField
              label="Features"
              value={d.features}
              onChange={(v) => set('features', v)}
              placeholder="Professional driver"
              addLabel="Add feature"
              max={30}
            />
            <GalleryField
              label="Photos"
              value={d.images}
              onChange={(v) => set('images', v)}
              folder="vehicles"
            />
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <FormControlLabel
                control={<Switch checked={d.isActive} onChange={(e) => set('isActive', e.target.checked)} />}
                label="Show on website"
              />
              <TextField
                size="small"
                label="Order"
                type="number"
                value={d.sortOrder}
                onChange={(e) => set('sortOrder', Number(e.target.value))}
                sx={{ width: 100 }}
              />
            </Stack>
          </Stack>
        )}
      </EditDrawer>
    </>
  );
}
