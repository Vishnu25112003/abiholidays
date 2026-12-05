import { Box, Container, Skeleton } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import BrandLogo from '@/components/layout/BrandLogo';
import { brand } from '@/theme/theme';

const sweep = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(260%); }
`;

const breathe = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.72; transform: scale(0.97); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

/** Under reduced motion the bar sits still instead of sweeping. */
const still = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };

/** Thin track with a teal-to-gold segment sweeping across it. */
function SweepBar({ width = 168, height = 3 }: { width?: number | string; height?: number }) {
  return (
    <Box
      sx={{
        width,
        height,
        overflow: 'hidden',
        bgcolor: 'rgba(30,58,95,0.1)',
        borderRadius: height,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          width: '40%',
          borderRadius: height,
          background: `linear-gradient(90deg, ${brand.teal}, ${brand.gold})`,
          animation: `${sweep} 1.25s cubic-bezier(0.65, 0, 0.35, 1) infinite`,
          ...still,
        }}
      />
    </Box>
  );
}

/** First load of the website: the logo breathing above a sweeping bar. */
export function PageLoader({ logo, name }: { logo?: string | null; name?: string }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: brand.offWhite,
        // Only show after a short delay so fast loads never flash a loader.
        animation: `${fadeIn} 0.4s ease 0.15s both`,
      }}
    >
      <Box sx={{ display: 'grid', justifyItems: 'center', gap: 3 }}>
        <Box sx={{ animation: `${breathe} 2.4s ease-in-out infinite`, ...still }}>
          <BrandLogo src={logo} name={name} height={64} to={null} />
        </Box>
        <SweepBar />
        <Box component="span" sx={visuallyHidden}>
          Loading
        </Box>
      </Box>
    </Box>
  );
}

/** Route change: a slim bar pinned to the top of the window. */
export function RouteLoader() {
  return (
    <Box role="status" sx={{ minHeight: '70vh' }}>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: (t) => t.zIndex.appBar + 2,
          animation: `${fadeIn} 0.2s ease 0.1s both`,
        }}
      >
        <SweepBar width="100%" height={3} />
      </Box>
      <Box component="span" sx={visuallyHidden}>
        Loading page
      </Box>
    </Box>
  );
}

const wave = { animation: 'wave' as const, sx: { bgcolor: 'rgba(30,58,95,0.08)' } };

/** One placeholder card, shaped like the package / tour / vehicle cards. */
export function CardSkeleton({ ratio = '4 / 3' }: { ratio?: string }) {
  return (
    <Box sx={{ bgcolor: '#fff', border: '1px solid rgba(30,58,95,0.08)' }} aria-hidden>
      <Skeleton variant="rectangular" {...wave} sx={{ ...wave.sx, height: 'auto', aspectRatio: ratio }} />
      <Box sx={{ p: 2.5 }}>
        <Skeleton {...wave} width="38%" height={18} />
        <Skeleton {...wave} width="82%" height={30} sx={{ ...wave.sx, mt: 0.5 }} />
        <Skeleton {...wave} width="64%" height={18} />
        <Box sx={{ display: 'flex', gap: 1.5, mt: 2.5 }}>
          <Skeleton variant="rectangular" {...wave} height={40} sx={{ ...wave.sx, flex: 1.35 }} />
          <Skeleton variant="rectangular" {...wave} height={40} sx={{ ...wave.sx, flex: 1 }} />
        </Box>
      </Box>
    </Box>
  );
}

/** A grid of placeholder cards matching the listing grid. */
export function CardGridSkeleton({
  count = 6,
  ratio,
  label,
}: {
  count?: number;
  ratio?: string;
  label: string;
}) {
  return (
    <Box role="status">
      <Box component="span" sx={visuallyHidden}>
        {label}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2.5, md: 3 },
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
          animation: `${fadeIn} 0.3s ease both`,
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <CardSkeleton key={i} ratio={ratio} />
        ))}
      </Box>
    </Box>
  );
}

/** Package detail page placeholder: banner, title, facts strip and text. */
export function DetailSkeleton() {
  return (
    <Box role="status" sx={{ animation: `${fadeIn} 0.3s ease both` }}>
      <Box component="span" sx={visuallyHidden}>
        Loading package
      </Box>
      <Box
        sx={{ bgcolor: brand.navy, height: { xs: 320, md: 440 }, position: 'relative', overflow: 'hidden' }}
      >
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{ position: 'absolute', inset: 0, height: 1, bgcolor: 'rgba(255,255,255,0.04)' }}
        />
        <Container
          maxWidth="lg"
          sx={{
            position: 'relative',
            height: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            pb: { xs: 5, md: 7 },
          }}
        >
          <Skeleton animation="wave" width="22%" height={20} sx={{ bgcolor: 'rgba(255,255,255,0.12)' }} />
          <Skeleton animation="wave" width="58%" height={64} sx={{ bgcolor: 'rgba(255,255,255,0.14)' }} />
          <Skeleton animation="wave" width="36%" height={22} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }} aria-hidden>
        <Box
          sx={{
            bgcolor: '#fff',
            border: '1px solid rgba(30,58,95,0.08)',
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
            gap: 2,
            p: 3,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} sx={{ display: 'grid', justifyItems: 'center', gap: 1 }}>
              <Skeleton variant="circular" {...wave} width={48} height={48} />
              <Skeleton {...wave} width="50%" height={14} />
              <Skeleton {...wave} width="70%" height={20} />
            </Box>
          ))}
        </Box>
        <Box sx={{ mt: 5, maxWidth: 720 }}>
          <Skeleton {...wave} width="30%" height={34} />
          {['100%', '96%', '92%', '70%'].map((w, i) => (
            <Skeleton key={i} {...wave} width={w} height={20} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;
