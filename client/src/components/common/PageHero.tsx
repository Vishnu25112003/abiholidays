import { Box, Breadcrumbs, Container, Link, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useDarkHero } from '@/context/HeroContext';
import { brand, fonts, labelSx } from '@/theme/theme';
import { Eyebrow } from './SectionHeading';

type Crumb = { label: string; to?: string };

type Props = {
  title: ReactNode;
  eyebrow?: ReactNode;
  intro?: ReactNode;
  image?: string | null;
  crumbs?: Crumb[];
  align?: 'left' | 'center';
  /** Extra space at the bottom for a card that overlaps the hero (e.g. a stats or filter bar). */
  overlap?: boolean;
  size?: 'lg' | 'md';
  children?: ReactNode;
};

/** Top of an inner page: a photo (or navy field) under the transparent header, with the page title. */
export default function PageHero({ title, eyebrow, intro, image, crumbs, align = 'left', overlap, size = 'lg', children }: Props) {
  useDarkHero();
  const center = align === 'center';
  return (
    <Box
      component="section"
      aria-labelledby="page-title"
      sx={{
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        bgcolor: brand.navyDark,
        color: '#fff',
        pt: { xs: 15, md: 19 },
        pb: overlap ? { xs: 12, md: 14 } : { xs: 7, md: 9 },
        minHeight: image && size === 'lg' ? { md: 520 } : undefined,
        display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      {image && (
        <Box
          component="img"
          src={image}
          alt=""
          fetchPriority="high"
          sx={{ position: 'absolute', inset: 0, width: 1, height: 1, objectFit: 'cover', zIndex: -2 }}
        />
      )}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          background: image
            ? 'linear-gradient(180deg, rgba(14,31,51,0.7) 0%, rgba(14,31,51,0.35) 45%, rgba(14,31,51,0.85) 100%)'
            : 'none',
        }}
      />
      <Container maxWidth="lg" sx={{ textAlign: center ? 'center' : 'left' }}>
        {crumbs && crumbs.length > 0 && (
          <Breadcrumbs
            aria-label="Breadcrumb"
            separator="/"
            sx={{
              ...labelSx,
              fontSize: 11,
              mb: 3,
              color: 'rgba(255,255,255,0.6)',
              '& ol': { justifyContent: center ? 'center' : 'flex-start' },
              '& a': { color: 'rgba(255,255,255,0.85)', textDecoration: 'none', '&:hover': { color: brand.goldLight } },
            }}
          >
            {crumbs.map((c) =>
              c.to ? (
                <Link key={c.label} component={RouterLink} to={c.to}>
                  {c.label}
                </Link>
              ) : (
                <Typography key={c.label} component="span" sx={{ font: 'inherit', color: '#fff' }} aria-current="page">
                  {c.label}
                </Typography>
              ),
            )}
          </Breadcrumbs>
        )}
        {eyebrow && <Eyebrow dark center={center}>{eyebrow}</Eyebrow>}
        <Typography
          id="page-title"
          variant="h1"
          sx={{
            mt: eyebrow ? 2 : 0,
            fontFamily: fonts.display,
            fontSize: size === 'lg' ? { xs: 40, sm: 56, md: 76 } : { xs: 32, sm: 42, md: 54 },
            textWrap: 'balance',
            maxWidth: center ? 'none' : 900,
            textShadow: image ? '0 2px 30px rgba(14,31,51,0.35)' : 'none',
          }}
        >
          {title}
        </Typography>
        {intro && (
          <Typography
            sx={{
              mt: 2.5,
              fontSize: { xs: 16, md: 18 },
              color: 'rgba(255,255,255,0.86)',
              maxWidth: '60ch',
              mx: center ? 'auto' : 0,
            }}
          >
            {intro}
          </Typography>
        )}
        {children}
      </Container>
    </Box>
  );
}
