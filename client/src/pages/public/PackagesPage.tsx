import { Box, Button, Chip, Container, MenuItem, TextField, Typography } from '@mui/material';
import { CardGridSkeleton } from '@/components/common/Loaders';
import { useSearchParams } from 'react-router-dom';
import PackageCard from '@/components/packages/PackageCard';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { usePackages, useSite } from '@/hooks/usePublicData';
import { brand } from '@/theme/theme';
import { durationOptions, filterPackages } from '@/utils/packageFilters';

export default function PackagesPage() {
  const site = useSite();
  const packages = usePackages();
  const { openEnquiry } = usePublicUi();
  const [params, setParams] = useSearchParams();
  const destination = params.get('destination') ?? '';
  const length = params.get('length') ?? '';
  const destinations = site.data?.destinations ?? [];
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';

  useDocumentMeta(
    `Holiday Packages${destination ? ` to ${destination}` : ''} | ${siteName}`,
    'International holiday packages and group departures with hotels, sightseeing and transfers included.',
  );

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = filterPackages(packages.data ?? [], destination, length);

  return (
    <>
      <Box
        component="section"
        sx={{ bgcolor: brand.navy, color: '#fff', pt: { xs: 6, md: 8 }, pb: { xs: 10, md: 12 } }}
      >
        <Container maxWidth="lg">
          <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 56 } }}>
            Holiday packages
          </Typography>
          <Typography sx={{ mt: 1.5, color: 'rgba(255,255,255,0.8)', fontSize: 17, maxWidth: '56ch' }}>
            Every package can be tailored to your dates, group size and budget.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -6, md: -7 }, pb: { xs: 8, md: 11 } }}>
        <Box
          sx={{
            bgcolor: '#fff',
            p: { xs: 2, md: 2.5 },
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' },
            boxShadow: '0 22px 44px -28px rgba(19,40,64,0.5)',
          }}
        >
          <TextField
            select
            label="Destination"
            value={destination}
            onChange={(e) => update('destination', e.target.value)}
          >
            <MenuItem value="">All destinations</MenuItem>
            {destinations.map((d) => (
              <MenuItem key={d.id} value={d.name}>
                {d.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Trip length"
            value={length}
            onChange={(e) => update('length', e.target.value)}
          >
            {durationOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            mt: 4,
            mb: 3,
            minHeight: 32,
          }}
          aria-live="polite"
        >
          {!packages.isPending && (
            <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {list.length} {list.length === 1 ? 'package' : 'packages'}
            </Typography>
          )}
          {destination && <Chip label={destination} onDelete={() => update('destination', '')} />}
          {length && (
            <Chip
              label={durationOptions.find((o) => o.value === length)?.label}
              onDelete={() => update('length', '')}
            />
          )}
        </Box>

        {packages.isPending ? (
          <CardGridSkeleton label="Loading packages" />
        ) : list.length ? (
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 2.5, md: 3 },
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {list.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              bgcolor: '#fff',
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              border: '1px solid rgba(30,58,95,0.1)',
            }}
          >
            <Typography variant="h5" component="h2" sx={{ color: brand.navy }}>
              No ready-made package{destination ? ` for ${destination}` : ''} yet
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1, maxWidth: '48ch', mx: 'auto' }}>
              We plan custom trips too. Send us your dates and we will build an itinerary for you.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mt: 3 }}>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => openEnquiry({ serviceType: 'PACKAGE', destination })}
              >
                Plan a custom trip
              </Button>
              <Button onClick={() => setParams({}, { replace: true })}>Show all packages</Button>
            </Box>
          </Box>
        )}
      </Container>
    </>
  );
}
