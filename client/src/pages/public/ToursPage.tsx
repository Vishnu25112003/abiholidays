import { Button, MenuItem, TextField } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import ListingLayout from '@/components/common/ListingLayout';
import { TourCard } from '@/components/home/ProductSections';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useSite, useTours } from '@/hooks/usePublicData';

const unique = (values: (string | null)[]) =>
  [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));

export default function ToursPage() {
  const site = useSite();
  const tours = useTours();
  const { openEnquiry } = usePublicUi();
  const [params, setParams] = useSearchParams();
  const location = params.get('location') ?? '';
  const duration = params.get('duration') ?? '';
  const heading = site.data?.settings.headings.tours;
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';
  const title = heading?.title ?? 'Day tours & experiences';

  useDocumentMeta(`${title}${location ? ` in ${location}` : ''} | ${siteName}`, heading?.intro);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const all = tours.data ?? [];
  const locations = unique(all.map((t) => t.location));
  const durations = unique(all.map((t) => t.duration));
  const list = all.filter(
    (t) => (!location || t.location === location) && (!duration || t.duration === duration),
  );

  return (
    <ListingLayout
      title={title}
      intro={heading?.intro}
      eyebrow="Add an experience"
      image={all.find((t) => t.image)?.image}
      loading={tours.isPending}
      count={list.length}
      noun={['tour', 'tours']}
      chips={[
        ...(location ? [{ label: location, onDelete: () => update('location', '') }] : []),
        ...(duration ? [{ label: duration, onDelete: () => update('duration', '') }] : []),
      ]}
      filters={
        <>
          <TextField
            select
            label="Location"
            value={location}
            onChange={(e) => update('location', e.target.value)}
          >
            <MenuItem value="">All locations</MenuItem>
            {locations.map((l) => (
              <MenuItem key={l} value={l}>
                {l}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Duration"
            value={duration}
            onChange={(e) => update('duration', e.target.value)}
          >
            <MenuItem value="">Any duration</MenuItem>
            {durations.map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </TextField>
        </>
      }
      empty={{
        title: `No tours${location ? ` in ${location}` : ''} listed yet`,
        text: 'Tell us where you are travelling and we will arrange sightseeing and day trips for you.',
        action: (
          <Button
            variant="contained"
            color="secondary"
            onClick={() => openEnquiry({ serviceType: 'TOUR', destination: location })}
          >
            Ask for a tour
          </Button>
        ),
        onReset: () => setParams({}, { replace: true }),
        resetLabel: 'Show all tours',
      }}
    >
      {list.map((t) => (
        <TourCard key={t.id} tour={t} />
      ))}
    </ListingLayout>
  );
}
