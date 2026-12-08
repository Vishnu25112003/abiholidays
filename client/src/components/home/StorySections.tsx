import CheckIcon from '@mui/icons-material/Check';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Section from '@/components/common/Section';
import SectionHeading, { Eyebrow } from '@/components/common/SectionHeading';
import { brand, fonts, labelSx } from '@/theme/theme';
import type { SiteSettings, WhyChooseUsItem } from '@/types';
import { whatsappLink } from '@/utils/format';

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export function AboutSection({ about }: { about: SiteSettings['about'] }) {
  return (
    <Section id="about" tone="white">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: about.image ? '1.05fr 1fr' : '1fr' },
          gap: { xs: 5, md: 9 },
          alignItems: 'center',
        }}
      >
        {about.image && (
          <Box sx={{ position: 'relative', pb: { xs: 3, md: 5 }, pr: { xs: 3, md: 5 } }}>
            <Box
              aria-hidden
              sx={{ position: 'absolute', right: 0, bottom: 0, width: '62%', height: '62%', bgcolor: brand.cream, borderRadius: '6px' }}
            />
            <Box
              component="img"
              src={about.image}
              alt=""
              loading="lazy"
              sx={{ position: 'relative', width: 1, aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: '6px' }}
            />
          </Box>
        )}
        <Box>
          <SectionHeading id="about-title" eyebrow="Who we are" title={about.title} size="md" sx={{ mb: 0 }} />
          {paragraphs(about.text).map((p, i) => (
            <Typography key={i} sx={{ mt: 2.5, color: brand.ink, fontSize: 16.5, maxWidth: '62ch' }}>
              {p}
            </Typography>
          ))}
          {about.points.length > 0 && (
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 3.5, display: 'grid', gap: 1.5 }}>
              {about.points.map((pt) => (
                <Box
                  component="li"
                  key={pt}
                  sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', fontFamily: fonts.display, fontWeight: 500, color: brand.navyDark }}
                >
                  <CheckIcon sx={{ fontSize: 20, color: brand.goldDark, mt: '2px', flexShrink: 0 }} />
                  {pt}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Section>
  );
}

export function FounderSection({ founder }: { founder: SiteSettings['founder'] }) {
  const initials = founder.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <Section id="founder" tone="cream">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '340px 1fr' },
          gap: { xs: 4, md: 9 },
          alignItems: 'center',
        }}
      >
        <Box sx={{ maxWidth: { xs: 280, md: 'none' } }}>
          {founder.photo ? (
            <Box
              component="img"
              src={founder.photo}
              alt={founder.name}
              loading="lazy"
              sx={{ width: 1, aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: '6px' }}
            />
          ) : (
            <Box
              role="img"
              aria-label={founder.name}
              sx={{
                width: 1,
                aspectRatio: '4 / 5',
                borderRadius: '6px',
                bgcolor: brand.navyDark,
                color: brand.goldLight,
                display: 'grid',
                placeItems: 'center',
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 96,
              }}
            >
              {initials}
            </Box>
          )}
        </Box>
        <Box>
          <SectionHeading id="founder-title" eyebrow="From our founder" title={founder.title} size="md" sx={{ mb: 0 }} />
          <Box component="figure" sx={{ m: 0, mt: 3.5 }}>
            <Box component="blockquote" sx={{ m: 0, pl: 3, borderLeft: `3px solid ${brand.gold}` }}>
              {paragraphs(founder.message).map((p, i) => (
                <Typography
                  key={i}
                  sx={{ fontSize: { xs: 18, md: 21 }, lineHeight: 1.6, color: brand.ink, fontWeight: 500, maxWidth: '56ch', mt: i ? 2 : 0 }}
                >
                  {p}
                </Typography>
              ))}
            </Box>
            <Box component="figcaption" sx={{ mt: 3, pl: 3 }}>
              <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, color: brand.navyDark, fontSize: 18 }}>
                {founder.name}
              </Typography>
              <Typography sx={{ ...labelSx, fontSize: 11, color: brand.goldDark, mt: 0.5 }}>{founder.designation}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Section>
  );
}

