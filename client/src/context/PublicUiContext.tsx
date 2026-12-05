import CloseIcon from '@mui/icons-material/Close';
import { Box, Dialog, DialogContent, IconButton, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import EnquiryForm, { type EnquiryPreset } from '@/components/common/EnquiryForm';
import CurrencyConverter from '@/components/currency/CurrencyConverter';
import { brand } from '@/theme/theme';

type PublicUi = {
  openEnquiry: (preset: EnquiryPreset) => void;
  openConverter: () => void;
};

const PublicUiContext = createContext<PublicUi | null>(null);

function DialogTitleBar({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, px: 3, pt: 3, pb: 1 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h5" component="h2" sx={{ color: brand.navy, textWrap: 'balance' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ color: 'text.secondary', mt: 0.5, fontSize: 15 }}>{subtitle}</Typography>
        )}
      </Box>
      <IconButton onClick={onClose} aria-label="Close" sx={{ mt: -0.5, mr: -1 }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
}

/** Site-wide popups: the pre-filled enquiry form and the currency converter. */
export function PublicUiProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [preset, setPreset] = useState<EnquiryPreset | null>(null);
  const [enquiryKey, setEnquiryKey] = useState(0);
  const [converterOpen, setConverterOpen] = useState(false);

  const openEnquiry = useCallback((p: EnquiryPreset) => {
    setPreset(p);
    setEnquiryKey((k) => k + 1);
  }, []);
  const openConverter = useCallback(() => setConverterOpen(true), []);
  const value = useMemo(() => ({ openEnquiry, openConverter }), [openEnquiry, openConverter]);

  return (
    <PublicUiContext.Provider value={value}>
      {children}

      <Dialog
        open={!!preset}
        onClose={() => setPreset(null)}
        fullScreen={fullScreen}
        maxWidth="sm"
        fullWidth
        aria-labelledby="enquiry-title"
      >
        {preset && (
          <>
            <Box id="enquiry-title">
              <DialogTitleBar
                title={preset.itemTitle ? `Enquire: ${preset.itemTitle}` : 'Send an enquiry'}
                subtitle="Share a few details and our team will get back to you with a quote."
                onClose={() => setPreset(null)}
              />
            </Box>
            <DialogContent sx={{ pt: 2 }}>
              <EnquiryForm key={enquiryKey} preset={preset} dense submitLabel="Send enquiry" />
            </DialogContent>
          </>
        )}
      </Dialog>

      <Dialog
        open={converterOpen}
        onClose={() => setConverterOpen(false)}
        fullScreen={fullScreen}
        maxWidth="sm"
        fullWidth
        aria-labelledby="converter-title"
      >
        <Box id="converter-title">
          <DialogTitleBar title="Currency converter" onClose={() => setConverterOpen(false)} />
        </Box>
        <DialogContent sx={{ pt: 2, pb: 4 }}>
          <CurrencyConverter />
        </DialogContent>
      </Dialog>
    </PublicUiContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePublicUi() {
  const ctx = useContext(PublicUiContext);
  if (!ctx) throw new Error('usePublicUi must be used inside PublicUiProvider');
  return ctx;
}
