import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Fab, Tooltip } from '@mui/material';
import { whatsappLink } from '@/utils/format';

export default function FloatingWhatsApp({ number, siteName }: { number: string; siteName: string }) {
  if (!number) return null;
  return (
    <Tooltip title="Chat on WhatsApp" placement="left">
      <Fab
        href={whatsappLink(number, `Hi ${siteName}, I would like to plan a trip.`)}
        target="_blank"
        rel="noopener"
        aria-label="Chat on WhatsApp"
        sx={{
          position: 'fixed',
          right: { xs: 16, md: 24 },
          bottom: { xs: 16, md: 24 },
          zIndex: (t) => t.zIndex.speedDial,
          bgcolor: '#25D366',
          color: '#fff',
          boxShadow: '0 10px 24px -8px rgba(19,40,64,0.55)',
          '&:hover': { bgcolor: '#1EBE5A' },
        }}
      >
        <WhatsAppIcon sx={{ fontSize: 30 }} />
      </Fab>
    </Tooltip>
  );
}
