import { Button, MenuItem, TextField } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import ListingLayout from '@/components/common/ListingLayout';
import { VehicleCard } from '@/components/home/ProductSections';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useSite, useVehicles } from '@/hooks/usePublicData';

const seatOptions = [
  { value: '', label: 'Any size' },
  { value: '4', label: '4 or more seats' },
  { value: '7', label: '7 or more seats' },
  { value: '12', label: '12 or more seats' },
];

export default function VehiclesPage() {
  const site = useSite();
  const vehicles = useVehicles();
  const { openEnquiry } = usePublicUi();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') ?? '';
  const seats = params.get('seats') ?? '';
  const heading = site.data?.settings.headings.vehicles;
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';
  const title = heading?.title ?? 'Our vehicles';

  useDocumentMeta(`${title} | ${siteName}`, heading?.intro);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const all = vehicles.data ?? [];
  const types = [...new Set(all.map((v) => v.type))].sort((a, b) => a.localeCompare(b));
  const list = all.filter((v) => (!type || v.type === type) && (!seats || v.seats >= Number(seats)));

  return (
    <ListingLayout
      title={title}
      intro={heading?.intro}
      eyebrow="Getting around"
      loading={vehicles.isPending}
      skeletonRatio="16 / 10"
      count={list.length}
      noun={['vehicle', 'vehicles']}
      chips={[
        ...(type ? [{ label: type, onDelete: () => update('type', '') }] : []),
        ...(seats
          ? [
              {
                label: seatOptions.find((o) => o.value === seats)?.label ?? `${seats}+ seats`,
                onDelete: () => update('seats', ''),
              },
            ]
          : []),
      ]}
      filters={
        <>
          <TextField
            select
            label="Vehicle type"
            value={type}
            onChange={(e) => update('type', e.target.value)}
          >
            <MenuItem value="">All types</MenuItem>
            {types.map((t) => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Passengers"
            value={seats}
            onChange={(e) => update('seats', e.target.value)}
          >
            {seatOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </>
      }
      empty={{
        title: 'No vehicle matches these filters',
        text: 'Tell us how many people are travelling and we will suggest the right vehicle.',
        action: (
          <Button
            variant="contained"
            color="secondary"
            onClick={() => openEnquiry({ serviceType: 'VEHICLE' })}
          >
            Ask about a vehicle
          </Button>
        ),
        onReset: () => setParams({}, { replace: true }),
        resetLabel: 'Show all vehicles',
      }}
    >
      {list.map((v) => (
        <VehicleCard key={v.id} vehicle={v} />
      ))}
    </ListingLayout>
  );
}
