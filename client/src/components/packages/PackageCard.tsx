import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { Box, Button, Card, CardActionArea, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand } from '@/theme/theme';
import type { PackageCard as PackageCardType } from '@/types';
import { countriesLine, durationLabel } from '@/utils/format';

export default function PackageCard({ pkg }: { pkg: PackageCardType }) {
  const { formatPrice } = useCurrency();
  const { openEnquiry } = usePublicUi();
  const href = `/packages/${pkg.slug}`;

  return (
    <Card
      component="article"
      elevation={0}
      sx={{
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#fff',
        border: '1px solid rgba(30,58,95,0.1)',
        transition: 'box-shadow 250ms ease-out, transform 250ms cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': { boxShadow: '0 18px 36px -22px rgba(19,40,64,0.45)', transform: 'translateY(-3px)' },
        '&:hover img': { transform: 'scale(1.04)' },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={href}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <Box sx={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden', bgcolor: brand.navy }}>
          {pkg.bannerImage && (
            <Box
              component="img"
              src={pkg.bannerImage}
              alt=""
              loading="lazy"
              sx={{
                width: 1,
                height: 1,
                objectFit: 'cover',
                transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          )}
          <Box
            sx={{
              position: 'absolute',
              left: 12,
              top: 12,
              bgcolor: brand.navy,
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              px: 1.25,
              py: 0.5,
              borderRadius: 1,
            }}
          >
            {durationLabel(pkg.durationDays, pkg.durationNights)}
          </Box>
          {pkg.isGroupDeparture && (
            <Box
              sx={{
                position: 'absolute',
                right: 12,
                top: 12,
                bgcolor: brand.gold,
                color: brand.navyDark,
                fontSize: 12,
                fontWeight: 800,
                px: 1.25,
                py: 0.5,
                borderRadius: 1,
              }}
            >
              Group departure
            </Box>
          )}
        </Box>
        <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
          {pkg.countries.length > 0 && (
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: 13,
                fontWeight: 600,
                color: brand.teal,
              }}
            >
              <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
              {countriesLine(pkg)}
            </Typography>
          )}
          <Typography variant="h3" sx={{ fontSize: 20, mt: 0.75, color: brand.navy, textWrap: 'balance' }}>
            {pkg.title}
          </Typography>
          <Typography
            sx={{
              mt: 1,
              fontSize: 14,
              color: 'text.secondary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {pkg.shortDescription}
          </Typography>
          <Box sx={{ mt: 'auto', pt: 2 }}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Starting from, per person</Typography>
            <Typography
              sx={{ fontSize: 22, fontWeight: 800, color: brand.navy, fontVariantNumeric: 'tabular-nums' }}
            >
              {formatPrice(pkg.startingPrice)}
            </Typography>
          </Box>
        </Box>
      </CardActionArea>
      <Box sx={{ display: 'flex', gap: 1, px: 2.5, pb: 2.5 }}>
        <Button
          component={RouterLink}
          to={href}
          variant="contained"
          color="primary"
          size="small"
          sx={{ flex: 1.35, px: 1.25, whiteSpace: 'nowrap' }}
        >
          View details
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          onClick={() =>
            openEnquiry({
              serviceType: 'PACKAGE',
              itemTitle: pkg.title,
              packageId: pkg.id,
              destination: countriesLine(pkg),
            })
          }
          sx={{ flex: 1, px: 1.25, whiteSpace: 'nowrap' }}
        >
          Enquire
        </Button>
      </Box>
    </Card>
  );
}
