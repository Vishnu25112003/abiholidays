import { Button, ListSubheader, MenuItem, TextField } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import ListingLayout from '@/components/common/ListingLayout';
import PackageCard from '@/components/packages/PackageCard';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useDestinations, usePackages, useSite } from '@/hooks/usePublicData';
import { categoryOptions, durationOptions, filterPackages, findDestination } from '@/utils/packageFilters';

export default function PackagesPage() {
  const site = useSite();
  const packages = usePackages();
  const { all, india, international } = useDestinations();
  const { openEnquiry } = usePublicUi();
  const [params, setParams] = useSearchParams();
  const destination = params.get('destination') ?? '';
  const length = params.get('length') ?? '';
  const category = params.get('category') ?? '';
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';
  const dest = findDestination(all, destination);
  const destLabel = dest?.name ?? destination;
  const catLabel = categoryOptions.find((o) => o.value === category && o.value)?.label;

  useDocumentMeta(
    `${catLabel ? `${catLabel} ` : ''}Holiday Packages${destLabel ? ` to ${destLabel}` : ''} | ${siteName}`,
    'Holiday packages across India and abroad, with hotels, sightseeing and transfers included.',
  );

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    // A destination from the other group no longer fits the chosen category.
    if (key === 'category' && value && dest) {
      const want = value === 'india' ? 'INDIA' : 'INTERNATIONAL';
      if (dest.category !== want) next.delete('destination');
    }
    setParams(next, { replace: true });
  };

  const list = filterPackages(packages.data ?? [], { destination, length, category, destinations: all });
  const groups = [
    { key: 'india', label: 'India', items: india },
    { key: 'international', label: 'International', items: international },
  ].filter((g) => g.items.length && (!category || g.key === category));
  // Keep an old ?destination=Name link selectable even if it matches no destination.
  const selectValue = dest ? dest.slug : destination;

  const chips = [
    catLabel && { label: catLabel, onDelete: () => update('category', '') },
    destination && { label: destLabel, onDelete: () => update('destination', '') },
    length && {
      label: durationOptions.find((o) => o.value === length)?.label ?? length,
      onDelete: () => update('length', ''),
    },
  ].filter(Boolean) as { label: string; onDelete: () => void }[];

  return (
    <ListingLayout
      title="Holiday packages"
      eyebrow="Ready-made trips"
      intro="Trips across India and abroad. Every package can be tailored to your dates, group size and budget."
      image={(list.find((p) => p.bannerImage) ?? (packages.data ?? []).find((p) => p.bannerImage))?.bannerImage}
      filterColumns={3}
      loading={packages.isPending}
      count={list.length}
      noun={['package', 'packages']}
      chips={chips}
      filters={
        <>
          <TextField select label="Where" value={category} onChange={(e) => update('category', e.target.value)}>
            {categoryOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.value ? o.label : 'India and abroad'}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Destination"
            value={selectValue}
            onChange={(e) => update('destination', e.target.value)}
          >
            <MenuItem value="">All destinations</MenuItem>
            {!dest && destination && <MenuItem value={destination}>{destination}</MenuItem>}
            {groups.flatMap((g) => [
              <ListSubheader key={`h-${g.key}`}>{g.label}</ListSubheader>,
              ...g.items.map((d) => (
                <MenuItem key={d.id} value={d.slug}>
                  {d.name}
                </MenuItem>
              )),
            ])}
          </TextField>
          <TextField select label="Trip length" value={length} onChange={(e) => update('length', e.target.value)}>
            {durationOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </>
      }
      empty={{
        title: `No ready-made package${destLabel ? ` for ${destLabel}` : ''} yet`,
        text: 'We plan custom trips too. Send us your dates and we will build an itinerary for you.',
        action: (
          <Button
            variant="contained"
            color="secondary"
            onClick={() => openEnquiry({ serviceType: 'PACKAGE', destination: destLabel })}
          >
            Plan a custom trip
          </Button>
        ),
        onReset: () => setParams({}, { replace: true }),
        resetLabel: 'Show all packages',
      }}
    >
      {list.map((p) => (
        <PackageCard key={p.id} pkg={p} />
      ))}
    </ListingLayout>
  );
}
