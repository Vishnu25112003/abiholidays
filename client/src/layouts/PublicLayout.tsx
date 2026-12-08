import { Alert, Box, Button } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/common/Loaders';
import WelcomeEnquiryPopup from '@/components/common/WelcomeEnquiryPopup';
import FloatingWhatsApp from '@/components/layout/FloatingWhatsApp';
import Footer from '@/components/layout/Footer';
import Header, { HEADER_HEIGHT } from '@/components/layout/Header';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { HeroContext } from '@/context/HeroContext';
import { PublicUiProvider } from '@/context/PublicUiContext';
import { useSite } from '@/hooks/usePublicData';
import { brand } from '@/theme/theme';

/** Scrolls to #section links (also across pages) and to the top on page change. */
function ScrollManager({ ready }: { ready: boolean }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!ready) return;
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    // Wait a frame so the target section has rendered.
    let tries = 0;
    const find = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 20) requestAnimationFrame(find);
    };
    requestAnimationFrame(find);
  }, [pathname, hash, ready]);
  return null;
}

export default function PublicLayout() {
  const site = useSite();
  // Number of dark heroes on screen (0 or 1 in practice). Pages register theirs with useDarkHero().
  const [heroes, setHeroes] = useState(0);
  const reportHero = useCallback((delta: 1 | -1) => setHeroes((n) => Math.max(0, n + delta)), []);
  const overlay = heroes > 0;

  if (site.isPending) {
    return <PageLoader />;
  }

  if (site.isError) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3, bgcolor: brand.offWhite }}>
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => site.refetch()}>
              Try again
            </Button>
          }
        >
          The website could not load right now. Please check your connection and try again.
        </Alert>
      </Box>
    );
  }

  const { settings, currency } = site.data;

  return (
    <CurrencyProvider data={currency}>
      <PublicUiProvider>
        <ScrollManager ready />
        <HeroContext.Provider value={reportHero}>
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: brand.creamLight }}>
          <Header settings={settings} overlay={overlay} />
          <Box component="main" id="main" sx={{ flex: 1, pt: overlay ? 0 : { xs: `${HEADER_HEIGHT.xs}px`, md: `${HEADER_HEIGHT.md}px` } }}>
            <Outlet />
          </Box>
          <Footer settings={settings} />
        </Box>
        </HeroContext.Provider>
        <WelcomeEnquiryPopup />
        <FloatingWhatsApp number={settings.contact.whatsapp} siteName={settings.general.siteName} />
      </PublicUiProvider>
    </CurrencyProvider>
  );
}
