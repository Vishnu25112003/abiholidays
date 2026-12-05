import EastIcon from '@mui/icons-material/East';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import SocialLinks from '@/components/layout/SocialLinks';
import { useCurrency } from '@/context/CurrencyContext';
import { brand } from '@/theme/theme';
import type { PackageCard, SiteSettings } from '@/types';
import { countriesLine, durationLabel, whatsappLink } from '@/utils/format';

/** Row of left-pointing triangles from the flat travel style. */
function Chevrons({
  count = 5,
  size = 14,
  color = '#fff',
}: {
  count?: number;
  size?: number;
  color?: string;
}) {
  return (
    <Box aria-hidden sx={{ display: 'flex', gap: `${size * 0.35}px` }}>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 10 10">
          <path d="M10 0 L0 5 L10 10 Z" fill={color} />
        </svg>
      ))}
    </Box>
  );
}

function DotGrid({ cols = 4, rows = 4 }: { cols?: number; rows?: number }) {
  return (
    <Box
      aria-hidden
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 6px)`,
        gap: '16px',
        '& span': { width: 6, height: 6, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.85)' },
      }}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <span key={i} />
      ))}
    </Box>
  );
}

function HeroCard({ pkg }: { pkg: PackageCard }) {
  const { formatPrice } = useCurrency();
  return (
    <Box
      component="article"
      sx={{
        bgcolor: '#fff',
        color: brand.ink,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 24px 40px -24px rgba(0,0,0,0.6)',
        minWidth: { xs: 240, md: 0 },
        scrollSnapAlign: 'start',
        transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': { transform: 'translateY(-6px)' },
      }}
    >
      <Box sx={{ aspectRatio: '4 / 3', overflow: 'hidden', bgcolor: brand.navy }}>
        {pkg.bannerImage && (
          <Box
            component="img"
            src={pkg.bannerImage}
            alt=""
            sx={{ width: 1, height: 1, objectFit: 'cover' }}
          />
        )}
      </Box>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Typography
          component="h3"
          sx={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25, color: brand.navy }}
        >
          {pkg.title}
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 0.75, lineHeight: 1.55 }}>
          {durationLabel(pkg.durationDays, pkg.durationNights)} · {countriesLine(pkg)}
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1.25 }}>
          From{' '}
          <Box
            component="span"
            sx={{ fontWeight: 800, fontSize: 16, color: brand.navy, fontVariantNumeric: 'tabular-nums' }}
          >
            {formatPrice(pkg.startingPrice)}
          </Box>
        </Typography>
        <Box sx={{ mt: 'auto', pt: 1.75 }}>
          <Button
            component={RouterLink}
            to={`/packages/${pkg.slug}`}
            size="small"
            variant="contained"
            color="secondary"
            endIcon={<PlayCircleIcon sx={{ fontSize: '16px !important' }} />}
            sx={{ fontSize: 11, px: 1.5, py: 0.6 }}
            aria-label={`Read more about ${pkg.title}`}
          >
            Read more
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default function HeroSection({
  settings,
  packages,
}: {
  settings: SiteSettings;
  packages: PackageCard[];
}) {
  const { hero, contact, social } = settings;
  const cards = packages.filter((p) => p.showInHero).slice(0, 3);
  const shown = cards.length ? cards : packages.slice(0, 3);

  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        color: '#fff',
        bgcolor: brand.navyDark,
        overflow: 'hidden',
        minHeight: { md: 'calc(100svh - 116px)' },
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {hero.backgroundImage && (
        <Box
          component="img"
          src={hero.backgroundImage}
          alt=""
          fetchPriority="high"
          sx={{
            position: 'absolute',
            inset: 0,
            width: 1,
            height: 1,
            objectFit: 'cover',
            objectPosition: '60% 40%',
          }}
        />
      )}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          background: {
            xs: 'linear-gradient(180deg, rgba(19,40,64,0.78) 0%, rgba(19,40,64,0.88) 100%)',
            md: 'linear-gradient(100deg, rgba(19,40,64,0.92) 0%, rgba(19,40,64,0.78) 42%, rgba(31,122,140,0.45) 100%)',
          },
        }}
      />

      {/* Vertical social bar */}
      <Box
        sx={{
          position: 'absolute',
          left: { md: 24, lg: 40 },
          top: 0,
          bottom: 0,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          zIndex: 1,
        }}
      >
        <Box sx={{ width: 3, height: 140, bgcolor: '#fff', borderRadius: 2 }} />
        <SocialLinks social={social} direction="column" />
      </Box>

      <Container
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 1,
          py: { xs: 7, md: 10 },
          display: 'grid',
          gap: { xs: 5, md: 4 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 11fr) minmax(0, 13fr)' },
          alignItems: 'center',
          pl: { md: 10, lg: 6 },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              position: 'absolute',
              top: { md: -72 },
              right: { md: 0 },
              display: { xs: 'none', md: 'block' },
            }}
          >
            <DotGrid />
          </Box>
          <Typography
            id="hero-title"
            variant="h1"
            sx={{
              fontSize: { xs: 'clamp(30px, 10vw, 48px)', sm: 56, md: 50, lg: 62 },
              lineHeight: 1.02,
              letterSpacing: '-0.01em',
            }}
          >
            <Box component="span" sx={{ display: 'block' }}>
              {hero.titleSolid}
            </Box>
            <Box
              component="span"
              sx={{
                display: 'block',
                color: 'transparent',
                WebkitTextStroke: { xs: '1.5px #fff', md: '2px #fff' },
                overflowWrap: 'break-word',
              }}
            >
              {hero.titleOutline}
            </Box>
          </Typography>
          <Typography
            sx={{ mt: 3, fontSize: { xs: 16, md: 17 }, maxWidth: 460, color: 'rgba(255,255,255,0.86)' }}
          >
            {hero.subtitle}
          </Typography>
          <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
            <Button
              component={RouterLink}
              to="/#booking"
              variant="contained"
              color="secondary"
              size="large"
              endIcon={<PlayCircleIcon />}
              sx={{ px: 4, py: 1.6, fontSize: 16, fontWeight: 800, textTransform: 'uppercase' }}
            >
              {hero.primaryButtonText}
            </Button>
            {contact.whatsapp && hero.secondaryButtonText && (
              <Button
                href={whatsappLink(contact.whatsapp, 'Hi, I would like to plan a trip.')}
                target="_blank"
                rel="noopener"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={{ color: '#fff', px: 2, py: 1.6, '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
              >
                {hero.secondaryButtonText}
              </Button>
            )}
          </Box>
        </Box>

        {shown.length > 0 && (
          <Box>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'flex-end', mb: 3 }}>
              <Chevrons />
            </Box>
            <Box
              sx={{
                display: { xs: 'flex', md: 'grid' },
                gridTemplateColumns: { md: `repeat(${shown.length}, 1fr)` },
                gap: 2,
                overflowX: { xs: 'auto', md: 'visible' },
                scrollSnapType: 'x mandatory',
                scrollPaddingInline: { xs: '16px', sm: '24px' },
                scrollbarWidth: 'none',
                '&::-webkit-scrollbar': { display: 'none' },
                pb: { xs: 1, md: 0 },
                mx: { xs: -2, sm: -3, md: 0 },
                px: { xs: 2, sm: 3, md: 0 },
              }}
            >
              {shown.map((p) => (
                <HeroCard key={p.id} pkg={p} />
              ))}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Chevrons color={brand.goldLight} />
              </Box>
              <Button
                component={RouterLink}
                to="/packages"
                endIcon={<EastIcon />}
                sx={{ color: '#fff', ml: 'auto' }}
              >
                All packages
              </Button>
            </Box>
          </Box>
        )}
      </Container>
    </Box>
  );
}
