import CheckIcon from '@mui/icons-material/Check';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Typography } from '@mui/material';
import Section from '@/components/common/Section';
import { brand } from '@/theme/theme';
import type { SiteSettings, WhyChooseUsItem } from '@/types';
import { whatsappLink } from '@/utils/format';
import { FeatureIcon } from '@/utils/icons';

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
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
          gap: { xs: 5, md: 8 },
          alignItems: 'center',
        }}
      >
        {about.image && (
          <Box sx={{ position: 'relative', pr: { md: 4 }, pb: { xs: 3, md: 4 } }}>
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: '70%',
                height: '70%',
                bgcolor: brand.teal,
              }}
            />
            <Box
              component="img"
              src={about.image}
              alt=""
              loading="lazy"
              sx={{ position: 'relative', width: 1, aspectRatio: '4 / 3', objectFit: 'cover' }}
            />
          </Box>
        )}
        <Box>
          <Typography
            id="about-title"
            variant="h2"
            sx={{ color: brand.navy, fontSize: { xs: 30, sm: 38, md: 46 }, textWrap: 'balance' }}
          >
            {about.title}
          </Typography>
          {paragraphs(about.text).map((p, i) => (
            <Typography key={i} sx={{ mt: 2.5, color: 'text.secondary', fontSize: 16.5, maxWidth: '62ch' }}>
              {p}
            </Typography>
          ))}
          {about.points.length > 0 && (
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 3.5, display: 'grid', gap: 1.5 }}>
              {about.points.map((pt) => (
                <Box
                  component="li"
                  key={pt}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    alignItems: 'flex-start',
                    fontWeight: 600,
                    color: brand.navy,
                  }}
                >
                  <Box
                    sx={{
                      flexShrink: 0,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      bgcolor: brand.gold,
                      color: brand.navyDark,
                      display: 'grid',
                      placeItems: 'center',
                      mt: '1px',
                    }}
                  >
                    <CheckIcon sx={{ fontSize: 16 }} />
                  </Box>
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
    <Section id="founder" tone="light">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '320px 1fr' },
          gap: { xs: 4, md: 8 },
          alignItems: 'center',
        }}
      >
        <Box sx={{ maxWidth: { xs: 260, md: 'none' } }}>
          {founder.photo ? (
            <Box
              component="img"
              src={founder.photo}
              alt={founder.name}
              loading="lazy"
              sx={{ width: 1, aspectRatio: '4 / 5', objectFit: 'cover' }}
            />
          ) : (
            <Box
              role="img"
              aria-label={founder.name}
              sx={{
                width: 1,
                aspectRatio: '4 / 5',
                bgcolor: brand.navy,
                color: brand.goldLight,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: 96,
                letterSpacing: '0.04em',
              }}
            >
              {initials}
            </Box>
          )}
        </Box>
        <Box>
          <Typography
            id="founder-title"
            variant="h2"
            sx={{ color: brand.navy, fontSize: { xs: 30, sm: 38, md: 46 } }}
          >
            {founder.title}
          </Typography>
          <Box component="figure" sx={{ m: 0, mt: 3 }}>
            <FormatQuoteIcon
              aria-hidden
              sx={{ fontSize: 48, color: brand.gold, transform: 'scaleX(-1)', ml: -1 }}
            />
            <Box component="blockquote" sx={{ m: 0 }}>
              {paragraphs(founder.message).map((p, i) => (
                <Typography
                  key={i}
                  sx={{
                    fontSize: { xs: 18, md: 21 },
                    lineHeight: 1.6,
                    color: brand.ink,
                    fontWeight: 500,
                    maxWidth: '58ch',
                    mt: i ? 2 : 0,
                  }}
                >
                  {p}
                </Typography>
              ))}
            </Box>
            <Box component="figcaption" sx={{ mt: 3 }}>
              <Typography sx={{ fontWeight: 800, color: brand.navy, fontSize: 18 }}>
                {founder.name}
              </Typography>
              <Typography sx={{ color: brand.teal, fontWeight: 600, fontSize: 14 }}>
                {founder.designation}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Section>
  );
}

export function WhyChooseUsSection({
  items,
  heading,
}: {
  items: WhyChooseUsItem[];
  heading: { title: string; intro: string };
}) {
  if (!items.length) return null;
  return (
    <Section id="why-us" tone="navy" title={heading.title} intro={heading.intro}>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          p: 0,
          m: 0,
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
          columnGap: 6,
          rowGap: { xs: 4, md: 5 },
        }}
      >
        {items.map((item) => (
          <Box component="li" key={item.id} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box
              sx={{
                flexShrink: 0,
                width: 52,
                height: 52,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(201,165,92,0.5)',
                color: brand.goldLight,
                borderRadius: 1,
              }}
            >
              <FeatureIcon name={item.icon} />
            </Box>
            <Box>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: 17 }}>
                {item.title}
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: 14.5, color: 'rgba(255,255,255,0.75)' }}>
                {item.description}
              </Typography>
            </Box>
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
          py: { xs: 7, md: 10 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `repeat(${blocks.length}, 1fr)` },
          gap: { xs: 5, md: 8 },
        }}
      >
        {blocks.map((b) => (
          <Box key={b.title}>
            <Typography variant="h2" sx={{ fontSize: { xs: 24, md: 28 }, color: brand.teal }}>
              {b.title}
            </Typography>
            <Typography
              sx={{
                mt: 2,
                fontSize: { xs: 19, md: 23 },
                lineHeight: 1.5,
                fontWeight: 600,
                color: brand.navy,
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
      sx={{ position: 'relative', overflow: 'hidden', bgcolor: brand.teal, color: '#fff' }}
    >
      {image && (
        <Box
          component="img"
          src={image}
          alt=""
          loading="lazy"
          sx={{ position: 'absolute', inset: 0, width: 1, height: 1, objectFit: 'cover' }}
        />
      )}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(31,122,140,0.88)' }} />
      <Container maxWidth="md" sx={{ position: 'relative', py: { xs: 8, md: 11 }, textAlign: 'center' }}>
        <Typography id="cta-title" variant="h2" sx={{ fontSize: { xs: 30, md: 46 }, textWrap: 'balance' }}>
          {cta.title}
        </Typography>
        <Typography
          sx={{
            mt: 2,
            fontSize: { xs: 16, md: 18 },
            color: 'rgba(255,255,255,0.9)',
            maxWidth: '52ch',
            mx: 'auto',
          }}
        >
          {cta.text}
        </Typography>
        {whatsapp && (
          <Button
            href={whatsappLink(whatsapp, 'Hi, please send me a quote for my trip.')}
            target="_blank"
            rel="noopener"
            size="large"
            startIcon={<WhatsAppIcon />}
            sx={{
              mt: 4,
              bgcolor: '#fff',
              color: brand.navy,
              px: 4,
              py: 1.6,
              fontWeight: 800,
              '&:hover': { bgcolor: brand.offWhite },
            }}
          >
            {cta.buttonText}
          </Button>
        )}
      </Container>
    </Box>
  );
}
