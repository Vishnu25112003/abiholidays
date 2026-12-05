import AirplaneTicketOutlinedIcon from '@mui/icons-material/AirplaneTicketOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import HikingOutlinedIcon from '@mui/icons-material/HikingOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Box, Button, Link, Tab, Tabs, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import EnquiryForm from '@/components/common/EnquiryForm';
import Section from '@/components/common/Section';
import { telHref } from '@/components/layout/navLinks';
import { brand } from '@/theme/theme';
import type { ServiceType, SiteSettings } from '@/types';
import { whatsappLink } from '@/utils/format';

const tabs: { value: ServiceType; label: string; icon: ReactNode }[] = [
  { value: 'PACKAGE', label: 'Holiday', icon: <TravelExploreIcon /> },
  { value: 'TOUR', label: 'Day tour', icon: <HikingOutlinedIcon /> },
  { value: 'VEHICLE', label: 'Vehicle', icon: <DirectionsCarOutlinedIcon /> },
  { value: 'FLIGHT', label: 'Flight', icon: <AirplaneTicketOutlinedIcon /> },
  { value: 'HOTEL', label: 'Hotel', icon: <HotelOutlinedIcon /> },
];

function Line({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
      <Box
        sx={{
          flexShrink: 0,
          width: 40,
          height: 40,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'rgba(255,255,255,0.1)',
          color: brand.goldLight,
          borderRadius: 1,
          '& svg': { fontSize: 20 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{label}</Typography>
        <Box sx={{ fontWeight: 600, fontSize: 15, overflowWrap: 'anywhere' }}>{children}</Box>
      </Box>
    </Box>
  );
}

export default function BookingSection({
  contact,
  heading,
}: {
  contact: SiteSettings['contact'];
  heading: { title: string; intro: string };
}) {
  const [service, setService] = useState<ServiceType>('PACKAGE');
  const linkSx = { color: '#fff', textDecorationColor: 'rgba(255,255,255,0.4)' };

  return (
    <Section id="booking" tone="light" title={heading.title} intro={heading.intro}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.6fr) minmax(0, 1fr)' },
          gap: { xs: 3, md: 4 },
          alignItems: 'stretch',
        }}
      >
        <Box sx={{ bgcolor: '#fff', border: '1px solid rgba(30,58,95,0.1)' }}>
          <Tabs
            value={service}
            onChange={(_, v: ServiceType) => setService(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label="What would you like to book?"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: 0,
              },
              '& .Mui-selected': { color: `${brand.teal} !important` },
              '& .MuiTabs-indicator': { bgcolor: brand.teal, height: 3 },
            }}
          >
            {tabs.map((t) => (
              <Tab
                key={t.value}
                value={t.value}
                label={t.label}
                icon={t.icon as React.ReactElement}
                iconPosition="start"
              />
            ))}
          </Tabs>
          <Box sx={{ p: { xs: 2.5, md: 4 } }}>
            <EnquiryForm
              serviceType={service}
              onServiceTypeChange={setService}
              submitLabel="Request a quote"
            />
          </Box>
        </Box>

        <Box
          id="contact"
          sx={{
            bgcolor: brand.navy,
            color: '#fff',
            p: { xs: 3, md: 4 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            scrollMarginTop: 96,
          }}
        >
          <Typography component="h3" sx={{ fontWeight: 800, fontSize: 22 }}>
            Talk to us
          </Typography>
          {contact.phones.length > 0 && (
            <Line icon={<PhoneOutlinedIcon />} label="Call">
              {contact.phones.map((p) => (
                <Link key={p} href={telHref(p)} sx={{ ...linkSx, display: 'block' }}>
                  {p}
                </Link>
              ))}
            </Line>
          )}
          {contact.emails.length > 0 && (
            <Line icon={<EmailOutlinedIcon />} label="Email">
              {contact.emails.map((e) => (
                <Link key={e} href={`mailto:${e}`} sx={{ ...linkSx, display: 'block' }}>
                  {e}
                </Link>
              ))}
            </Line>
          )}
          {contact.address && (
            <Line icon={<PlaceOutlinedIcon />} label="Visit">
              <Box component="address" sx={{ fontStyle: 'normal', whiteSpace: 'pre-line' }}>
                {contact.address}
              </Box>
            </Line>
          )}
          {contact.workingHours && (
            <Line icon={<ScheduleOutlinedIcon />} label="Office hours">
              {contact.workingHours}
            </Line>
          )}
          {contact.whatsapp && (
            <Button
              href={whatsappLink(contact.whatsapp, 'Hi, I would like to plan a trip.')}
              target="_blank"
              rel="noopener"
              startIcon={<WhatsAppIcon />}
              variant="contained"
              sx={{
                mt: 'auto',
                bgcolor: '#25D366',
                color: brand.navyDark,
                fontWeight: 800,
                '&:hover': { bgcolor: '#1EBE5A' },
              }}
            >
              Chat on WhatsApp
            </Button>
          )}
        </Box>
      </Box>

      {contact.mapEmbedUrl && (
        <Box
          sx={{
            mt: { xs: 3, md: 4 },
            border: '1px solid rgba(30,58,95,0.1)',
            bgcolor: '#fff',
            lineHeight: 0,
          }}
        >
          <Box
            component="iframe"
            src={contact.mapEmbedUrl}
            title="Office location map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sx={{ width: 1, height: { xs: 280, md: 360 }, border: 0 }}
          />
        </Box>
      )}
    </Section>
  );
}
