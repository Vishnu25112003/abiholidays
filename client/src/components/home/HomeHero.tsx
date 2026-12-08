import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import { Box, Button, Container, IconButton, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useDarkHero } from '@/context/HeroContext';
import { brand, fonts, labelSx, motion } from '@/theme/theme';
import type { Destination, PackageCard, SiteSettings } from '@/types';

type Slide = { key: string; name: string; label: string; image: string; to?: string };

const SLIDE_MS = 6500;

/**
 * Packages switched to "Hero" in admin lead (up to 3), then destinations with a photo:
 * featured first, then those with packages, alternating India and abroad.
 */
function pickSlides(destinations: Destination[], packages: PackageCard[], settings: SiteSettings): Slide[] {
  const fromPackages: Slide[] = packages
    .filter((p) => p.showInHero && p.bannerImage)
    .slice(0, 3)
    .map((p) => {
      const d = p.destinations?.[0];
      return {
        key: `pkg-${p.slug}`,
        name: d?.name ?? p.title,
        label: d?.region || p.title,
        image: p.bannerImage!,
        to: `/packages/${p.slug}`,
      };
    });
  const used = new Set(fromPackages.map((s) => s.name.toLowerCase()));

  const withImage = destinations.filter((d) => d.image && !used.has(d.name.toLowerCase()));
  const ordered = [
    ...withImage.filter((d) => d.isFeatured),
    ...withImage.filter((d) => !d.isFeatured && d.packageCount > 0),
    ...withImage.filter((d) => !d.isFeatured && d.packageCount === 0),
  ];
  // Alternate India and abroad so the slider shows both sides of the business.
  const india = ordered.filter((d) => d.category === 'INDIA');
  const abroad = ordered.filter((d) => d.category === 'INTERNATIONAL');
  const mixed: Destination[] = [];
  while (fromPackages.length + mixed.length < 6 && (india.length || abroad.length)) {
    const next = (mixed.length % 2 === 0 ? india.shift() : abroad.shift()) ?? india.shift() ?? abroad.shift();
    if (next) mixed.push(next);
  }
  const slides: Slide[] = [...fromPackages, ...mixed.map((d) => ({
    key: d.slug,
    name: d.name,
    label: d.region || (d.category === 'INDIA' ? 'India' : 'International'),
    image: d.image!,
    to: `/destinations/${d.slug}`,
  }))];
  if (!slides.length && settings.hero.backgroundImage) {
    slides.push({ key: 'hero', name: settings.hero.titleOutline, label: settings.general.tagline, image: settings.hero.backgroundImage });
  }
  return slides;
}

