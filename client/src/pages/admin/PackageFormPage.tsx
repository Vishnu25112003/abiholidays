import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloseIcon from '@mui/icons-material/Close';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Typography,
  Link,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { destinations as destinationsApi, packages, type PackagePayload } from '@/api/admin';
import { errorMessage, fieldErrors } from '@/api/client';
import GalleryField from '@/components/admin/GalleryField';
import ImageField from '@/components/admin/ImageField';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import StringListField from '@/components/admin/StringListField';
import { useToast } from '@/context/ToastContext';
import type { PackageDetail } from '@/types';

const empty: PackagePayload = {
  title: '',
  slug: '',
  shortDescription: '',
  overview: '',
  durationDays: 5,
  durationNights: 4,
  startingPrice: 0,
  priceDouble: null,
  priceTriple: null,
  priceSingle: null,
  groupSize: '',
  hotelCategory: '',
  mealsInfo: '',
  departureInfo: '',
  bannerImage: null,
  bannerPublicId: null,
  showInHero: false,
  isGroupDeparture: false,
  isActive: true,
  sortOrder: 0,
  metaTitle: '',
  metaDescription: '',
  countries: [],
  days: [],
  highlights: [],
  inclusions: [],
  exclusions: [],
  hotels: [],
  images: [],
  destinationIds: [],
};

function toPayload({ destinations, ...p }: PackageDetail): PackagePayload {
  return {
    ...empty,
    ...p,
    destinationIds: (destinations ?? []).map((d) => d.id),
    images: p.images.map((i) => ({ url: i.url, publicId: i.publicId ?? null, alt: i.alt ?? '' })),
    countries: p.countries.map(({ countryName, nights }) => ({ countryName, nights })),
    days: p.days.map(({ dayNumber, title, description }) => ({ dayNumber, title, description })),
    hotels: p.hotels.map(({ city, hotelName, category, nights }) => ({ city, hotelName, category, nights })),
  };
}

/** Removes empty rows so half-filled lines do not fail validation. */
function clean(p: PackagePayload): PackagePayload {
  return {
    ...p,
    countries: p.countries.filter((c) => c.countryName.trim()),
    days: p.days.filter((d) => d.title.trim()).map((d, i) => ({ ...d, dayNumber: i + 1 })),
    hotels: p.hotels.filter((h) => h.city.trim() || h.hotelName.trim()),
    highlights: p.highlights.filter((t) => t.trim()),
    inclusions: p.inclusions.filter((t) => t.trim()),
    exclusions: p.exclusions.filter((t) => t.trim()),
  };
}

const num = (v: string) => (v === '' ? null : Number(v));

