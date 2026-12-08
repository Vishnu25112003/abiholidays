import { Box, Button, Chip, Container, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { CardGridSkeleton } from '@/components/common/Loaders';
import PageHero from '@/components/common/PageHero';
import { brand } from '@/theme/theme';

type Props = {
  title: string;
  intro?: string;
  eyebrow?: string;
  image?: string | null;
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
  eyebrow,
  image,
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
      <PageHero
        title={title}
        intro={intro}
        eyebrow={eyebrow}
        image={image}
        crumbs={[{ label: 'Home', to: '/' }, { label: title }]}
        size="md"
        overlap
      />

      <Container maxWidth="lg" sx={{ mt: { xs: -6, md: -7 }, pb: { xs: 8, md: 11 } }}>
        <Box
          sx={{
            bgcolor: '#fff',
            borderRadius: '8px',
            position: 'relative',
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
              borderRadius: '8px',
              p: { xs: 4, md: 6 },
              textAlign: 'center',
            }}
          >
            <Typography variant="h5" component="h2" sx={{ color: brand.navyDark }}>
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
