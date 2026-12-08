import { Box, Container, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import SectionHeading from '@/components/common/SectionHeading';
import DestinationCard from '@/components/destinations/DestinationCard';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useDestinations, usePackages, useSite } from '@/hooks/usePublicData';
import { brand, fonts, labelSx } from '@/theme/theme';
import type { Destination } from '@/types';

const groups = [
  {
    key: 'india',
    category: 'INDIA',
    eyebrow: 'Incredible India',
    title: 'Indian destinations',
    intro: 'Backwaters, beaches, hill stations, forts and pilgrim cities, planned with trains, flights or our own vehicles.',
  },
  {
    key: 'international',
    category: 'INTERNATIONAL',
    eyebrow: 'Beyond borders',
    title: 'International destinations',
    intro: 'Short-haul favourites and long-haul dream trips, with visas, flights and hotels handled for you.',
  },
] as const;

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Box sx={{ px: { xs: 2, md: 3.5 }, py: { xs: 2, md: 2.5 } }}>
      <Box component="dt" sx={{ ...labelSx, fontSize: 10.5, color: brand.muted }}>{label}</Box>
      <Typography component="dd" sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: 26, md: 32 }, color: brand.navyDark, lineHeight: 1.2, mt: 0.5 }}>
        {value}
      </Typography>
    </Box>
  );
}

export default function DestinationsPage() {
  const site = useSite();
  const packages = usePackages();
  const lists = useDestinations();
  const { openEnquiry } = usePublicUi();
  const [params] = useSearchParams();
  const focus = params.get('category');
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';

  useDocumentMeta(
    `Destinations in India & abroad | ${siteName}`,
    'Holiday destinations in India and around the world: Kerala, Kashmir, Goa, Dubai, Bali, Singapore, Europe and more.',
  );

  // /destinations?category=international scrolls to that group.
  useEffect(() => {
    if (focus !== 'india' && focus !== 'international') return;
    const t = window.setTimeout(() => {
      document.getElementById(focus)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [focus]);

  const hero = lists.all.find((d) => d.isFeatured && d.image)?.image ?? lists.all.find((d) => d.image)?.image;

  return (
    <>
      <PageHero
        image={hero}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Destinations' }]}
        eyebrow="Experience the world"
        title="Destinations we know well"
        intro="Choose India or abroad, then a place to see every package we run there. Anything you don’t see, we can plan."
        align="center"
        overlap
      />

      <Container maxWidth="lg" sx={{ position: 'relative', mt: { xs: -7, md: -8 } }}>
        <Box
          component="dl"
          sx={{
            m: 0,
            bgcolor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 24px 50px -30px rgba(14,31,51,0.55)',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
            '& > div + div': { borderLeft: { md: `1px solid ${brand.cream}` } },
            '& dd': { m: 0 },
          }}
        >
          <Stat label="Destinations" value={lists.all.length} />
          <Stat label="In India" value={lists.india.length} />
          <Stat label="International" value={lists.international.length} />
          <Stat label="Packages" value={packages.data?.length ?? 0} />
        </Box>
      </Container>

      {groups.map((g, i) => {
        const list: Destination[] = lists[g.key];
        return (
          <Box
            key={g.key}
            component="section"
            id={g.key}
            aria-labelledby={`${g.key}-title`}
            sx={{ bgcolor: i % 2 ? brand.cream : brand.creamLight, py: { xs: 8, md: 12 }, scrollMarginTop: '84px' }}
          >
            <Container maxWidth="lg">
              <SectionHeading
                id={`${g.key}-title`}
                eyebrow={`${g.eyebrow} · ${list.length} ${list.length === 1 ? 'destination' : 'destinations'}`}
                title={g.title}
                intro={g.intro}
              />
              {list.length ? (
                <Box
                  sx={{
                    display: 'grid',
                    gap: { xs: 2, md: 3 },
                    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
                  }}
                >
                  {list.map((d) => (
                    <DestinationCard key={d.id} destination={d} />
                  ))}
                </Box>
              ) : (
                <Box sx={{ bgcolor: '#fff', borderRadius: '8px', p: { xs: 4, md: 5 } }}>
                  <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 20, color: brand.navyDark }}>
                    New destinations are on the way
                  </Typography>
                  <Typography sx={{ mt: 1, color: brand.muted }}>
                    Tell us where you want to go and we’ll plan it.{' '}
                    <Box
                      component="button"
                      type="button"
                      onClick={() => openEnquiry({ serviceType: 'PACKAGE' })}
                      sx={{ font: 'inherit', color: brand.goldDark, fontWeight: 600, bgcolor: 'transparent', border: 0, p: 0, cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      Send an enquiry
                    </Box>
                  </Typography>
                </Box>
              )}
            </Container>
          </Box>
        );
      })}
    </>
  );
}
