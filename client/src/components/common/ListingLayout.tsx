import { Box, Button, Chip, Container, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { CardGridSkeleton } from '@/components/common/Loaders';
import { brand } from '@/theme/theme';

type Props = {
  title: string;
  intro?: string;
  /** Filter fields shown in the white bar under the header. */
  filters: ReactNode;
  filterColumns?: number;
  /** Image ratio of the placeholder cards while loading. */
  skeletonRatio?: string;
  loading: boolean;
  count: number;
  noun: [singular: string, plural: string];
  chips: { label: string; onDelete: () => void }[];
  /** Cards. */
  children: ReactNode;
  empty: { title: string; text: string; action: ReactNode; onReset: () => void; resetLabel: string };
};

/** Shared layout for the /packages, /tours and /vehicles list pages. */
export default function ListingLayout({
  title,
  intro,
  filters,
  filterColumns = 2,
  skeletonRatio,
  loading,
  count,
  noun,
  chips,
  children,
  empty,
}: Props) {
  return (
    <>
      <Box
        component="section"
        sx={{ bgcolor: brand.navy, color: '#fff', pt: { xs: 6, md: 8 }, pb: { xs: 10, md: 12 } }}
      >
        <Container maxWidth="lg">
          <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 56 }, textWrap: 'balance' }}>
            {title}
          </Typography>
          {intro && (
            <Typography sx={{ mt: 1.5, color: 'rgba(255,255,255,0.8)', fontSize: 17, maxWidth: '60ch' }}>
              {intro}
            </Typography>
          )}
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -6, md: -7 }, pb: { xs: 8, md: 11 } }}>
        <Box
          sx={{
            bgcolor: '#fff',
            p: { xs: 2, md: 2.5 },
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${filterColumns}, minmax(0, 1fr))` },
            boxShadow: '0 22px 44px -28px rgba(19,40,64,0.5)',
          }}
        >
          {filters}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            mt: 4,
            mb: 3,
            minHeight: 32,
          }}
          aria-live="polite"
        >
          {!loading && (
            <Typography sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {count} {count === 1 ? noun[0] : noun[1]}
            </Typography>
          )}
          {chips.map((c) => (
            <Chip key={c.label} label={c.label} onDelete={c.onDelete} />
          ))}
        </Box>

        {loading ? (
          <CardGridSkeleton ratio={skeletonRatio} label={`Loading ${noun[1]}`} />
        ) : count ? (
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 2.5, md: 3 },
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(3, minmax(0, 1fr))',
              },
            }}
          >
            {children}
          </Box>
        ) : (
          <Box
            sx={{
              bgcolor: '#fff',
              p: { xs: 4, md: 6 },
              textAlign: 'center',
              border: '1px solid rgba(30,58,95,0.1)',
            }}
          >
            <Typography variant="h5" component="h2" sx={{ color: brand.navy }}>
              {empty.title}
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1, maxWidth: '48ch', mx: 'auto' }}>
              {empty.text}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mt: 3 }}>
              {empty.action}
              <Button onClick={empty.onReset}>{empty.resetLabel}</Button>
            </Box>
          </Box>
        )}
      </Container>
    </>
  );
}
