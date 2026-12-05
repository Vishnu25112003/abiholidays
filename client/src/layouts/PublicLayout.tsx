import { Alert, Box, Button } from '@mui/material';
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/common/Loaders';
import FloatingWhatsApp from '@/components/layout/FloatingWhatsApp';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { PublicUiProvider } from '@/context/PublicUiContext';
import { usePackages, useSite } from '@/hooks/usePublicData';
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
  const packages = usePackages();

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
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: brand.offWhite }}>
          <Header settings={settings} />
          <Box component="main" id="main" sx={{ flex: 1 }}>
            <Outlet />
          </Box>
          <Footer settings={settings} packages={packages.data ?? []} />
        </Box>
        <FloatingWhatsApp number={settings.contact.whatsapp} siteName={settings.general.siteName} />
      </PublicUiProvider>
    </CurrencyProvider>
  );
}
