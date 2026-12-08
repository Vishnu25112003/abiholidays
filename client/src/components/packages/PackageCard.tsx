import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand, fonts, labelSx, motion } from '@/theme/theme';
import type { PackageCard as PackageCardType } from '@/types';
import { countriesLine } from '@/utils/format';

/** "Kerala" or "Singapore & Malaysia": the places a package visits, for the card label. */
export function placesLabel(pkg: Pick<PackageCardType, 'destinations' | 'countries'>) {
  const names = (pkg.destinations ?? []).map((d) => d.name);
  if (names.length) return names.length > 2 ? `${names[0]} +${names.length - 1}` : names.join(' & ');
  return countriesLine(pkg);
}

export const daysNights = (days: number, nights: number) =>
  `${days} ${days === 1 ? 'day' : 'days'} · ${nights} ${nights === 1 ? 'night' : 'nights'}`;

export default function PackageCard({ pkg, headingLevel = 'h3' }: { pkg: PackageCardType; headingLevel?: 'h2' | 'h3' }) {
  const { formatPrice } = useCurrency();
  const { openEnquiry } = usePublicUi();
  const href = `/packages/${pkg.slug}`;
  const places = placesLabel(pkg);

  return (
    <Box
      component="article"
      sx={{
        position: 'relative',
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#fff',
        borderRadius: '6px',
        overflow: 'hidden',
        boxShadow: '0 1px 2px rgba(14,31,51,0.06), 0 8px 24px -18px rgba(14,31,51,0.35)',
        transition: `transform 350ms ${motion.easeOut}, box-shadow 350ms ${motion.easeOut}`,
        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 24px 40px -26px rgba(14,31,51,0.55)' },
        '&:hover img': { transform: 'scale(1.05)' },
      }}
    >
      <Box sx={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden', bgcolor: brand.navy }}>
        {pkg.bannerImage && (
          <Box
            component="img"
            src={pkg.bannerImage}
            alt=""
            loading="lazy"
            sx={{ width: 1, height: 1, objectFit: 'cover', transition: `transform 700ms ${motion.easeOut}` }}
          />
        )}
        {pkg.isGroupDeparture && (
          <Box
            sx={{
              ...labelSx,
              fontSize: 10.5,
              position: 'absolute',
              left: 12,
              top: 12,
              bgcolor: brand.gold,
              color: brand.navyDeep,
              px: 1.25,
              py: 0.6,
              borderRadius: 999,
            }}
          >
            Group departure
          </Box>
        )}
      </Box>

      <Box sx={{ p: { xs: 2.25, md: 2.5 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {places && (
          <Box
            sx={{
              ...labelSx,
              fontSize: 11,
              color: brand.goldDark,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              '&::after': { content: '""', flex: 1, height: '1px', bgcolor: 'rgba(169,132,59,0.35)' },
            }}
          >
            <Box component="span" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {places}
            </Box>
          </Box>
        )}
        <Typography
          component={headingLevel}
          sx={{
            fontFamily: fonts.display,
            fontWeight: 600,
            textTransform: 'uppercase',
            fontSize: { xs: 18, md: 19 },
            lineHeight: 1.2,
            mt: 1.25,
            color: brand.navyDark,
            textWrap: 'balance',
          }}
        >
          {/* The title is the card's main link; it covers the whole card. */}
          <Box
            component={RouterLink}
            to={href}
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              '&::after': { content: '""', position: 'absolute', inset: 0, zIndex: 0 },
              '&:focus-visible': { outline: 'none' },
              '&:focus-visible::after': { outline: `2px solid ${brand.teal}`, outlineOffset: -2, borderRadius: '6px' },
            }}
          >
            {pkg.title}
          </Box>
        </Typography>
        <Box sx={{ ...labelSx, fontSize: 11, color: brand.muted, mt: 1.25 }}>
          {daysNights(pkg.durationDays, pkg.durationNights)}
        </Box>

        <Box sx={{ mt: 'auto', pt: 2.25 }}>
          <Box sx={{ ...labelSx, fontSize: 10.5, color: brand.muted }}>From</Box>
          <Typography
            sx={{
              fontFamily: fonts.display,
              fontSize: 22,
              fontWeight: 600,
              color: brand.navyDark,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1.2,
            }}
          >
            {formatPrice(pkg.startingPrice)}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, position: 'relative', zIndex: 1 }}>
            <Button
              component={RouterLink}
              to={href}
              variant="outlined"
              size="small"
              tabIndex={-1}
              aria-hidden
              sx={{ color: brand.navyDark, borderColor: 'rgba(19,40,64,0.45)', '&:hover': { bgcolor: brand.navyDark, color: '#fff', borderColor: brand.navyDark } }}
            >
              View more
            </Button>
            <Button
              size="small"
              onClick={() =>
                openEnquiry({
                  serviceType: 'PACKAGE',
                  itemTitle: pkg.title,
                  packageId: pkg.id,
                  destination: places,
                })
              }
              sx={{ color: brand.goldDark, px: 1.5, '&:hover': { bgcolor: 'rgba(201,165,92,0.12)' } }}
              aria-label={`Enquire about ${pkg.title}`}
            >
              Enquire
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
