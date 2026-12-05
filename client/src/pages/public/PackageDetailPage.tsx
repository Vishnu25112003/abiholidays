import CheckIcon from '@mui/icons-material/Check';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Breadcrumbs,
  Button,
  Container,
  Link,
  Typography,
} from '@mui/material';
import { DetailSkeleton } from '@/components/common/Loaders';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useState, type ReactNode } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { getPackage } from '@/api/public';
import EnquiryForm from '@/components/common/EnquiryForm';
import { useCurrency } from '@/context/CurrencyContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useSite } from '@/hooks/usePublicData';
import NotFoundPage from '@/pages/public/NotFoundPage';
import { brand } from '@/theme/theme';
import type { PackageDetail } from '@/types';
import { countriesLine, durationLabel, whatsappLink } from '@/utils/format';

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Box component="section" aria-labelledby={id} sx={{ mt: { xs: 6, md: 7 } }}>
      <Typography id={id} variant="h2" sx={{ fontSize: { xs: 24, md: 28 }, color: brand.navy, mb: 2.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function Gallery({ pkg }: { pkg: PackageDetail }) {
  const images = [
    ...(pkg.bannerImage ? [{ url: pkg.bannerImage, alt: pkg.title }] : []),
    ...pkg.images.filter((i) => i.url !== pkg.bannerImage),
  ];
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  const current = images[Math.min(active, images.length - 1)];
  return (
    <Box>
      <Box sx={{ aspectRatio: { xs: '4 / 3', md: '16 / 9' }, bgcolor: brand.navy, overflow: 'hidden' }}>
        <Box
          component="img"
          src={current.url}
          alt={current.alt || pkg.title}
          sx={{ width: 1, height: 1, objectFit: 'cover' }}
        />
      </Box>
      {images.length > 1 && (
        <Box
          sx={{ display: 'flex', gap: 1, mt: 1, overflowX: 'auto', pb: 0.5 }}
          role="group"
          aria-label="Photos"
        >
          {images.map((img, i) => (
            <Box
              key={img.url + i}
              component="button"
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
              sx={{
                p: 0,
                border: 0,
                cursor: 'pointer',
                flexShrink: 0,
                width: { xs: 88, md: 116 },
                aspectRatio: '4 / 3',
                overflow: 'hidden',
                outline: i === active ? `3px solid ${brand.teal}` : 'none',
                outlineOffset: -3,
                opacity: i === active ? 1 : 0.72,
                transition: 'opacity 150ms ease-out',
                '&:hover': { opacity: 1 },
                bgcolor: brand.navy,
              }}
            >
              <Box
                component="img"
                src={img.url}
                alt=""
                loading="lazy"
                sx={{ width: 1, height: 1, objectFit: 'cover' }}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

const divider = 'rgba(30,58,95,0.1)';

function Fact({
  icon,
  label,
  value,
  index,
  count,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  index: number;
  count: number;
}) {
  // Dividers: 2 x 2 on phones, one row on wider screens.
  const xsCols = Math.min(count, 2);
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        px: { xs: 1.5, md: 2 },
        py: { xs: 2.5, md: 3 },
        borderLeft: {
          xs: index % xsCols ? `1px solid ${divider}` : 'none',
          md: index ? `1px solid ${divider}` : 'none',
        },
        borderTop: { xs: index >= xsCols ? `1px solid ${divider}` : 'none', md: 'none' },
        transition: 'background-color 200ms ease-out',
        '&:hover': { bgcolor: 'rgba(31,122,140,0.04)' },
        '&:hover .fact-icon': { bgcolor: brand.teal, color: '#fff' },
      }}
    >
      <Box
        className="fact-icon"
        aria-hidden
        sx={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'rgba(31,122,140,0.1)',
          color: brand.teal,
          transition: 'background-color 200ms ease-out, color 200ms ease-out',
          '& svg': { fontSize: 24 },
        }}
      >
        {icon}
      </Box>
      <Typography
        sx={{
          mt: 1.5,
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: brand.muted,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.5,
          fontWeight: 800,
          fontSize: { xs: 15, md: 16 },
          lineHeight: 1.35,
          color: brand.navy,
          textWrap: 'balance',
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

function List({ items, kind }: { items: string[]; kind: 'yes' | 'no' | 'star' }) {
  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.25 }}>
      {items.map((t) => (
        <Box
          component="li"
          key={t}
          sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', fontSize: 15.5 }}
        >
          {kind === 'no' ? (
            <CloseIcon sx={{ fontSize: 20, color: '#B0483A', mt: '2px' }} />
          ) : (
            <CheckIcon sx={{ fontSize: 20, color: kind === 'star' ? brand.gold : brand.teal, mt: '2px' }} />
          )}
          {t}
        </Box>
      ))}
    </Box>
  );
}

export default function PackageDetailPage() {
  const { slug = '' } = useParams();
  const site = useSite();
  const { formatPrice } = useCurrency();
  const query = useQuery({
    queryKey: ['public', 'package', slug],
    queryFn: () => getPackage(slug),
    retry: false,
  });
  const pkg = query.data;
  const siteName = site.data?.settings.general.siteName ?? 'ABI Holidays';
  const whatsapp = site.data?.settings.contact.whatsapp ?? '';

  useDocumentMeta(
    pkg ? pkg.metaTitle || `${pkg.title} | ${siteName}` : undefined,
    pkg ? pkg.metaDescription || pkg.shortDescription : undefined,
    pkg?.bannerImage,
  );

  if (query.isPending) {
    return <DetailSkeleton />;
  }
  if (query.isError) {
    if (query.error instanceof AxiosError && query.error.response?.status === 404) return <NotFoundPage />;
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
        <Typography variant="h5" component="h1" sx={{ color: brand.navy }}>
          This package could not load
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 1 }}>Check your connection and try again.</Typography>
        <Button onClick={() => query.refetch()} variant="contained" color="secondary" sx={{ mt: 3 }}>
          Try again
        </Button>
      </Container>
    );
  }
  if (!pkg) return null;

  const prices = [
    { label: 'Twin / double sharing', value: pkg.priceDouble },
    { label: 'Triple sharing', value: pkg.priceTriple },
    { label: 'Single room', value: pkg.priceSingle },
  ].filter((p) => p.value != null);

  const facts = [
    { label: 'Group size', value: pkg.groupSize, icon: <GroupsOutlinedIcon /> },
    { label: 'Hotels', value: pkg.hotelCategory, icon: <HotelOutlinedIcon /> },
    { label: 'Meals', value: pkg.mealsInfo, icon: <RestaurantOutlinedIcon /> },
    { label: 'Departures', value: pkg.departureInfo, icon: <EventAvailableOutlinedIcon /> },
  ].filter((f): f is typeof f & { value: string } => !!f.value);

  const overview = pkg.overview
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <Box sx={{ bgcolor: brand.navy, color: '#fff', pt: { xs: 3, md: 4 }, pb: { xs: 4, md: 5 } }}>
        <Container maxWidth="lg">
          <Breadcrumbs
            aria-label="Breadcrumb"
            sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, '& a': { color: 'rgba(255,255,255,0.8)' } }}
          >
            <Link component={RouterLink} to="/" underline="hover">
              Home
            </Link>
            <Link component={RouterLink} to="/packages" underline="hover">
              Packages
            </Link>
            <Typography component="span" sx={{ fontSize: 14, color: '#fff' }} aria-current="page">
              {pkg.title}
            </Typography>
          </Breadcrumbs>
          <Typography variant="h1" sx={{ fontSize: { xs: 32, md: 52 }, mt: 2, textWrap: 'balance' }}>
            {pkg.title}
          </Typography>
          <Typography sx={{ mt: 1.5, color: brand.goldLight, fontWeight: 700 }}>
            {durationLabel(pkg.durationDays, pkg.durationNights)}
            {pkg.countries.length > 0 && ` · ${countriesLine(pkg)}`}
            {pkg.isGroupDeparture && ' · Group departure'}
          </Typography>
        </Container>
      </Box>

      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 4, md: 6 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 380px' },
          gap: { xs: 5, md: 6 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Gallery pkg={pkg} />

          {facts.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: `repeat(${Math.min(facts.length, 2)}, minmax(0, 1fr))`,
                  md: `repeat(${facts.length}, minmax(0, 1fr))`,
                },
                mt: 4,
                bgcolor: '#fff',
                border: `1px solid ${divider}`,
                boxShadow: '0 14px 30px -22px rgba(19,40,64,0.45)',
              }}
            >
              {facts.map((f, i) => (
                <Fact key={f.label} {...f} index={i} count={facts.length} />
              ))}
            </Box>
          )}

          <Block id="overview" title="Overview">
            {overview.map((p, i) => (
              <Typography key={i} sx={{ fontSize: 16.5, color: brand.ink, mt: i ? 2 : 0, maxWidth: '68ch' }}>
                {p}
              </Typography>
            ))}
            {pkg.countries.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 3 }}>
                {pkg.countries.map((c) => (
                  <Box
                    key={c.countryName}
                    sx={{
                      bgcolor: '#fff',
                      border: '1px solid rgba(30,58,95,0.15)',
                      px: 1.5,
                      py: 0.75,
                      fontSize: 14,
                      fontWeight: 600,
                      color: brand.navy,
                    }}
                  >
                    {c.countryName}{' '}
                    <Box component="span" sx={{ color: brand.teal }}>
                      {c.nights} {c.nights === 1 ? 'night' : 'nights'}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Block>

          {pkg.highlights.length > 0 && (
            <Block id="highlights" title="Highlights">
              <List items={pkg.highlights} kind="star" />
            </Block>
          )}

          {pkg.days.length > 0 && (
            <Block id="itinerary" title="Day-by-day itinerary">
              {pkg.days.map((d, i) => (
                <Accordion
                  key={d.dayNumber}
                  defaultExpanded={i === 0}
                  disableGutters
                  elevation={0}
                  sx={{
                    border: '1px solid rgba(30,58,95,0.12)',
                    '&:not(:first-of-type)': { borderTop: 0 },
                    '&::before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ px: 2.5, '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 2 } }}
                  >
                    <Box
                      sx={{
                        flexShrink: 0,
                        bgcolor: brand.navy,
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: 12,
                        px: 1.25,
                        py: 0.5,
                        borderRadius: 1,
                        minWidth: 56,
                        textAlign: 'center',
                      }}
                    >
                      Day {d.dayNumber}
                    </Box>
                    <Typography sx={{ fontWeight: 700, color: brand.navy }}>{d.title}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                    <Typography sx={{ color: 'text.secondary', whiteSpace: 'pre-line', maxWidth: '68ch' }}>
                      {d.description}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Block>
          )}

          {(pkg.inclusions.length > 0 || pkg.exclusions.length > 0) && (
            <Block id="inclusions" title="What's included">
              <Box
                sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, gap: 4 }}
              >
                {pkg.inclusions.length > 0 && (
                  <Box>
                    <Typography component="h3" sx={{ fontWeight: 700, color: brand.teal, mb: 1.5 }}>
                      Included
                    </Typography>
                    <List items={pkg.inclusions} kind="yes" />
                  </Box>
                )}
                {pkg.exclusions.length > 0 && (
                  <Box>
                    <Typography component="h3" sx={{ fontWeight: 700, color: '#B0483A', mb: 1.5 }}>
                      Not included
                    </Typography>
                    <List items={pkg.exclusions} kind="no" />
                  </Box>
                )}
              </Box>
            </Block>
          )}

          {pkg.hotels.length > 0 && (
            <Block id="hotels" title="Hotels">
              <Box sx={{ overflowX: 'auto', bgcolor: '#fff', border: '1px solid rgba(30,58,95,0.12)' }}>
                <Box
                  component="table"
                  sx={{
                    width: 1,
                    borderCollapse: 'collapse',
                    fontSize: 15,
                    '& th, & td': {
                      textAlign: 'left',
                      px: 2,
                      py: 1.5,
                      borderBottom: '1px solid rgba(30,58,95,0.1)',
                    },
                    '& th': {
                      fontSize: 13,
                      color: 'text.secondary',
                      fontWeight: 700,
                      bgcolor: brand.offWhite,
                    },
                    '& tr:last-of-type td': { borderBottom: 0 },
                    '& td:last-of-type, & th:last-of-type': {
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                    },
                  }}
                >
                  <thead>
                    <tr>
                      <th scope="col">City</th>
                      <th scope="col">Hotel or similar</th>
                      <th scope="col">Category</th>
                      <th scope="col">Nights</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pkg.hotels.map((h, i) => (
                      <tr key={i}>
                        <td>{h.city}</td>
                        <td style={{ fontWeight: 600 }}>{h.hotelName}</td>
                        <td>{h.category ?? '—'}</td>
                        <td>{h.nights}</td>
                      </tr>
                    ))}
                  </tbody>
                </Box>
              </Box>
            </Block>
          )}
        </Box>

        <Box
          component="aside"
          aria-label="Price and enquiry"
          sx={{ position: { md: 'sticky' }, top: { md: 96 }, display: 'grid', gap: 2.5 }}
        >
          <Box sx={{ bgcolor: brand.navy, color: '#fff', p: 3 }}>
            <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              Starting from, per person
            </Typography>
            <Typography
              sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}
            >
              {formatPrice(pkg.startingPrice)}
            </Typography>
            {prices.length > 0 && (
              <Box component="dl" sx={{ m: 0, mt: 2.5, display: 'grid', gap: 1 }}>
                {prices.map((p) => (
                  <Box
                    key={p.label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 2,
                      borderTop: '1px solid rgba(255,255,255,0.15)',
                      pt: 1,
                    }}
                  >
                    <Typography component="dt" sx={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>
                      {p.label}
                    </Typography>
                    <Typography
                      component="dd"
                      sx={{ m: 0, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {formatPrice(p.value)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
            <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', mt: 2 }}>
              Prices are per person and can change with dates and availability.
            </Typography>
            {whatsapp && (
              <Button
                fullWidth
                href={whatsappLink(whatsapp, `Hi, I am interested in the ${pkg.title} package.`)}
                target="_blank"
                rel="noopener"
                startIcon={<WhatsAppIcon />}
                sx={{
                  mt: 2.5,
                  bgcolor: '#25D366',
                  color: brand.navyDark,
                  fontWeight: 800,
                  '&:hover': { bgcolor: '#1EBE5A' },
                }}
              >
                Ask on WhatsApp
              </Button>
            )}
          </Box>
          <Box id="enquire" sx={{ bgcolor: '#fff', border: '1px solid rgba(30,58,95,0.12)', p: 3 }}>
            <Typography component="h2" sx={{ fontWeight: 800, fontSize: 20, color: brand.navy, mb: 2 }}>
              Enquire about this trip
            </Typography>
            <Box>
              <EnquiryForm
                dense
                columns={1}
                preset={{
                  serviceType: 'PACKAGE',
                  itemTitle: pkg.title,
                  packageId: pkg.id,
                  destination: countriesLine(pkg),
                }}
              />
            </Box>
          </Box>
        </Box>
      </Container>
    </>
  );
}