export default function HomeHero({
  settings,
  destinations,
  packages,
}: {
  settings: SiteSettings;
  destinations: Destination[];
  packages: PackageCard[];
}) {
  useDarkHero();
  const slides = pickSlides(destinations, packages, settings);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || reduced.current) return;
    const t = window.setTimeout(() => setIndex((i) => ((i % count) + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, count, paused]);

  const active = count ? index % count : 0;
  const go = (dir: 1 | -1) => setIndex((active + dir + count) % count);
  const current = slides[active];
  const { hero, general } = settings;

  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      sx={{
        position: 'relative',
        minHeight: { xs: 600, md: 'max(640px, min(100svh, 860px))' },
        display: 'flex',
        alignItems: 'center',
        color: '#fff',
        bgcolor: brand.navyDeep,
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {/* Photos: crossfade, each with a slow push-in while it is shown. */}
      {slides.map((s, i) => (
        <Box
          key={s.key}
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: -2,
            opacity: i === active ? 1 : 0,
            transition: `opacity 1200ms ${motion.easeOut}`,
          }}
        >
          <Box
            component="img"
            src={s.image}
            alt=""
            fetchPriority={i === 0 ? 'high' : 'low'}
            loading={i === 0 ? 'eager' : 'lazy'}
            sx={{
              width: 1,
              height: 1,
              objectFit: 'cover',
              transform: i === active ? 'scale(1.08)' : 'scale(1)',
              transition: i === active ? `transform ${SLIDE_MS + 1500}ms linear` : 'transform 0ms 1200ms',
              '@media (prefers-reduced-motion: reduce)': { transform: 'none' },
            }}
          />
        </Box>
      ))}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          background:
            'linear-gradient(180deg, rgba(14,31,51,0.55) 0%, rgba(14,31,51,0.25) 38%, rgba(14,31,51,0.35) 62%, rgba(14,31,51,0.85) 100%)',
        }}
      />

      <Container maxWidth="lg" sx={{ textAlign: 'center', pt: { xs: 12, md: 14 }, pb: { xs: 12, md: 14 } }}>
        <Typography id="hero-title" component="h1" sx={visuallyHidden}>
          {general.siteName}: {hero.titleSolid} {hero.titleOutline}
        </Typography>
        <Typography
          aria-hidden
          sx={{ ...labelSx, fontSize: { xs: 12, md: 15 }, letterSpacing: { xs: '0.3em', md: '0.42em' }, color: 'rgba(255,255,255,0.88)' }}
        >
          Plan your next vacation in
        </Typography>

        {/* The place name: every slide is stacked; only the current one is visible. */}
        <Box sx={{ display: 'grid', mt: { xs: 2, md: 2.5 } }} aria-live="polite">
          {slides.map((s, i) => (
            <Box
              key={s.key}
              aria-hidden={i !== active}
              sx={{
                gridArea: '1 / 1',
                opacity: i === active ? 1 : 0,
                transform: i === active ? 'none' : 'translateY(18px)',
                transition: `opacity 700ms ${motion.easeOut} ${i === active ? '250ms' : '0ms'}, transform 900ms ${motion.easeOut} ${i === active ? '250ms' : '0ms'}`,
                visibility: i === active ? 'visible' : 'hidden',
              }}
            >
              <Typography
                component="p"
                sx={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '-0.03em',
                  lineHeight: 0.92,
                  fontSize: s.name.length > 12 ? { xs: 44, sm: 76, md: 112 } : { xs: 56, sm: 96, md: 148 },
                  color: brand.offWhite,
                  textWrap: 'balance',
                  textShadow: '0 4px 40px rgba(14,31,51,0.35)',
                }}
              >
                {s.name}
              </Typography>
              <Typography sx={{ ...labelSx, mt: { xs: 1.5, md: 2 }, color: 'rgba(255,255,255,0.9)' }}>{s.label}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'center', mt: { xs: 5, md: 7 } }}>
          <Button
            component={RouterLink}
            to="/#booking"
            variant="contained"
            color="warning"
            size="large"
            sx={{ '&:hover': { bgcolor: brand.goldLight } }}
          >
            Plan my journey
          </Button>
          {current?.to && (
            <Button
              component={RouterLink}
              to={current.to}
              variant="outlined"
              size="large"
              sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
            >
              Explore {current.name}
            </Button>
          )}
        </Box>
        <Typography sx={{ ...labelSx, mt: 3, color: 'rgba(255,255,255,0.75)' }}>{general.tagline}</Typography>
      </Container>

      {count > 1 && (
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: { xs: 20, md: 32 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <IconButton aria-label="Previous destination" onClick={() => go(-1)} sx={heroArrow}>
            <WestIcon fontSize="small" />
          </IconButton>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {slides.map((s, i) => (
              <Box
                key={s.key}
                component="button"
                type="button"
                aria-label={`Show ${s.name}`}
                aria-current={i === active}
                onClick={() => setIndex(i)}
                sx={{
                  width: i === active ? 28 : 8,
                  height: 8,
                  p: 0,
                  border: 0,
                  borderRadius: 999,
                  cursor: 'pointer',
                  bgcolor: i === active ? brand.gold : 'rgba(255,255,255,0.55)',
                  transition: `width 400ms ${motion.easeOut}, background-color 400ms ${motion.easeOut}`,
                }}
              />
            ))}
          </Box>
          <IconButton aria-label="Next destination" onClick={() => go(1)} sx={heroArrow}>
            <EastIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}

const heroArrow = {
  color: '#fff',
  border: '1.5px solid rgba(255,255,255,0.5)',
  width: 40,
  height: 40,
  '&:hover': { bgcolor: '#fff', color: brand.navyDark },
} as const;

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;
