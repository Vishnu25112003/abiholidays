import AcUnitIcon from '@mui/icons-material/AcUnit';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AirlineSeatReclineNormalIcon from '@mui/icons-material/AirlineSeatReclineNormal';
import CheckIcon from '@mui/icons-material/Check';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { Box, Button, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import CardCarousel from '@/components/common/CardCarousel';
import Section from '@/components/common/Section';
import PackageCard from '@/components/packages/PackageCard';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand } from '@/theme/theme';
import type { PackageCard as PackageCardType, Tour, Vehicle } from '@/types';
import { priceUnitLabels } from '@/utils/format';

const outlineButton = {
  color: brand.navyDark,
  borderColor: 'rgba(19,40,64,0.45)',
  '&:hover': { bgcolor: brand.navyDark, color: '#fff', borderColor: brand.navyDark },
} as const;

const gridFor = (count: number) => ({
  display: 'grid',
  gap: { xs: 2.5, md: 3 },
  // Four items sit better as one row of four than as three plus an orphan.
  gridTemplateColumns: {
    xs: 'minmax(0, 1fr)',
    sm: '1fr 1fr',
    md: count % 4 === 0 && count % 3 !== 0 ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)',
  },
});

export function PackagesSection({
  packages,
  heading,
}: {
  packages: PackageCardType[];
  heading: { title: string; intro: string };
}) {
  if (!packages.length) return null;
  return (
    <Section
      id="packages"
      tone="white"
      eyebrow="Holidays for every traveller"
      title={heading.title}
      intro={heading.intro}
      action={
        <Button component={RouterLink} to="/packages" variant="outlined" sx={outlineButton}>
          All packages
        </Button>
      }
    >
      <CardCarousel label="Holiday packages">
        {packages.slice(0, 12).map((p) => (
          <PackageCard key={p.id} pkg={p} />
        ))}
      </CardCarousel>
    </Section>
  );
}

export function TourCard({ tour }: { tour: Tour }) {
  const { formatPrice } = useCurrency();
  const { openEnquiry } = usePublicUi();
  return (
    <Box
      component="article"
      sx={{
        position: 'relative',
        minHeight: { xs: 380, md: 440 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        color: '#fff',
        overflow: 'hidden',
        borderRadius: '6px',
        bgcolor: brand.navy,
        '&:hover img': { transform: 'scale(1.05)' },
      }}
    >
      {tour.image && (
        <Box
          component="img"
          src={tour.image}
          alt=""
          loading="lazy"
          sx={{
            position: 'absolute',
            inset: 0,
            width: 1,
            height: 1,
            objectFit: 'cover',
            transition: 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      )}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(19,40,64,0) 30%, rgba(19,40,64,0.92) 78%)',
        }}
      />
      <Box sx={{ position: 'relative', p: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            fontSize: 13,
            fontWeight: 600,
            color: brand.goldLight,
          }}
        >
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
            {tour.location}
          </Box>
          {tour.duration && (
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 16 }} />
              {tour.duration}
            </Box>
          )}
        </Box>
        <Typography variant="h3" sx={{ fontSize: 22, mt: 1, textWrap: 'balance' }}>
          {tour.title}
        </Typography>
        <Typography sx={{ mt: 1, fontSize: 14, color: 'rgba(255,255,255,0.82)' }}>
          {tour.shortDescription}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mt: 2.5 }}>
          {tour.price != null ? (
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>
              From{' '}
              <Box
                component="span"
                sx={{ fontSize: 20, fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' }}
              >
                {formatPrice(tour.price)}
              </Box>
            </Typography>
          ) : (
            <span />
          )}
          <Button
            variant="contained"
            color="warning"
            size="small"
            onClick={() =>
              openEnquiry({
                serviceType: 'TOUR',
                itemTitle: tour.title,
                tourId: tour.id,
                destination: tour.location,
              })
            }
          >
            Enquire
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export function ToursSection({
  tours,
  heading,
}: {
  tours: Tour[];
  heading: { title: string; intro: string };
}) {
  if (!tours.length) return null;
  return (
    <Section
      id="tours"
      tone="cream"
      eyebrow="Add an experience"
      title={heading.title}
      intro={heading.intro}
      action={
        <Button component={RouterLink} to="/tours" variant="outlined" sx={outlineButton}>
          All tours
        </Button>
      }
    >
      <Box sx={gridFor(tours.length)}>
        {tours.map((t) => (
          <TourCard key={t.id} tour={t} />
        ))}
      </Box>
    </Section>
  );
}

function Spec({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        fontSize: 14,
        color: brand.ink,
        '& svg': { fontSize: 18, color: brand.teal },
      }}
    >
      {icon}
      {children}
    </Box>
  );
}

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { formatPrice } = useCurrency();
  const { openEnquiry } = usePublicUi();
  const image = vehicle.images[0];
  return (
    <Box
      component="article"
      sx={{
        bgcolor: '#fff',
        borderRadius: '6px',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(14,31,51,0.06), 0 8px 24px -18px rgba(14,31,51,0.35)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ aspectRatio: '16 / 10', overflow: 'hidden', bgcolor: brand.offWhite }}>
        {image && (
          <Box
            component="img"
            src={image.url}
            alt={image.alt || vehicle.name}
            loading="lazy"
            sx={{ width: 1, height: 1, objectFit: 'cover' }}
          />
        )}
      </Box>
      <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: brand.teal }}>{vehicle.type}</Typography>
        <Typography variant="h3" sx={{ fontSize: 20, mt: 0.5, color: brand.navy }}>
          {vehicle.name}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1.5 }}>
          <Spec icon={<AirlineSeatReclineNormalIcon />}>{vehicle.seats} seats</Spec>
          <Spec icon={<LuggageOutlinedIcon />}>{vehicle.luggage} bags</Spec>
          {vehicle.isAC && <Spec icon={<AcUnitIcon />}>AC</Spec>}
        </Box>
        {vehicle.features.length > 0 && (
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 2, display: 'grid', gap: 0.75 }}>
            {vehicle.features.map((f) => (
              <Box
                component="li"
                key={f}
                sx={{ display: 'flex', gap: 1, fontSize: 14, color: 'text.secondary' }}
              >
                <CheckIcon sx={{ fontSize: 18, color: brand.gold }} />
                {f}
              </Box>
            ))}
          </Box>
        )}
        <Box
          sx={{
            mt: 'auto',
            pt: 2.5,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            {vehicle.price != null && (
              <>
                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: brand.navy,
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.1,
                  }}
                >
                  {formatPrice(vehicle.price)}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {vehicle.priceUnit ? priceUnitLabels[vehicle.priceUnit] : ''}
                </Typography>
              </>
            )}
          </Box>
          <Button
            variant="outlined"
            color="secondary"
            onClick={() =>
              openEnquiry({ serviceType: 'VEHICLE', itemTitle: vehicle.name, vehicleId: vehicle.id })
            }
          >
            Enquire
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export function VehiclesSection({
  vehicles,
  heading,
}: {
  vehicles: Vehicle[];
  heading: { title: string; intro: string };
}) {
  if (!vehicles.length) return null;
  return (
    <Section
      id="vehicles"
      tone="white"
      eyebrow="Getting around"
      title={heading.title}
      intro={heading.intro}
      action={
        <Button component={RouterLink} to="/vehicles" variant="outlined" sx={outlineButton}>
          All vehicles
        </Button>
      }
    >
      <Box sx={gridFor(vehicles.length)}>
        {vehicles.map((v) => (
          <VehicleCard key={v.id} vehicle={v} />
        ))}
      </Box>
    </Section>
  );
}
