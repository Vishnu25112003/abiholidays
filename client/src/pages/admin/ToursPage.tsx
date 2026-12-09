import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  IconButton,
  InputAdornment,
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
import { tours, type TourPayload } from '@/api/admin';
import { errorMessage, fieldErrors } from '@/api/client';
import EditDrawer from '@/components/admin/EditDrawer';
import ImageField from '@/components/admin/ImageField';
import PageHeader from '@/components/admin/PageHeader';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import type { Tour } from '@/types';
import { formatINR } from '@/utils/format';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

const empty: TourPayload = {
  title: '',
  slug: '',
  location: '',
  shortDescription: '',
  description: '',
  duration: '',
  price: null,
  image: null,
  imagePublicId: null,
  isActive: true,
  sortOrder: 0,
};

export default function ToursPage() {
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<{ id: number | null; data: TourPayload } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const q = useQuery({ queryKey: ['admin', 'tours'], queryFn: tours.list });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const save = useMutation({
    mutationFn: ({ id, data }: { id: number | null; data: TourPayload }) =>
      id ? tours.update(id, data) : tours.create(data),
    onSuccess: (_r, v) => {
      invalidate();
      notify(v.id ? 'Tour saved' : 'Tour created');
      setEditing(null);
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      notify(errorMessage(err), 'error');
    },
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => tours.patch(id, { isActive }),
    onSuccess: invalidate,
    onError: (err) => notify(errorMessage(err), 'error'),
  });

  const open = (t?: Tour) => {
    setErrors({});
    setEditing(t ? { id: t.id, data: { ...empty, ...t } } : { id: null, data: empty });
  };
  const set = <K extends keyof TourPayload>(key: K, value: TourPayload[K]) =>
    setEditing((e) => (e ? { ...e, data: { ...e.data, [key]: value } } : e));

  const remove = async (t: Tour) => {
    if (
      !(await confirm({
        title: `Delete "${t.title}"?`,
        message: 'Enquiries about this tour are kept.',
        confirmText: 'Delete',
        danger: true,
      }))
    )
      return;
    try {
      await tours.remove(t.id);
      invalidate();
      notify('Tour deleted');
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const err = (key: string) => (errors[key] ? { error: true, helperText: errors[key] } : {});
  const d = editing?.data;

  return (
    <>
      <PageHeader
        title="Tours"
        description="Day tours and activities. They are enquiry-based; the price is optional."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => open()}>
            New tour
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
              <TableCell>Tour</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="center">Live</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {q.isLoading &&
              [0, 1].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton height={44} />
                  </TableCell>
                </TableRow>
              ))}
            {q.data?.map((t) => (
              <TableRow key={t.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', minWidth: { sm: 240 } }}>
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
                      {t.image ? (
                        <Box
                          component="img"
                          src={t.image}
                          alt=""
                          sx={{ width: 1, height: 1, objectFit: 'cover' }}
                        />
                      ) : (
                        <ImageOutlinedIcon fontSize="small" color="disabled" />
                      )}
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{t.title}</Typography>
                      <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                        {t.location}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{t.duration ?? '—'}</TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {t.price == null ? 'On request' : formatINR(t.price)}
                </TableCell>
                <TableCell align="center">
                  <Switch
                    size="small"
                    checked={t.isActive}
                    onChange={(e) => toggle.mutate({ id: t.id, isActive: e.target.checked })}
                    slotProps={{ input: { 'aria-label': `Show ${t.title} on website` } }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => open(t)} aria-label={`Edit ${t.title}`}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => remove(t)} aria-label={`Delete ${t.title}`}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {q.data?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
                  <Typography sx={{ fontWeight: 600 }}>No tours yet</Typography>
                  <Button sx={{ mt: 1 }} startIcon={<AddIcon />} onClick={() => open()}>
                    Add the first tour
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </ResponsiveTable>
      </Paper>

      <EditDrawer
        open={Boolean(editing)}
        title={editing?.id ? 'Edit tour' : 'New tour'}
        onClose={() => setEditing(null)}
        onSubmit={() => editing && save.mutate(editing)}
        saving={save.isPending}
      >
        {d && (
          <Stack spacing={2}>
            <TextField
              label="Title"
              required
              value={d.title}
              onChange={(e) => set('title', e.target.value)}
              {...err('title')}
            />
            <TextField
              label="Location"
              required
              placeholder="Dubai"
              value={d.location}
              onChange={(e) => set('location', e.target.value)}
              {...err('location')}
            />
            <TextField
              label="Short description"
              required
              multiline
              minRows={2}
              value={d.shortDescription}
              onChange={(e) => set('shortDescription', e.target.value)}
              {...err('shortDescription')}
            />
            <TextField
              label="Full description"
              multiline
              minRows={4}
              value={d.description}
              onChange={(e) => set('description', e.target.value)}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Duration"
                placeholder="Full day"
                value={d.duration ?? ''}
                onChange={(e) => set('duration', e.target.value)}
                sx={{ flex: 1 }}
              />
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
            </Stack>
            <ImageField
              label="Photo"
              value={{ url: d.image, publicId: d.imagePublicId }}
              onChange={(v) => {
                set('image', v.url);
                set('imagePublicId', v.publicId);
              }}
              folder="tours"
              aspectRatio="4 / 3"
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
