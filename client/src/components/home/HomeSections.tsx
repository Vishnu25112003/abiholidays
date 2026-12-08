import { Box, Button, Container, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import CardCarousel from '@/components/common/CardCarousel';
import Section from '@/components/common/Section';
import SectionHeading from '@/components/common/SectionHeading';
import DestinationCard from '@/components/destinations/DestinationCard';
import PackageCard from '@/components/packages/PackageCard';
import { brand, fonts, labelSx } from '@/theme/theme';
import type { Destination, PackageCard as PackageCardType, SiteSettings, Stat } from '@/types';

const outlineButton = {
  color: brand.navyDark,
  borderColor: 'rgba(19,40,64,0.45)',
  '&:hover': { bgcolor: brand.navyDark, color: '#fff', borderColor: brand.navyDark },
} as const;

/** Under the hero: who we are in one line, and the company figures. */
export function WelcomeSection({ settings, stats }: { settings: SiteSettings; stats: Stat[] }) {
  const { hero, general } = settings;
  return (
    <Box component="section" aria-labelledby="welcome-title" sx={{ bgcolor: '#fff', py: { xs: 8, md: 12 } }}>
      <Container maxWidth="md" sx={{ textAlign: 'center' }}>
        <SectionHeading
          id="welcome-title"
          eyebrow={`Welcome to ${general.siteName}`}
          title={`${hero.titleSolid} ${hero.titleOutline}`}
          intro={hero.subtitle}
          align="center"
          sx={{ mb: 0 }}
        />
        {stats.length > 0 && (
          <Box
            component="dl"
            sx={{
              m: 0,
              mt: { xs: 6, md: 8 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', md: `repeat(${Math.min(stats.length, 4)}, 1fr)` },
              rowGap: 4,
              textAlign: 'left',
              '& > div': { px: { xs: 2, md: 3.5 }, borderLeft: `1px solid ${brand.cream}` },
            }}
          >
            {stats.slice(0, 4).map((s) => (
              <Box key={s.id} sx={{ display: 'flex', flexDirection: 'column-reverse' }}>
                <Box component="dt" sx={{ ...labelSx, fontSize: 11, color: brand.muted, mt: 1 }}>
                  {s.label}
                </Box>
                <Box
                  component="dd"
                  sx={{ m: 0, fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: 34, md: 44 }, lineHeight: 1, color: brand.navyDark }}
                >
                  {s.value}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}

export function GroupDeparturesSection({ packages }: { packages: PackageCardType[] }) {
  const list = packages.filter((p) => p.isGroupDeparture);
  if (!list.length) return null;
  return (
    <Section
      id="group-departures"
      tone="cream"
      eyebrow="Unparalleled convenience"
      title="Group travel experiences"
      intro="Fixed dates, an experienced tour leader and one price per seat covering hotels, sightseeing and transfers."
      action={
        <Button component={RouterLink} to="/packages" variant="outlined" sx={outlineButton}>
          All packages
        </Button>
      }
    >
      <CardCarousel label="Group departures">
        {list.map((p) => (
          <PackageCard key={p.id} pkg={p} />
        ))}
      </CardCarousel>
      <Typography sx={{ mt: 3, fontSize: 13, color: brand.muted }}>
        Starting prices per person on twin sharing. Your final quote confirms availability and inclusions.
      </Typography>
    </Section>
  );
}

type Tab = 'INDIA' | 'INTERNATIONAL';

/** "Top destinations": India / International switch, the destination of the month, then the rest. */
export function TopDestinationsSection({ destinations }: { destinations: Destination[] }) {
  const hasIndia = destinations.some((d) => d.category === 'INDIA');
  const [tab, setTab] = useState<Tab>(hasIndia ? 'INDIA' : 'INTERNATIONAL');
  if (!destinations.length) return null;

  const list = destinations.filter((d) => d.category === tab);
  const featured = list.find((d) => d.isFeatured && d.image) ?? list.find((d) => d.image) ?? list[0];
  const rest = list.filter((d) => d !== featured);
  const counts = {
    INDIA: destinations.filter((d) => d.category === 'INDIA').length,
    INTERNATIONAL: destinations.filter((d) => d.category === 'INTERNATIONAL').length,
  };

  return (
    <Section id="destinations" tone="light">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '5fr 7fr' },
          gap: { xs: 4, md: 7 },
          alignItems: 'center',
          mb: { xs: 4, md: 5 },
        }}
      >
        <Box>
          <SectionHeading
            id="destinations-title"
            eyebrow="Experience the world"
            title="Top destinations"
            intro="From the backwaters of Kerala and the lakes of Kashmir to Dubai, Bali and the Swiss Alps. Pick a place to see its packages."
            sx={{ mb: 3.5 }}
          />
          <ToggleButtonGroup
            exclusive
            value={tab}
            onChange={(_, v: Tab | null) => v && setTab(v)}
            aria-label="Show destinations in"
            sx={{
              bgcolor: '#fff',
              p: 0.5,
              borderRadius: 999,
              boxShadow: 'inset 0 0 0 1px rgba(19,40,64,0.12)',
              '& .MuiToggleButton-root': {
                ...labelSx,
                fontSize: 12,
                border: 0,
                borderRadius: '999px !important',
                px: 2.5,
                py: 1,
                color: brand.navyDark,
                '&.Mui-selected': { bgcolor: brand.navyDark, color: '#fff', '&:hover': { bgcolor: brand.navy } },
              },
            }}
          >
            <ToggleButton value="INDIA">India · {counts.INDIA}</ToggleButton>
            <ToggleButton value="INTERNATIONAL">International · {counts.INTERNATIONAL}</ToggleButton>
          </ToggleButtonGroup>
          <Box sx={{ mt: 3 }}>
            <Button
              component={RouterLink}
              to={`/destinations?category=${tab === 'INDIA' ? 'india' : 'international'}`}
              variant="outlined"
              sx={outlineButton}
            >
              All destinations
            </Button>
          </Box>
        </Box>
        {featured && (
          <Box>
            <Box sx={{ ...labelSx, fontSize: 11, color: brand.goldDark, mb: 1.5, textAlign: { md: 'right' } }}>
              {featured.isFeatured ? 'Destination of the month' : 'Featured'}
            </Box>
            <DestinationCard key={featured.id} destination={featured} featured />
          </Box>
        )}
      </Box>
      {rest.length > 0 && (
        <CardCarousel key={tab} label={tab === 'INDIA' ? 'Indian destinations' : 'International destinations'}>
          {rest.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </CardCarousel>
      )}
    </Section>
  );
}
