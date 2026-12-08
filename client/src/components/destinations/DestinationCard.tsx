import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { brand, fonts, labelSx, motion } from '@/theme/theme';
import type { Destination } from '@/types';

export const categoryLabel = { INDIA: 'India', INTERNATIONAL: 'International' } as const;

export const packageCountLabel = (n: number) =>
  n === 0 ? 'Custom trips' : `${n} ${n === 1 ? 'package' : 'packages'}`;

/** Photo card for a destination: the picture fills the card, its name sits on a dark scrim. */
export default function DestinationCard({
  destination: d,
  featured,
  headingLevel = 'h3',
}: {
  destination: Destination;
  /** Large landscape card with the tagline ("Destination of the month"). */
  featured?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <Box
      component={RouterLink}
      to={`/destinations/${d.slug}`}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        aspectRatio: featured ? { xs: '4 / 5', sm: '4 / 3', md: '16 / 11' } : '3 / 4',
        overflow: 'hidden',
        borderRadius: '6px',
        bgcolor: brand.navy,
        color: '#fff',
        textDecoration: 'none',
        isolation: 'isolate',
        transition: `transform 400ms ${motion.easeOut}, box-shadow 400ms ${motion.easeOut}`,
        '&:hover, &:focus-visible': {
          transform: 'translateY(-4px)',
          boxShadow: '0 22px 40px -24px rgba(14,31,51,0.7)',
        },
        '&:hover img, &:focus-visible img': { transform: 'scale(1.06)' },
        '&:hover .dest-rule, &:focus-visible .dest-rule': { width: 40 },
      }}
    >
      {d.image && (
        <Box
          component="img"
          src={d.image}
          alt=""
          loading="lazy"
          sx={{
            position: 'absolute',
            inset: 0,
            width: 1,
            height: 1,
            objectFit: 'cover',
            zIndex: -2,
            transition: `transform 900ms ${motion.easeOut}`,
          }}
        />
      )}
      {/* Scrim so the white text stays readable on any photo. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          background: 'linear-gradient(180deg, rgba(14,31,51,0) 35%, rgba(14,31,51,0.55) 62%, rgba(14,31,51,0.92) 100%)',
        }}
      />
      <Box sx={{ p: featured ? { xs: 2.5, md: 4 } : 2.5 }}>
        <Box
          sx={{
            ...labelSx,
            fontSize: 11,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            color: 'rgba(255,255,255,0.85)',
          }}
        >
          <Box
            className="dest-rule"
            sx={{ width: 24, height: 2, bgcolor: brand.gold, transition: `width 400ms ${motion.easeOut}` }}
          />
          {d.region || categoryLabel[d.category]}
        </Box>
        <Typography
          component={headingLevel}
          sx={{
            fontFamily: fonts.display,
            mt: 1,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '-0.01em',
            lineHeight: 1.05,
            fontSize: featured ? { xs: 28, md: 40 } : { xs: 20, md: 21 },
            textWrap: 'balance',
          }}
        >
          {d.name}
        </Typography>
        {featured && d.tagline && (
          <Typography sx={{ mt: 1.25, fontSize: { xs: 15, md: 16 }, color: 'rgba(255,255,255,0.88)', maxWidth: '46ch' }}>
            {d.tagline}
          </Typography>
        )}
        <Box sx={{ ...labelSx, fontSize: 11, mt: 1.5, color: brand.goldLight }}>
          {packageCountLabel(d.packageCount)}
        </Box>
      </Box>
    </Box>
  );
}
