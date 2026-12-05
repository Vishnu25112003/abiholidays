import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import { Box, Container, Link, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { brand } from '@/theme/theme';
import type { PackageCard, SiteSettings } from '@/types';
import BrandLogo from './BrandLogo';
import { navLinks, telHref } from './navLinks';
import SocialLinks from './SocialLinks';

const heading = { color: '#fff', fontWeight: 700, fontSize: 15, mb: 2 } as const;
const linkSx = { color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff' } } as const;

function ContactLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        gap: 1.25,
        alignItems: 'flex-start',
        '& svg': { fontSize: 18, color: brand.goldLight, mt: '3px' },
      }}
    >
      {icon}
      <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{children}</Box>
    </Box>
  );
}

export default function Footer({ settings, packages }: { settings: SiteSettings; packages: PackageCard[] }) {
  const { contact, social, footer, general } = settings;
  const year = new Date().getFullYear();
  const list = { listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25 } as const;

  return (
    <Box component="footer" sx={{ bgcolor: brand.navyDark, color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 6, md: 8 },
          display: 'grid',
          gap: { xs: 5, md: 6 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr', md: '1.4fr 1fr 1fr 1.4fr' },
        }}
      >
        <Box>
          <Box sx={{ display: 'inline-block', bgcolor: brand.offWhite, borderRadius: 1, px: 1.5, py: 0.5 }}>
            <BrandLogo src={general.logo} name={general.siteName} height={46} />
          </Box>
          <Typography sx={{ mt: 2.5, fontSize: 14, lineHeight: 1.7, maxWidth: 320 }}>
            {footer.aboutText}
          </Typography>
          <Box sx={{ mt: 2, ml: -1 }}>
            <SocialLinks social={social} />
          </Box>
        </Box>

        <Box component="nav" aria-label="Footer">
          <Typography component="h2" sx={heading}>
            Explore
          </Typography>
          <Box component="ul" sx={list}>
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link component={RouterLink} to={l.to} underline="hover" sx={linkSx}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link component={RouterLink} to="/#booking" underline="hover" sx={linkSx}>
                Book a trip
              </Link>
            </li>
          </Box>
        </Box>

        <Box>
          <Typography component="h2" sx={heading}>
            Popular packages
          </Typography>
          <Box component="ul" sx={list}>
            {packages.slice(0, 6).map((p) => (
              <li key={p.id}>
                <Link component={RouterLink} to={`/packages/${p.slug}`} underline="hover" sx={linkSx}>
                  {p.title}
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
            {contact.address && (
              <ContactLine icon={<PlaceOutlinedIcon />}>
                <Box component="address" sx={{ fontStyle: 'normal', whiteSpace: 'pre-line' }}>
                  {contact.address}
                </Box>
              </ContactLine>
            )}
            {contact.phones.map((p) => (
              <ContactLine key={p} icon={<PhoneOutlinedIcon />}>
                <Link href={telHref(p)} underline="hover" sx={linkSx}>
                  {p}
                </Link>
              </ContactLine>
            ))}
            {contact.emails.map((e) => (
              <ContactLine key={e} icon={<EmailOutlinedIcon />}>
                <Link href={`mailto:${e}`} underline="hover" sx={linkSx}>
                  {e}
                </Link>
              </ContactLine>
            ))}
            {contact.workingHours && (
              <ContactLine icon={<ScheduleOutlinedIcon />}>{contact.workingHours}</ContactLine>
            )}
          </Box>
        </Box>
      </Container>
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Container
          maxWidth="lg"
          sx={{
            py: 2.5,
            fontSize: 13,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            justifyContent: 'space-between',
          }}
        >
          <span>
            {footer.copyright.includes('©') ? footer.copyright.replace('©', `© ${year}`) : footer.copyright}
          </span>
          <span>{general.tagline}</span>
        </Container>
      </Box>
    </Box>
  );
}
