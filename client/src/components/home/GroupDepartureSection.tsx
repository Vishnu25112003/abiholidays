import EastIcon from '@mui/icons-material/East';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import { Box, Button, Container, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand } from '@/theme/theme';
import type { PackageCard, Stat } from '@/types';
import { countriesLine, durationLabel } from '@/utils/format';

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string | null }) {
  if (!value) return null;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
      <Box sx={{ color: brand.goldLight, mt: 0.25, '& svg': { fontSize: 22 } }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{label}</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{value}</Typography>
      </Box>
    </Box>
  );
}

/** Featured fixed-date group tour, with the company figures underneath. */
export default function GroupDepartureSection({
  pkg,
  stats,
  showStats,
}: {
  pkg: PackageCard | undefined;
  stats: Stat[];
  showStats: boolean;
}) {
  const { formatPrice } = useCurrency();
  const { openEnquiry } = usePublicUi();
  const figures = showStats ? stats : [];
  if (!pkg && !figures.length) return null;

  const prices = pkg
    ? [
        { label: 'Twin / double sharing', value: pkg.priceDouble },
        { label: 'Triple sharing', value: pkg.priceTriple },
        { label: 'Single room', value: pkg.priceSingle },
      ].filter((p) => p.value != null)
    : [];

  return (
    <Box
      component="section"
      id="group-departure"
      aria-labelledby={pkg ? 'group-title' : undefined}
      sx={{ bgcolor: brand.navy, color: '#fff', pt: { xs: 7, md: 11 }, pb: { xs: 6, md: 8 } }}
    >
      <Container maxWidth="lg">
        {pkg && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
              gap: { xs: 4, md: 7 },
              alignItems: 'center',
            }}
          >
            <Box sx={{ position: 'relative' }}>
              <Box
                sx={{
                  aspectRatio: { xs: '4 / 3', md: '5 / 6' },
                  overflow: 'hidden',
                  bgcolor: brand.navyDark,
                }}
              >
                {pkg.bannerImage && (
                  <Box
                    component="img"
                    src={pkg.bannerImage}
                    alt=""
                    loading="lazy"
                    sx={{ width: 1, height: 1, objectFit: 'cover' }}
                  />
                )}
              </Box>
              <Box
                sx={{
                  position: 'absolute',
                  left: { xs: 12, md: -20 },
                  bottom: { xs: 12, md: 32 },
                  bgcolor: brand.gold,
                  color: brand.navyDark,
                  px: 2.5,
                  py: 1.5,
                  boxShadow: '0 16px 30px -16px rgba(0,0,0,0.6)',
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>Starting from</Typography>
                <Typography
                  sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatPrice(pkg.startingPrice)}
                </Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 600 }}>per person</Typography>
              </Box>
            </Box>

            <Box>
              <Typography
                id="group-title"
                variant="h2"
                sx={{ fontSize: { xs: 32, md: 46 }, textWrap: 'balance' }}
              >
                {pkg.title}
              </Typography>
              <Typography sx={{ color: brand.goldLight, fontWeight: 700, fontSize: 15, mt: 1.25 }}>
                Group departure · {durationLabel(pkg.durationDays, pkg.durationNights)}
              </Typography>
              <Typography sx={{ mt: 2, color: 'rgba(255,255,255,0.8)', fontSize: 16, maxWidth: '55ch' }}>
                {pkg.shortDescription}
              </Typography>

              {pkg.countries.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 3 }}>
                  {pkg.countries.map((c) => (
                    <Box
                      key={c.countryName}
                      sx={{
                        border: '1px solid rgba(255,255,255,0.3)',
                        px: 1.5,
                        py: 0.5,
                        fontSize: 14,
                        fontWeight: 600,
                        borderRadius: 1,
                      }}
                    >
                      {c.countryName}{' '}
                      <Box component="span" sx={{ color: brand.goldLight }}>
                        {c.nights}N
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' },
                  gap: 2.5,
                  mt: 4,
                }}
              >
                <Fact icon={<GroupsOutlinedIcon />} label="Group size" value={pkg.groupSize} />
                <Fact icon={<HotelOutlinedIcon />} label="Hotels" value={pkg.hotelCategory} />
                <Fact icon={<RestaurantOutlinedIcon />} label="Meals" value={pkg.mealsInfo} />
                <Fact icon={<EventAvailableOutlinedIcon />} label="Departures" value={pkg.departureInfo} />
              </Box>

              {prices.length > 0 && (
                <Box
                  component="dl"
                  sx={{
                    mt: 4,
                    mb: 0,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${prices.length}, 1fr)`,
                    border: '1px solid rgba(255,255,255,0.2)',
                    '& > div + div': { borderLeft: '1px solid rgba(255,255,255,0.2)' },
                  }}
                >
                  {prices.map((p) => (
                    <Box key={p.label} sx={{ p: { xs: 1.25, sm: 2 } }}>
                      <Typography component="dt" sx={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
                        {p.label}
                      </Typography>
                      <Typography
                        component="dd"
                        sx={{
                          m: 0,
                          fontWeight: 800,
                          fontSize: { xs: 15, sm: 18 },
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {formatPrice(p.value)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 4 }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() =>
                    openEnquiry({
                      serviceType: 'PACKAGE',
                      itemTitle: pkg.title,
                      packageId: pkg.id,
                      destination: countriesLine(pkg),
                    })
                  }
                >
                  Reserve your seat
                </Button>
                <Button
                  component={RouterLink}
                  to={`/packages/${pkg.slug}`}
                  size="large"
                  endIcon={<EastIcon />}
                  sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                >
                  See full itinerary
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {figures.length > 0 && (
          <Box
            component="dl"
            aria-label="ABI Holidays in numbers"
            sx={{
              m: 0,
              mt: pkg ? { xs: 7, md: 10 } : 0,
              pt: pkg ? { xs: 4, md: 5 } : 0,
              borderTop: pkg ? '1px solid rgba(255,255,255,0.15)' : 'none',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', md: `repeat(${Math.min(figures.length, 4)}, 1fr)` },
              gap: { xs: 3, md: 2 },
            }}
          >
            {figures.map((s) => (
              <Box key={s.id} sx={{ display: 'flex', flexDirection: 'column-reverse' }}>
                <Typography component="dt" sx={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>
                  {s.label}
                </Typography>
                <Typography
                  component="dd"
                  sx={{
                    m: 0,
                    fontWeight: 800,
                    fontSize: { xs: 30, md: 38 },
                    color: brand.goldLight,
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