/** "Everything handled, start to finish": the why-choose-us items as numbered panels on navy. */
export function WhyChooseUsSection({
  items,
  heading,
}: {
  items: WhyChooseUsItem[];
  heading: { title: string; intro: string };
}) {
  if (!items.length) return null;
  const cols = items.length % 4 === 0 || items.length > 9 ? 4 : 3;
  return (
    <Section id="why-us" tone="navy" eyebrow="End to end solutions" title={heading.title} intro={heading.intro} align="center">
      <Box
        component="ol"
        sx={{
          listStyle: 'none',
          p: 0,
          m: 0,
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr', md: `repeat(${cols}, 1fr)` },
          gap: { xs: 2, md: 2.5 },
        }}
      >
        {items.map((item, i) => (
          <Box
            component="li"
            key={item.id}
            sx={{
              p: { xs: 3, md: 3.5 },
              borderRadius: '6px',
              bgcolor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              transition: 'background-color 250ms, border-color 250ms',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.07)', borderColor: 'rgba(201,165,92,0.45)' },
            }}
          >
            <Box sx={{ ...labelSx, color: brand.goldLight }}>{String(i + 1).padStart(2, '0')}</Box>
            <Box sx={{ width: 28, height: 2, bgcolor: brand.gold, my: 2 }} />
            <Typography
              component="h3"
              sx={{ fontFamily: fonts.display, fontWeight: 600, textTransform: 'uppercase', fontSize: 17, lineHeight: 1.25 }}
            >
              {item.title}
            </Typography>
            <Typography sx={{ mt: 1.25, fontSize: 14.5, color: 'rgba(255,255,255,0.74)' }}>{item.description}</Typography>
          </Box>
        ))}
      </Box>
    </Section>
  );
}

export function MissionVisionSection({ data }: { data: SiteSettings['missionVision'] }) {
  const blocks = [
    { title: 'Our mission', text: data.mission },
    { title: 'Our vision', text: data.vision },
  ].filter((b) => b.text);
  if (!blocks.length) return null;
  return (
    <Box component="section" id="mission" aria-label="Mission and vision" sx={{ bgcolor: '#fff' }}>
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 8, md: 12 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${blocks.length}, 1fr)` },
          gap: { xs: 5, md: 9 },
        }}
      >
        {blocks.map((b) => (
          <Box key={b.title}>
            <Eyebrow>{b.title}</Eyebrow>
            <Typography
              component="p"
              sx={{
                mt: 2.5,
                fontFamily: fonts.display,
                fontSize: { xs: 22, md: 28 },
                lineHeight: 1.35,
                fontWeight: 500,
                color: brand.navyDark,
                textWrap: 'pretty',
              }}
            >
              {b.text}
            </Typography>
          </Box>
        ))}
      </Container>
    </Box>
  );
}

/** Full-width photo band with the call to action. */
export function CtaSection({
  cta,
  whatsapp,
  image,
}: {
  cta: SiteSettings['cta'];
  whatsapp: string;
  image: string | null;
}) {
  return (
    <Box
      component="section"
      aria-labelledby="cta-title"
      sx={{ position: 'relative', overflow: 'hidden', bgcolor: brand.navyDark, color: '#fff', isolation: 'isolate' }}
    >
      {image && (
        <Box
          component="img"
          src={image}
          alt=""
          loading="lazy"
          sx={{ position: 'absolute', inset: 0, width: 1, height: 1, objectFit: 'cover', zIndex: -2 }}
        />
      )}
      <Box
        aria-hidden
        sx={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(180deg, rgba(14,31,51,0.55), rgba(14,31,51,0.82))' }}
      />
      <Container maxWidth="md" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
        <SectionHeading
          id="cta-title"
          eyebrow="The joy of travelling"
          title={cta.title}
          intro={cta.text}
          align="center"
          dark
          sx={{ mb: 0 }}
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 5 }}>
          {whatsapp && (
            <Button
              href={whatsappLink(whatsapp, 'Hi, please send me a quote for my trip.')}
              target="_blank"
              rel="noopener"
              size="large"
              variant="contained"
              color="warning"
              startIcon={<WhatsAppIcon />}
              sx={{ '&:hover': { bgcolor: brand.goldLight } }}
            >
              {cta.buttonText}
            </Button>
          )}
          <Button
            component={RouterLink}
            to="/destinations"
            size="large"
            variant="outlined"
            sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            Browse destinations
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
