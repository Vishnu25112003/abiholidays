import CloseIcon from '@mui/icons-material/Close';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import MenuIcon from '@mui/icons-material/Menu';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Container, Drawer, IconButton, Link, Tooltip } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import CurrencySelect from '@/components/currency/CurrencySelect';
import { useCurrency } from '@/context/CurrencyContext';
import { usePublicUi } from '@/context/PublicUiContext';
import { brand, labelSx, motion } from '@/theme/theme';
import type { SiteSettings } from '@/types';
import { whatsappLink } from '@/utils/format';
import BrandLogo from './BrandLogo';
import { DestinationsDrawerGroups, DestinationsMegaMenu, navButtonSx } from './DestinationsMenu';
import { navLinks, telHref } from './navLinks';
import SocialLinks from './SocialLinks';

export const HEADER_HEIGHT = { xs: 68, md: 84 } as const;

/**
 * Fixed main bar. Over a page's dark photo hero it is transparent with white text;
 * once the page scrolls (or on pages without a hero) it turns solid navy.
 */
export default function Header({ settings, overlay }: { settings: SiteSettings; overlay: boolean }) {
  const { contact, social, general } = settings;
  const { converterEnabled } = useCurrency();
  const { openConverter } = usePublicUi();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || !overlay;
  const phone = contact.phones[0];

  const converterButton = (
    converterEnabled && (
      <Tooltip title="Currency converter">
        <IconButton
          onClick={() => {
            setOpen(false);
            openConverter();
          }}
          aria-label="Open currency converter"
          size="small"
          sx={{ color: '#fff' }}
        >
          <CurrencyExchangeIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    )
  );

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: (t) => t.zIndex.appBar,
          color: '#fff',
          bgcolor: solid ? brand.navyDeep : 'transparent',
          borderBottom: '1px solid',
          borderColor: solid ? 'transparent' : 'rgba(255,255,255,0.22)',
          boxShadow: solid && scrolled ? '0 10px 30px -18px rgba(0,0,0,0.6)' : 'none',
          transition: `background-color 300ms ${motion.easeOut}, border-color 300ms ${motion.easeOut}, box-shadow 300ms ${motion.easeOut}`,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', alignItems: 'center', gap: 2, height: HEADER_HEIGHT }}
        >
          <Box
            sx={{
              bgcolor: brand.offWhite,
              borderRadius: '6px',
              px: 1,
              py: 0.25,
              display: 'flex',
              flexShrink: 0,
            }}
          >
            <BrandLogo src={general.logo} name={general.siteName} height={44} />
          </Box>

          <Box
            component="nav"
            aria-label="Main"
            sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.25, mx: 'auto' }}
          >
            <DestinationsMegaMenu light />
            {navLinks.map((l) => (
              <Button
                key={l.to}
                component={RouterLink}
                to={l.to}
                sx={navButtonSx(true, pathname === l.to)}
              >
                {l.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: { xs: 'auto', md: 0 } }}>
            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <CurrencySelect tone="dark" />
              {converterButton}
            </Box>
            <Button
              component={RouterLink}
              to="/#booking"
              variant="contained"
              color="warning"
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, '&:hover': { bgcolor: brand.goldLight } }}
            >
              Enquire
            </Button>
            <IconButton
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              sx={{ display: { md: 'none' }, color: '#fff' }}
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
        slotProps={{ paper: { sx: { width: 320, maxWidth: '88vw', bgcolor: brand.navyDeep, color: '#fff' } } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ color: '#fff' }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Box component="nav" aria-label="Mobile" sx={{ display: 'flex', flexDirection: 'column', px: 2 }}>
          <DestinationsDrawerGroups onPick={() => setOpen(false)} />
          <Box sx={{ height: '1px', bgcolor: 'rgba(255,255,255,0.12)', my: 1.5 }} />
          <Button
            component={RouterLink}
            to="/packages"
            onClick={() => setOpen(false)}
            sx={{ justifyContent: 'flex-start', color: '#fff', fontSize: 15, letterSpacing: '0.06em', py: 1.1, px: 1 }}
          >
            All packages
          </Button>
          {navLinks.map((l) => (
            <Button
              key={l.to}
              component={RouterLink}
              to={l.to}
              onClick={() => setOpen(false)}
              sx={{ justifyContent: 'flex-start', color: '#fff', fontSize: 15, letterSpacing: '0.06em', py: 1.1, px: 1 }}
            >
              {l.label}
            </Button>
          ))}
        </Box>
        <Box sx={{ px: 3, pt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CurrencySelect tone="dark" />
          {converterButton}
        </Box>
        <Box sx={{ p: 3, display: 'grid', gap: 1.5 }}>
          <Button component={RouterLink} to="/#booking" onClick={() => setOpen(false)} variant="contained" color="warning">
            Enquire
          </Button>
          {contact.whatsapp && (
            <Button
              href={whatsappLink(contact.whatsapp, `Hi ${general.siteName}, I would like to plan a trip.`)}
              target="_blank"
              rel="noopener"
              startIcon={<WhatsAppIcon />}
              variant="outlined"
              sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}
            >
              WhatsApp us
            </Button>
          )}
          {phone && (
            <Link href={telHref(phone)} sx={{ ...labelSx, color: brand.goldLight, mt: 1, textDecoration: 'none' }}>
              {phone}
            </Link>
          )}
          <Box sx={{ ml: -1 }}>
            <SocialLinks social={social} />
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