export default function PackageFormPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const notify = useToast();
  const [form, setForm] = useState<PackagePayload>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  const destinationList = useQuery({ queryKey: ['admin', 'destinations'], queryFn: destinationsApi.list });
  const allDestinations = [...(destinationList.data ?? [])].sort((a, b) =>
    a.category === b.category ? a.sortOrder - b.sortOrder || a.name.localeCompare(b.name) : a.category === 'INDIA' ? -1 : 1,
  );
  const chosen = allDestinations.filter((d) => form.destinationIds.includes(d.id));

  const q = useQuery({
    queryKey: ['admin', 'package', id],
    queryFn: () => packages.get(Number(id)),
    enabled: !isNew,
  });

  useEffect(() => {
    if (q.data) {
      setForm(toPayload(q.data));
      setDirty(false);
    }
  }, [q.data]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const set = <K extends keyof PackagePayload>(key: K, value: PackagePayload[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const save = useMutation({
    mutationFn: (data: PackagePayload) => (isNew ? packages.create(data) : packages.update(Number(id), data)),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      setErrors({});
      setDirty(false);
      notify(isNew ? 'Package created' : 'Package saved');
      if (isNew) navigate(`/admin/packages/${saved.id}`, { replace: true });
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      notify(errorMessage(err), 'error');
    },
  });

  const err = (key: string) => (errors[key] ? { error: true, helperText: errors[key] } : {});

  if (!isNew && q.isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton height={60} />
        <Skeleton variant="rectangular" height={400} />
      </Stack>
    );
  }
  if (!isNew && q.isError) return <Alert severity="error">{errorMessage(q.error)}</Alert>;

  const moveDay = (from: number, to: number) => {
    const days = [...form.days];
    const [d] = days.splice(from, 1);
    days.splice(to, 0, d);
    set(
      'days',
      days.map((x, i) => ({ ...x, dayNumber: i + 1 })),
    );
  };

  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(clean(form));
      }}
      sx={{ pb: 10 }}
    >
      <PageHeader
        title={isNew ? 'New package' : form.title || 'Edit package'}
        crumbs={[{ label: 'Packages', to: '/admin/packages' }]}
      />

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
          alignItems: 'start',
        }}
      >
        <Stack spacing={3}>
          <Panel title="Basic details">
            <Stack spacing={2}>
              <TextField
                label="Title"
                required
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                {...err('title')}
              />
              <TextField
                label="Short description"
                required
                multiline
                minRows={2}
                value={form.shortDescription}
                onChange={(e) => set('shortDescription', e.target.value)}
                helperText={errors.shortDescription ?? 'Shown on the package card (1–2 sentences).'}
                error={Boolean(errors.shortDescription)}
              />
              <TextField
                label="Overview"
                multiline
                minRows={5}
                value={form.overview}
                onChange={(e) => set('overview', e.target.value)}
                helperText="Shown on the package page. Leave a blank line between paragraphs."
              />
              <Box
                sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}
              >
                <TextField
                  label="Days"
                  type="number"
                  required
                  value={form.durationDays}
                  onChange={(e) => set('durationDays', Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 1 } }}
                  {...err('durationDays')}
                />
                <TextField
                  label="Nights"
                  type="number"
                  required
                  value={form.durationNights}
                  onChange={(e) => set('durationNights', Number(e.target.value))}
                  slotProps={{ htmlInput: { min: 0 } }}
                  {...err('durationNights')}
                />
                <TextField
                  label="Hotel category"
                  placeholder="4 Star"
                  value={form.hotelCategory ?? ''}
                  onChange={(e) => set('hotelCategory', e.target.value)}
                />
                <TextField
                  label="Group size"
                  placeholder="Group of 30"
                  value={form.groupSize ?? ''}
                  onChange={(e) => set('groupSize', e.target.value)}
                />
              </Box>
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
                <TextField
                  label="Meals"
                  placeholder="9 Breakfasts, 9 Dinners"
                  value={form.mealsInfo ?? ''}
                  onChange={(e) => set('mealsInfo', e.target.value)}
                />
                <TextField
                  label="Departures"
                  placeholder="2027 departures"
                  value={form.departureInfo ?? ''}
                  onChange={(e) => set('departureInfo', e.target.value)}
                />
              </Box>
            </Stack>
          </Panel>

          <Panel title="Countries & nights" description="Shown on the card, e.g. Azerbaijan 3N · Georgia 4N.">
            <Stack spacing={1.5}>
              {form.countries.map((c, i) => (
                <Stack key={i} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <TextField
                    size="small"
                    label="Country"
                    value={c.countryName}
                    onChange={(e) =>
                      set(
                        'countries',
                        form.countries.map((x, j) => (j === i ? { ...x, countryName: e.target.value } : x)),
                      )
                    }
                    sx={{ flex: 1 }}
                  />
                  <TextField
                    size="small"
                    label="Nights"
                    type="number"
                    value={c.nights}
                    onChange={(e) =>
                      set(
                        'countries',
                        form.countries.map((x, j) =>
                          j === i ? { ...x, nights: Number(e.target.value) } : x,
                        ),
                      )
                    }
                    sx={{ width: 100 }}
                    slotProps={{ htmlInput: { min: 0 } }}
                  />
                  <IconButton
                    aria-label="Remove country"
                    onClick={() =>
                      set(
                        'countries',
                        form.countries.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
              <Box>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => set('countries', [...form.countries, { countryName: '', nights: 1 }])}
                >
                  Add country
                </Button>
              </Box>
            </Stack>
          </Panel>

          <Panel title="Day-wise itinerary" description={`${form.days.length} days`}>
            <Stack spacing={2}>
              {form.days.map((d, i) => (
                <Paper key={i} variant="outlined" sx={{ p: 2, borderColor: 'divider' }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 14, minWidth: 56 }}>Day {i + 1}</Typography>
                    <TextField
                      size="small"
                      label="Title"
                      value={d.title}
                      onChange={(e) =>
                        set(
                          'days',
                          form.days.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)),
                        )
                      }
                      sx={{ flex: 1 }}
                      {...err(`days.${i}.title`)}
                    />
                    <IconButton
                      size="small"
                      aria-label="Move day up"
                      disabled={i === 0}
                      onClick={() => moveDay(i, i - 1)}
                    >
                      <ArrowUpwardIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      aria-label="Move day down"
                      disabled={i === form.days.length - 1}
                      onClick={() => moveDay(i, i + 1)}
                    >
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      aria-label="Remove day"
                      onClick={() =>
                        set(
                          'days',
                          form.days.filter((_, j) => j !== i),
                        )
                      }
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    label="What happens on this day"
                    value={d.description}
                    onChange={(e) =>
                      set(
                        'days',
                        form.days.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)),
                      )
                    }
                  />
                </Paper>
              ))}
              <Box>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    set('days', [
                      ...form.days,
                      { dayNumber: form.days.length + 1, title: '', description: '' },
                    ])
                  }
                >
                  Add day
                </Button>
              </Box>
            </Stack>
          </Panel>

          <Panel title="Highlights, inclusions & exclusions">
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
              <StringListField
                label="Highlights"
                value={form.highlights}
                onChange={(v) => set('highlights', v)}
                placeholder="Burj Khalifa visit"
              />
              <StringListField
                label="Inclusions"
                value={form.inclusions}
                onChange={(v) => set('inclusions', v)}
                placeholder="Daily breakfast"
              />
              <StringListField
                label="Exclusions"
                value={form.exclusions}
                onChange={(v) => set('exclusions', v)}
                placeholder="Visa fees"
              />
            </Box>
          </Panel>

          <Panel title="Hotels">
            <Stack spacing={1.5}>
              {form.hotels.map((h, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 2fr 1fr 90px auto' },
                    alignItems: 'center',
                  }}
                >
                  <TextField
                    size="small"
                    label="City"
                    value={h.city}
                    onChange={(e) =>
                      set(
                        'hotels',
                        form.hotels.map((x, j) => (j === i ? { ...x, city: e.target.value } : x)),
                      )
                    }
                  />
                  <TextField
                    size="small"
                    label="Hotel name"
                    value={h.hotelName}
                    onChange={(e) =>
                      set(
                        'hotels',
                        form.hotels.map((x, j) => (j === i ? { ...x, hotelName: e.target.value } : x)),
                      )
                    }
                  />
                  <TextField
                    size="small"
                    label="Category"
                    value={h.category ?? ''}
                    onChange={(e) =>
                      set(
                        'hotels',
                        form.hotels.map((x, j) => (j === i ? { ...x, category: e.target.value } : x)),
                      )
                    }
                  />
                  <TextField
                    size="small"
                    label="Nights"
                    type="number"
                    value={h.nights}
                    onChange={(e) =>
                      set(
                        'hotels',
                        form.hotels.map((x, j) => (j === i ? { ...x, nights: Number(e.target.value) } : x)),
                      )
                    }
                  />
                  <IconButton
                    aria-label="Remove hotel"
                    onClick={() =>
                      set(
                        'hotels',
                        form.hotels.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              <Box>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    set('hotels', [...form.hotels, { city: '', hotelName: '', category: '', nights: 1 }])
                  }
                >
                  Add hotel
                </Button>
              </Box>
            </Stack>
          </Panel>

          <Panel title="Photo gallery" description="The first photo is used when no banner image is set.">
            <GalleryField
              label="Gallery"
              value={form.images}
              onChange={(v) => set('images', v)}
              folder="packages"
            />
          </Panel>
        </Stack>

        <Stack spacing={3} sx={{ position: { lg: 'sticky' }, top: { lg: 88 } }}>
          <Panel title="Destinations">
            <Autocomplete
              multiple
              options={allDestinations}
              value={chosen}
              loading={destinationList.isPending}
              groupBy={(d) => (d.category === 'INDIA' ? 'India' : 'International')}
              getOptionLabel={(d) => d.name}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              onChange={(_, list) => set('destinationIds', list.map((d) => d.id))}
              filterSelectedOptions
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Places this package visits"
                  placeholder={chosen.length ? '' : 'Kerala, Dubai…'}
                  {...err('destinationIds')}
                />
              )}
            />
            <Typography color="text.secondary" sx={{ fontSize: 12, mt: 1.25 }}>
              The package is listed under each place in the website’s Destinations menu.{' '}
              <Link component={RouterLink} to="/admin/destinations">
                Manage destinations
              </Link>
            </Typography>
          </Panel>

          <Panel title="Visibility">
            <Stack>
              <FormControlLabel
                control={
                  <Switch checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
                }
                label="Show on website"
              />
              <FormControlLabel
                control={
                  <Switch
                    color="warning"
                    checked={form.showInHero}
                    onChange={(e) => set('showInHero', e.target.checked)}
                  />
                }
                label="Show in homepage hero"
              />
              <FormControlLabel
                control={
                  <Switch
                    color="secondary"
                    checked={form.isGroupDeparture}
                    onChange={(e) => set('isGroupDeparture', e.target.checked)}
                  />
                }
                label="Featured group departure"
              />
              <TextField
                size="small"
                label="Order"
                type="number"
                value={form.sortOrder}
                onChange={(e) => set('sortOrder', Number(e.target.value))}
                sx={{ mt: 1.5, width: 180 }}
                helperText="Lower numbers show first"
              />
            </Stack>
          </Panel>

          <Panel title="Prices (INR per person)">
            <Stack spacing={2}>
              {(
                [
                  ['startingPrice', 'Starting price ("From")', true],
                  ['priceDouble', 'Double sharing', false],
                  ['priceTriple', 'Triple sharing', false],
                  ['priceSingle', 'Single occupancy', false],
                ] as const
              ).map(([key, label, required]) => (
                <TextField
                  key={key}
                  label={label}
                  type="number"
                  required={required}
                  value={form[key] ?? ''}
                  onChange={(e) =>
                    set(key, (required ? Number(e.target.value) : num(e.target.value)) as never)
                  }
                  slotProps={{
                    input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
                    htmlInput: { min: 0, step: 1 },
                  }}
                  {...err(key)}
                />
              ))}
              <Typography color="text.secondary" sx={{ fontSize: 12 }}>
                Visitors see these converted to their chosen currency.
              </Typography>
            </Stack>
          </Panel>

          <Panel title="Banner image">
            <ImageField
              label="Card & page banner"
              value={{ url: form.bannerImage, publicId: form.bannerPublicId }}
              onChange={(v) => {
                set('bannerImage', v.url);
                set('bannerPublicId', v.publicId);
              }}
              folder="packages"
              helperText="Landscape photo, at least 1600 px wide."
            />
          </Panel>
        </Stack>
      </Box>

      <Paper
        elevation={0}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: { xs: 0, md: 252 },
          right: 0,
          zIndex: 10,
          px: { xs: 2, sm: 3 },
          py: 1.5,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          gap: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}
      >
        {dirty && (
          <Typography color="text.secondary" sx={{ fontSize: 13, mr: 'auto' }}>
            Unsaved changes
          </Typography>
        )}
        <Button color="inherit" onClick={() => navigate('/admin/packages')}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : isNew ? 'Create package' : 'Save changes'}
        </Button>
      </Paper>
    </Box>
  );
}
