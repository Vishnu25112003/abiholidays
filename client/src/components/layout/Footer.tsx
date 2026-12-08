import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Eyebrow } from '@/components/common/SectionHeading';
import { useDestinations } from '@/hooks/usePublicData';
import { brand, fonts, labelSx } from '@/theme/theme';
import type { SiteSettings } from '@/types';
import { whatsappLink } from '@/utils/format';
import BrandLogo from './BrandLogo';
import { navLinks, telHref } from './navLinks';
import SocialLinks from './SocialLinks';

const heading = { fontFamily: fonts.display, color: '#fff', fontWeight: 600, fontSize: 15, mb: 2 } as const;
const linkSx = { color: 'rgba(255,255,255,0.72)', textDecoration: 'none', '&:hover': { color: brand.goldLight } } as const;
const list = { listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.1 } as const;

export default function Footer({ settings }: { settings: SiteSettings }) {
  const { contact, social, footer, general } = settings;
  const { india, international } = useDestinations();
  const year = new Date().getFullYear();

  const destColumn = (title: string, items: typeof india, category: string) => (
    <Box component="nav" aria-label={title}>
      <Typography component="h2" sx={heading}>
        {title}
      </Typography>
      <Box component="ul" sx={list}>
        {items.slice(0, 7).map((d) => (
          <li key={d.id}>
            <Link component={RouterLink} to={`/destinations/${d.slug}`} sx={linkSx}>
              {d.name}
            </Link>
          </li>
        ))}
        <li>
          <Link component={RouterLink} to={`/destinations?category=${category}`} sx={{ ...linkSx, color: brand.goldLight }}>
            View all →
          </Link>
        </li>
      </Box>
    </Box>
  );

  return (
    <Box component="footer" sx={{ bgcolor: brand.navyDeep, color: 'rgba(255,255,255,0.72)', fontSize: 14 }}>
      <Box sx={{ height: 3, bgcolor: brand.gold }} />
      {/* Closing call to action */}
      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 9 }, pb: { xs: 6, md: 7 } }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 4,
            pb: { xs: 6, md: 7 },
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <Box sx={{ maxWidth: 560 }}>
            <Eyebrow dark>Your next journey</Eyebrow>
            <Typography
              component="p"
              sx={{ fontFamily: fonts.display, fontWeight: 600, color: '#fff', fontSize: { xs: 30, md: 40 }, lineHeight: 1.1, mt: 2 }}
            >
              Let’s plan your next trip.
            </Typography>
            <Typography sx={{ mt: 1.5, fontSize: 16, color: 'rgba(255,255,255,0.75)' }}>
              Tell us where you’d like to go. We’ll help you find a trip that fits your dates and budget.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button component={RouterLink} to="/#booking" variant="contained" color="warning" size="large">
              Send an enquiry
            </Button>
            {contact.whatsapp && (
              <Button
                href={whatsappLink(contact.whatsapp, `Hi ${general.siteName}, I would like to plan a trip.`)}
                target="_blank"
                rel="noopener"
                variant="outlined"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                WhatsApp us
              </Button>
            )}
          </Box>
        </Box>

        <Box
          sx={{
            pt: { xs: 6, md: 7 },
            display: 'grid',
            gap: { xs: 5, md: 4 },
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: '1fr 1fr',
              md: '1.5fr 1fr 1fr 0.8fr 1.3fr',
            },
          }}
        >
          <Box>
            <Box sx={{ display: 'inline-flex', bgcolor: brand.offWhite, borderRadius: '6px', px: 1, py: 0.25 }}>
              <BrandLogo src={general.logo} name={general.siteName} height={44} />
            </Box>
            <Typography sx={{ mt: 2.5, fontSize: 14, lineHeight: 1.7, maxWidth: 320 }}>{footer.aboutText}</Typography>
            <Box sx={{ mt: 2, ml: -1 }}>
              <SocialLinks social={social} />
            </Box>
          </Box>

          {destColumn('Indian destinations', india, 'india')}
          {destColumn('International', international, 'international')}

          <Box component="nav" aria-label="Footer">
            <Typography component="h2" sx={heading}>
              Explore
            </Typography>
            <Box component="ul" sx={list}>
              <li>
                <Link component={RouterLink} to="/destinations" sx={linkSx}>
                  Destinations
                </Link>
              </li>
              <li>
                <Link component={RouterLink} to="/packages" sx={linkSx}>
                  Packages
                </Link>
              </li>
              {navLinks.map((l) => (
                <li key={l.to}>
                  <Link component={RouterLink} to={l.to} sx={linkSx}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography component="h2" sx={heading}>
              Get in touch
            </Typography>
            <Box component="ul" sx={list}>
              {contact.phones.map((p) => (
                <li key={p}>
                  <Link href={telHref(p)} sx={linkSx}>
                    {p}
                  </Link>
                </li>
              ))}
              {contact.emails.map((e) => (
                <li key={e}>
                  <Link href={`mailto:${e}`} sx={{ ...linkSx, overflowWrap: 'anywhere' }}>
                    {e}
                  </Link>
                </li>
              ))}
              {contact.address && (
                <Box component="li" sx={{ whiteSpace: 'pre-line' }}>
                  <Box component="address" sx={{ fontStyle: 'normal' }}>
                    {contact.address}
                  </Box>
                </Box>
              )}
              {contact.workingHours && <li>{contact.workingHours}</li>}
            </Box>
          </Box>
        </Box>
      </Container>

      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Container
          maxWidth="lg"
          sx={{ py: 2.5, fontSize: 13, display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between' }}
        >
          <span>{footer.copyright.includes('©') ? footer.copyright.replace('©', `© ${year}`) : footer.copyright}</span>
          <Box sx={{ display: 'flex', gap: 2.5 }}>
            <span>{general.tagline}</span>
            <Link href="/photo-credits.html" sx={{ ...linkSx, ...labelSx, fontSize: 11 }}>
              Photo credits
            </Link>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
