import CloseIcon from '@mui/icons-material/Close';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Drawer, IconButton, Link, Tooltip, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import CurrencySelect from '@/components/currency/CurrencySelect';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand } from '@/theme/theme';
import type { SiteSettings } from '@/types';
import { whatsappLink } from '@/utils/format';
import BrandLogo from './BrandLogo';
import { navLinks, telHref } from './navLinks';
import SocialLinks from './SocialLinks';

export default function Header({ settings }: { settings: SiteSettings }) {
  const { contact, social, general } = settings;
  const { converterEnabled } = useCurrency();
  const { openConverter } = usePublicUi();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phone = contact.phones[0];
  const email = contact.emails[0];

  const converterButton = (dark: boolean) =>
    converterEnabled ? (
      <Tooltip title="Currency converter">
        <IconButton
          onClick={() => {
            setOpen(false);
            openConverter();
          }}
          aria-label="Open currency converter"
          size="small"
          sx={{ color: dark ? '#fff' : brand.teal }}
        >
          <CurrencyExchangeIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    ) : null;

  return (
    <>
      {/* Utility strip */}
      <Box
        sx={{
          bgcolor: brand.navyDark,
          color: 'rgba(255,255,255,0.85)',
          display: { xs: 'none', md: 'block' },
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', alignItems: 'center', gap: 3, minHeight: 40, fontSize: 13 }}
        >
          {phone && (
            <Link
              href={telHref(phone)}
              color="inherit"
              underline="hover"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 16, color: brand.goldLight }} />
              {phone}
            </Link>
          )}
          {email && (
            <Link
              href={`mailto:${email}`}
              color="inherit"
              underline="hover"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
            >
              <EmailOutlinedIcon sx={{ fontSize: 16, color: brand.goldLight }} />
              {email}
            </Link>
          )}
          {contact.workingHours && (
            <Typography component="span" sx={{ fontSize: 13, display: { md: 'none', lg: 'inline' } }}>
              {contact.workingHours}
            </Typography>
          )}
          <Box sx={{ flex: 1 }} />
          <SocialLinks social={social} />
        </Container>
      </Box>

      {/* Main bar */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: (t) => t.zIndex.appBar,
          bgcolor: brand.offWhite,
          borderBottom: '1px solid',
          borderColor: scrolled ? 'rgba(30,58,95,0.12)' : 'transparent',
          boxShadow: scrolled ? '0 6px 20px -12px rgba(19,40,64,0.35)' : 'none',
          transition: 'box-shadow 200ms ease-out, border-color 200ms ease-out',
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', alignItems: 'center', gap: 2, minHeight: { xs: 64, md: 76 } }}
        >
          <BrandLogo src={general.logo} name={general.siteName} height={50} />

          <Box
            component="nav"
            aria-label="Main"
            sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, ml: 'auto' }}
          >
            {navLinks.map((l) => (
              <Button
                key={l.to}
                component={RouterLink}
                to={l.to}
                sx={{
                  color: brand.navy,
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: 0,
                  textTransform: 'none',
                  px: 1.5,
                  '&:hover': { bgcolor: 'rgba(31,122,140,0.08)', color: brand.teal },
                }}
              >
                {l.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: { xs: 'auto', md: 1 } }}>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <CurrencySelect />
              {converterButton(false)}
            </Box>
            <Button
              component={RouterLink}
              to="/#booking"
              variant="contained"
              color="secondary"
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, px: 2.5, py: 1 }}
            >
              Book now
            </Button>
            {contact.whatsapp && (
              <IconButton
                href={whatsappLink(contact.whatsapp, `Hi ${general.siteName}, I would like to plan a trip.`)}
                target="_blank"
                rel="noopener"
                aria-label="Chat on WhatsApp"
                sx={{ color: brand.teal, display: { xs: 'none', md: 'inline-flex' } }}
              >
                <WhatsAppIcon />
              </IconButton>
            )}
            <IconButton
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              sx={{ display: { md: 'none' }, color: brand.navy }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Container>
      </Box>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { width: 300, bgcolor: brand.navy, color: '#fff' } } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ color: '#fff' }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Box component="nav" aria-label="Mobile" sx={{ display: 'flex', flexDirection: 'column', px: 2 }}>
          {navLinks.map((l) => (
            <Button
              key={l.to}
              component={RouterLink}
              to={l.to}
              onClick={() => setOpen(false)}
              sx={{
                justifyContent: 'flex-start',
                color: '#fff',
                fontSize: 17,
                py: 1.25,
                textTransform: 'none',
                letterSpacing: 0,
              }}
            >
              {l.label}
            </Button>
          ))}
        </Box>
        <Box sx={{ px: 3, pt: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CurrencySelect tone="dark" />
          {converterButton(true)}
        </Box>
        <Box sx={{ p: 3, display: 'grid', gap: 1.5 }}>
          <Button
            component={RouterLink}
            to="/#booking"
            onClick={() => setOpen(false)}
            variant="contained"
            color="secondary"
          >
            Book now
          </Button>
          {contact.whatsapp && (
            <Button
              href={whatsappLink(contact.whatsapp)}
              target="_blank"
              rel="noopener"
              startIcon={<WhatsAppIcon />}
              variant="outlined"
              sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}
            >
              WhatsApp
            </Button>
          )}
          {phone && (
            <Link href={telHref(phone)} sx={{ color: brand.goldLight, mt: 1, fontWeight: 600 }}>
              {phone}
            </Link>
          )}
        </Box>
      </Drawer>
    </>
  );
}
