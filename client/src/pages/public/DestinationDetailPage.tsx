import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Typography } from '@mui/material';
import { AxiosError } from 'axios';
import { Link as RouterLink, useParams } from 'react-router-dom';
import CardCarousel from '@/components/common/CardCarousel';
import { DetailSkeleton } from '@/components/common/Loaders';
import PageHero from '@/components/common/PageHero';
import Section from '@/components/common/Section';
import { categoryLabel } from '@/components/destinations/DestinationCard';
import DestinationCard from '@/components/destinations/DestinationCard';
import PackageCard from '@/components/packages/PackageCard';
import { usePublicUi } from '@/context/PublicUiContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useDestination, useDestinations, useSite } from '@/hooks/usePublicData';
import NotFoundPage from '@/pages/public/NotFoundPage';
import { brand, fonts } from '@/theme/theme';
import { whatsappLink } from '@/utils/format';

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export default function DestinationDetailPage() {
  const { slug = '' } = useParams();
  const site = useSite();
  const query = useDestination(slug);
  const lists = useDestinations();
  const { openEnquiry } = usePublicUi();
  const d = query.data;
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';
  const whatsapp = site.data?.settings.contact.whatsapp ?? '';

  useDocumentMeta(
    d ? `${d.name} holiday packages | ${siteName}` : undefined,
    d ? d.tagline || d.description.slice(0, 160) : undefined,
    d?.image,
  );

  if (query.isPending) return <DetailSkeleton />;
  if (query.isError) {
    if (query.error instanceof AxiosError && query.error.response?.status === 404) return <NotFoundPage />;
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
        <Typography variant="h5" component="h1" sx={{ color: brand.navyDark }}>
          This destination could not load
        </Typography>
        <Button onClick={() => query.refetch()} variant="contained" sx={{ mt: 3 }}>
          Try again
        </Button>
      </Container>
    );
  }
  if (!d) return <NotFoundPage />;

  const group = d.category === 'INDIA' ? lists.india : lists.international;
  const others = group.filter((o) => o.id !== d.id);
  const categoryParam = d.category === 'INDIA' ? 'india' : 'international';
  const enquire = () => openEnquiry({ serviceType: 'PACKAGE', destination: d.name });
  const count = d.packages.length;

  return (
    <>
      <PageHero
        image={d.image}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Destinations', to: '/destinations' },
          { label: categoryLabel[d.category], to: `/destinations?category=${categoryParam}` },
          { label: d.name },
        ]}
        eyebrow={d.region || categoryLabel[d.category]}
        title={d.name}
        intro={d.tagline}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 4 }}>
          {count > 0 && (
            <Button href="#packages" variant="contained" color="warning" size="large" sx={{ '&:hover': { bgcolor: brand.goldLight } }}>
              See {count} {count === 1 ? 'package' : 'packages'}
            </Button>
          )}
          <Button
            onClick={enquire}
            variant="outlined"
            size="large"
            sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            Plan a custom trip
          </Button>
        </Box>
      </PageHero>

      {d.description && (
        <Box component="section" aria-label={`About ${d.name}`} sx={{ bgcolor: '#fff', py: { xs: 7, md: 10 } }}>
          <Container maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' }, gap: { xs: 2, md: 8 } }}>
            <Typography
              component="h2"
              sx={{ fontFamily: fonts.display, fontWeight: 700, textTransform: 'uppercase', fontSize: { xs: 26, md: 34 }, color: brand.navyDark, lineHeight: 1.05 }}
            >
              Why {d.name}
            </Typography>
            <Box>
              {paragraphs(d.description).map((p, i) => (
                <Typography key={i} sx={{ fontSize: { xs: 17, md: 19 }, lineHeight: 1.65, color: brand.ink, mt: i ? 2 : 0, maxWidth: '62ch' }}>
                  {p}
                </Typography>
              ))}
            </Box>
          </Container>
        </Box>
      )}

      <Section
        id="packages"
        tone="light"
        eyebrow={`${d.name} holidays`}
        title={count ? `${count} ${count === 1 ? 'package' : 'packages'} to choose from` : 'Plan your own trip'}
        intro={
          count
            ? 'Every package can be changed to fit your dates, group size and budget.'
            : `We don’t have a ready-made ${d.name} package online yet, but we plan trips here all the time. Tell us your dates and we’ll send an itinerary.`
        }
      >
        {count ? (
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 2.5, md: 3 },
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
            }}
          >
            {d.packages.map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button onClick={enquire} variant="contained" color="primary" size="large">
              Send an enquiry
            </Button>
            {whatsapp && (
              <Button
                href={whatsappLink(whatsapp, `Hi, I would like to plan a trip to ${d.name}.`)}
                target="_blank"
                rel="noopener"
                variant="outlined"
                size="large"
                startIcon={<WhatsAppIcon />}
              >
                WhatsApp us
              </Button>
            )}
          </Box>
        )}
      </Section>

      {others.length > 0 && (
        <Section
          id="more-destinations"
          tone="cream"
          eyebrow={d.category === 'INDIA' ? 'More of India' : 'More journeys abroad'}
          title={d.category === 'INDIA' ? 'Other Indian destinations' : 'Other international destinations'}
          action={
            <Button
              component={RouterLink}
              to={`/destinations?category=${categoryParam}`}
              variant="outlined"
              sx={{ color: brand.navyDark, borderColor: 'rgba(19,40,64,0.45)', '&:hover': { bgcolor: brand.navyDark, color: '#fff' } }}
            >
              View all
            </Button>
          }
        >
          <CardCarousel label={`Other ${categoryLabel[d.category]} destinations`}>
            {others.map((o) => (
              <DestinationCard key={o.id} destination={o} />
            ))}
          </CardCarousel>
        </Section>
      )}
    </>
  );
}
