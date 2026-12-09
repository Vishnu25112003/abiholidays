import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, IconButton, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Eyebrow } from '@/components/common/SectionHeading';
import { useCurrency } from '@/context/CurrencyContext';
import { useDarkHero } from '@/context/HeroContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand, fonts, labelSx, motion } from '@/theme/theme';
import type { Destination, PackageCard, SiteSettings } from '@/types';
import { durationLabel, whatsappLink } from '@/utils/format';

type Slide = {
  key: string;
  kind: 'banner' | 'package' | 'destination';
  /** Short name for thumbnails and dots. */
  name: string;
  eyebrow: string;
  title: string;
  /** Second line of the banner title (admin "outline" title), drawn in gold. */
  outline?: string;
  text?: string;
  image: string;
  to?: string;
  /** Banner slides: main button text. */
  button?: string;
  pkg?: PackageCard;
};

/**
 * Admin decides what the slider shows (Homepage content → Hero slider):
 * 1. the photo slides, in their order (hidden ones skipped),
 * 2. if switched on, every package marked "Hero", in package order,
 * capped at the chosen number of slides. Destinations only fill in when admin has no slides at all.
 */
function pickSlides(destinations: Destination[], packages: PackageCard[], settings: SiteSettings): Slide[] {
  const { hero, general } = settings;
  const slides: Slide[] = [];
  const photoSlides = (hero.slides ?? []).filter((x) => x.active && x.image);
  // Older settings: a single background photo and no slide list.
  if (!hero.slides?.length && hero.backgroundImage) {
    photoSlides.push({
      id: 'banner', image: hero.backgroundImage, imagePublicId: null, eyebrow: '', title: '', highlight: '',
      text: '', buttonText: '', buttonLink: '', active: true,
    });
  }
  for (const x of photoSlides) {
    const title = x.title || hero.titleSolid;
    const outline = x.title ? x.highlight : x.highlight || hero.titleOutline;
    slides.push({
      key: `slide-${x.id}`,
      kind: 'banner',
      name: [title, outline].filter(Boolean).join(' '),
      eyebrow: x.eyebrow || general.tagline || `Welcome to ${general.siteName}`,
      title,
      outline,
      text: x.text || hero.subtitle,
      image: x.image,
      to: x.buttonLink || '/#booking',
      button: x.buttonText || hero.primaryButtonText || 'Book now',
    });
  }
  for (const p of hero.includePackages === false ? [] : packages.filter((x) => x.showInHero && x.bannerImage)) {
    const places = p.destinations?.map((d) => d.name).join(' · ');
    slides.push({
      key: `pkg-${p.slug}`,
      kind: 'package',
      name: p.title,
      eyebrow: places || p.destinations?.[0]?.region || 'Holiday package',
      title: p.title,
      text: p.shortDescription,
      image: p.bannerImage!,
      to: `/packages/${p.slug}`,
      pkg: p,
    });
  }
  if (slides.length === 0) {
    const used = new Set(slides.map((x) => x.name.toLowerCase()));
    const withImage = destinations.filter((d) => d.image && !used.has(d.name.toLowerCase()));
    const ordered = [...withImage.filter((d) => d.isFeatured), ...withImage.filter((d) => !d.isFeatured)];
    for (const d of ordered.slice(0, 5)) {
      slides.push({
        key: d.slug,
        kind: 'destination',
        name: d.name,
        eyebrow: d.region || (d.category === 'INDIA' ? 'India' : 'International'),
        title: d.name,
        text: d.tagline ?? undefined,
        image: d.image!,
        to: `/destinations/${d.slug}`,
      });
    }
  }
  return slides.slice(0, Math.max(1, hero.maxSlides || 6));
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
  const { openEnquiry } = usePublicUi();
  const { formatPrice } = useCurrency();
  const slides = pickSlides(destinations, packages, settings);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const count = slides.length;
  const SLIDE_MS = Math.min(30, Math.max(3, settings.hero.intervalSeconds || 6)) * 1000;

  useEffect(() => {
    if (count < 2 || paused || reduced) return;
    const t = window.setTimeout(() => setIndex((i) => ((i % count) + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, count, paused, reduced, SLIDE_MS]);

  const active = count ? index % count : 0;
  const go = (dir: 1 | -1) => setIndex((active + dir + count) % count);
  const { hero, general, contact } = settings;
  const whatsapp = contact.whatsapp;

  const actions = (s: Slide) => {
    const ghost = {
      color: '#fff',
      borderColor: 'rgba(255,255,255,0.6)',
      '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' },
    };
    if (s.kind === 'banner') {
      return (
        <>
          <Button
            {...(/^https?:\/\//.test(s.to ?? '')
              ? { href: s.to, target: '_blank', rel: 'noopener' }
              : { component: RouterLink, to: s.to ?? '/#booking' })}
            variant="contained"
            color="warning"
            size="large"
            sx={{ '&:hover': { bgcolor: brand.goldLight } }}
          >
            {s.button}
          </Button>
          {hero.secondaryButtonText && whatsapp && (
            <Button
              href={whatsappLink(whatsapp, `Hi ${general.siteName}, I would like to plan a trip.`)}
              target="_blank"
              rel="noopener"
              variant="outlined"
              size="large"
              startIcon={<WhatsAppIcon />}
              sx={ghost}
            >
              {hero.secondaryButtonText}
            </Button>
          )}
        </>
      );
    }
    return (
      <>
        <Button component={RouterLink} to={s.to!} variant="contained" color="warning" size="large" sx={{ '&:hover': { bgcolor: brand.goldLight } }}>
          {s.kind === 'package' ? 'View package' : `Explore ${s.name}`}
        </Button>
        <Button
          variant="outlined"
          size="large"
          sx={ghost}
          onClick={() =>
            openEnquiry(
              s.pkg
                ? { serviceType: 'PACKAGE', itemTitle: s.pkg.title, packageId: s.pkg.id, destination: s.eyebrow }
                : { serviceType: 'PACKAGE', destination: s.name },
            )
          }
        >
          {hero.primaryButtonText || 'Enquire'}
        </Button>
      </>
    );
  };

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
        minHeight: { xs: 620, md: 'max(680px, min(100svh, 880px))' },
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
          background: {
            xs: 'linear-gradient(180deg, rgba(14,31,51,0.6) 0%, rgba(14,31,51,0.45) 45%, rgba(14,31,51,0.9) 100%)',
            md: 'linear-gradient(90deg, rgba(14,31,51,0.82) 0%, rgba(14,31,51,0.5) 50%, rgba(14,31,51,0.15) 100%), linear-gradient(180deg, rgba(14,31,51,0.5) 0%, transparent 30%, transparent 65%, rgba(14,31,51,0.8) 100%)',
          },
        }}
      />

      <Typography id="hero-title" component="h1" sx={visuallyHidden}>
        {general.siteName}: {hero.titleSolid} {hero.titleOutline}
      </Typography>

      <Container maxWidth="lg" sx={{ pt: { xs: 13, md: 12 }, pb: { xs: 17, md: 30 } }}>
        {/* Every slide's text is stacked in one cell; only the current one is visible. */}
        <Box sx={{ display: 'grid', maxWidth: 760 }} aria-live="polite">
          {slides.map((s, i) => {
            const on = i === active;
            return (
              <Box
                key={s.key}
                aria-hidden={!on}
                sx={{
                  gridArea: '1 / 1',
                  alignSelf: 'center',
                  opacity: on ? 1 : 0,
                  transform: on ? 'none' : 'translateY(18px)',
                  transition: `opacity 700ms ${motion.easeOut} ${on ? '250ms' : '0ms'}, transform 900ms ${motion.easeOut} ${on ? '250ms' : '0ms'}`,
                  visibility: on ? 'visible' : 'hidden',
                }}
              >
                <Eyebrow dark>{s.eyebrow}</Eyebrow>
                <Typography
                  component="p"
                  sx={{
                    fontFamily: fonts.display,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '-0.02em',
                    lineHeight: 0.98,
                    fontSize: s.title.length > 22 ? { xs: 38, sm: 56, md: 72 } : { xs: 48, sm: 72, md: 96 },
                    mt: 2,
                    color: brand.offWhite,
                    textWrap: 'balance',
                    textShadow: '0 4px 40px rgba(14,31,51,0.35)',
                  }}
                >
                  {s.title}
                  {s.outline && (
                    <Box
                      component="span"
                      sx={{
                        // Gold rather than an outline: this variable font shows its inner
                        // contours when stroked.
                        display: 'block',
                        color: brand.gold,
                      }}
                    >
                      {s.outline}
                    </Box>
                  )}
                </Typography>
                {s.pkg && (
                  <Typography sx={{ ...labelSx, mt: 2.5, color: brand.goldLight, fontSize: 13 }}>
                    {durationLabel(s.pkg.durationDays, s.pkg.durationNights)} · From {formatPrice(s.pkg.startingPrice)}
                  </Typography>
                )}
                {s.text && (
                  <Typography
                    sx={{
                      mt: s.pkg ? 1.5 : 2.5,
                      fontSize: { xs: 16, md: 18 },
                      lineHeight: 1.6,
                      color: 'rgba(255,255,255,0.88)',
                      maxWidth: '54ch',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {s.text}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: { xs: 4, md: 5 } }}>
                  {on && actions(s)}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Container>

      {count > 1 && (
        <>
          {/* Desktop: every banner as a thumbnail, so all of them are visible at once. */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              // Clear of the search bar, which overlaps the hero by 40px.
              bottom: 76,
              display: { xs: 'none', md: 'block' },
            }}
          >
            <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
              <Box
                role="tablist"
                aria-label="Hero banners"
                sx={{ display: 'flex', gap: 1.25, overflowX: 'auto', flex: 1, pb: 0.5, scrollbarWidth: 'none' }}
              >
                {slides.map((s, i) => {
                  const on = i === active;
                  return (
                    <Box
                      key={s.key}
                      component="button"
                      type="button"
                      role="tab"
                      aria-selected={on}
                      aria-label={`Show ${s.name}`}
                      onClick={() => setIndex(i)}
                      sx={{
                        flex: '0 0 176px',
                        textAlign: 'left',
                        font: 'inherit',
                        color: '#fff',
                        cursor: 'pointer',
                        p: 0,
                        border: 0,
                        bgcolor: 'transparent',
                        opacity: on ? 1 : 0.72,
                        transition: `opacity 300ms ${motion.easeOut}`,
                        '&:hover': { opacity: 1 },
                        '&:focus-visible': { outline: `2px solid ${brand.gold}`, outlineOffset: 3 },
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          height: 86,
                          borderRadius: '8px',
                          overflow: 'hidden',
                          outline: on ? `2px solid ${brand.gold}` : '1px solid rgba(255,255,255,0.35)',
                          outlineOffset: on ? 0 : -1,
                        }}
                      >
                        <Box component="img" src={s.image} alt="" loading="lazy" sx={{ width: 1, height: 1, objectFit: 'cover', display: 'block' }} />
                        {on && !paused && !reduced && (
                          <Box
                            key={`bar-${index}`}
                            aria-hidden
                            sx={{
                              position: 'absolute',
                              left: 0,
                              bottom: 0,
                              height: 3,
                              bgcolor: brand.gold,
                              animation: `heroBar ${SLIDE_MS}ms linear forwards`,
                              '@keyframes heroBar': { from: { width: '0%' }, to: { width: '100%' } },
                            }}
                          />
                        )}
                      </Box>
                      <Box
                        sx={{
                          mt: 1,
                          fontSize: 13,
                          fontWeight: 600,
                          lineHeight: 1.3,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {s.name}
                      </Box>
                    </Box>
                  );
                })}
              </Box>
              <Box sx={{ display: 'flex', gap: 1, pb: 3.5 }}>
                <IconButton aria-label="Previous banner" onClick={() => go(-1)} sx={heroArrow}>
                  <WestIcon fontSize="small" />
                </IconButton>
                <IconButton aria-label="Next banner" onClick={() => go(1)} sx={heroArrow}>
                  <EastIcon fontSize="small" />
                </IconButton>
              </Box>
            </Container>
          </Box>

          {/* Phones: arrows and dots. */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 44,
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <IconButton aria-label="Previous banner" onClick={() => go(-1)} sx={heroArrow}>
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
            <IconButton aria-label="Next banner" onClick={() => go(1)} sx={heroArrow}>
              <EastIcon fontSize="small" />
            </IconButton>
          </Box>
        </>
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
