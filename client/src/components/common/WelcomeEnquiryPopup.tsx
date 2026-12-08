import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import TempleHinduOutlinedIcon from '@mui/icons-material/TempleHinduOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  IconButton,
  ListSubheader,
  MenuItem,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { errorMessage, fieldErrors } from '@/api/client';
import { sendEnquiry, type EnquiryPayload } from '@/api/public';
import { useCurrency } from '@/context/CurrencyContext';
import { useDestinations, useSite } from '@/hooks/usePublicData';
import { brand, fonts, labelSx } from '@/theme/theme';
import { whatsappLink } from '@/utils/format';
import { Eyebrow } from './SectionHeading';

const STORAGE_KEY = 'abi:welcome-popup';
const NOT_SURE = '__not_sure__';

type TripType = 'INDIA' | 'INTERNATIONAL';

/** Calling codes shown first; the visitor can still type any number. */
const dialCodes = [
  ['+91', 'India'],
  ['+971', 'UAE'],
  ['+966', 'Saudi Arabia'],
  ['+974', 'Qatar'],
  ['+968', 'Oman'],
  ['+965', 'Kuwait'],
  ['+973', 'Bahrain'],
  ['+65', 'Singapore'],
  ['+60', 'Malaysia'],
  ['+94', 'Sri Lanka'],
  ['+977', 'Nepal'],
  ['+880', 'Bangladesh'],
  ['+44', 'UK'],
  ['+1', 'USA / Canada'],
  ['+61', 'Australia'],
  ['+64', 'New Zealand'],
  ['+49', 'Germany'],
  ['+33', 'France'],
] as const;

const tripTypes: { value: TripType; label: string; hint: string; icon: typeof FlightTakeoffIcon }[] = [
  { value: 'INDIA', label: 'Within India', hint: 'Kerala, Kashmir, Goa…', icon: TempleHinduOutlinedIcon },
  { value: 'INTERNATIONAL', label: 'International', hint: 'Dubai, Bali, Europe…', icon: FlightTakeoffIcon },
];

/** The next 12 months as YYYY-MM, starting with the current one. */
function nextMonths() {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { value, label: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) };
  });
}

function wasDismissedRecently(days: number) {
  try {
    const at = Number(localStorage.getItem(STORAGE_KEY));
    return !!at && Date.now() - at < days * 86_400_000;
  } catch {
    return false;
  }
}

function remember() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* private mode: the popup may show again, which is fine */
  }
}

/**
 * The common enquiry popup shown once when a visitor opens the site.
 * They can send a request straight away or close it and browse.
 * Turned on/off and worded from Admin → Homepage content → Welcome popup.
 */
export default function WelcomeEnquiryPopup() {
  const site = useSite();
  const config = site.data?.settings.enquiryPopup;
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!config?.enabled || wasDismissedRecently(config.showAgainAfterDays)) return;
    const t = window.setTimeout(() => setOpen(true), Math.max(0, config.delaySeconds) * 1000);
    return () => window.clearTimeout(t);
    // Only on the first page of the visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config?.enabled]);

  // Never interrupt someone who is already filling in a package's own form.
  useEffect(() => {
    if (pathname.startsWith('/packages/')) setOpen(false);
  }, [pathname]);

  if (!config?.enabled) return null;

  const close = () => {
    remember();
    setOpen(false);
  };

  return <PopupDialog open={open} onClose={close} title={config.title} text={config.text} />;
}

function PopupDialog({
  open,
  onClose,
  title,
  text,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  text: string;
}) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const site = useSite();
  const { india, international } = useDestinations();
  const { currency } = useCurrency();
  const [trip, setTrip] = useState<TripType>('INDIA');
  const [v, setV] = useState({
    destination: '',
    fullName: '',
    dial: '+91',
    phone: '',
    email: '',
    month: '',
    guests: '2',
    requirements: '',
    website: '',
  });
  const mutation = useMutation({ mutationFn: (p: EnquiryPayload) => sendEnquiry(p) });
  const errors = fieldErrors(mutation.error);
  const whatsapp = site.data?.settings.contact.whatsapp;
  const places = trip === 'INDIA' ? india : international;
  const photo =
    places.find((d) => d.name === v.destination)?.image ??
    places.find((d) => d.isFeatured && d.image)?.image ??
    places.find((d) => d.image)?.image ??
    null;
  const set = (key: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((s) => ({ ...s, [key]: e.target.value }));

  const chooseTrip = (t: TripType) => {
    setTrip(t);
    setV((s) => ({ ...s, destination: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const tripLabel = trip === 'INDIA' ? 'India' : 'International';
    const place = v.destination && v.destination !== NOT_SURE ? v.destination : `${tripLabel} – not decided`;
    const notes = [
      `Trip type: ${tripLabel}`,
      v.month && `Travel month: ${new Date(`${v.month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`,
      v.requirements.trim(),
      '(Sent from the welcome popup)',
    ]
      .filter(Boolean)
      .join('\n');
    const number = v.phone.trim();
    mutation.mutate({
      fullName: v.fullName,
      phone: number.startsWith('+') ? number : `${v.dial} ${number}`.trim(),
      email: v.email,
      serviceType: 'PACKAGE',
      destination: place,
      travelFrom: v.month ? `${v.month}-01` : undefined,
      guests: v.guests ? Number(v.guests) : undefined,
      requirements: notes,
      currencyShown: currency,
      website: v.website,
    });
  };

  useEffect(() => {
    if (mutation.isSuccess) remember();
  }, [mutation.isSuccess]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={phone}
      maxWidth="md"
      fullWidth
      aria-labelledby="welcome-popup-title"
      aria-describedby="welcome-popup-text"
      slotProps={{ paper: { sx: { borderRadius: phone ? 0 : '14px', overflow: 'hidden' } } }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '5fr 7fr' },
          minHeight: { md: 560 },
        }}
      >
        {/* Photo side: changes with the India / International choice. */}
        <Box
          sx={{
            position: 'relative',
            isolation: 'isolate',
            color: '#fff',
            bgcolor: brand.navyDeep,
            p: { xs: 2.5, md: 4 },
            pt: { xs: 2.5, md: 4 },
            minHeight: { xs: 150, md: 'auto' },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          {photo && (
            <Box
              key={photo}
              component="img"
              src={photo}
              alt=""
              sx={{
                position: 'absolute',
                inset: 0,
                width: 1,
                height: 1,
                objectFit: 'cover',
                zIndex: -2,
                animation: 'popupFade 500ms ease-out',
                '@keyframes popupFade': { from: { opacity: 0 }, to: { opacity: 1 } },
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
              }}
            />
          )}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: -1,
              background:
                'linear-gradient(180deg, rgba(14,31,51,0.25) 0%, rgba(14,31,51,0.55) 50%, rgba(14,31,51,0.92) 100%)',
            }}
          />
          <Eyebrow dark>{trip === 'INDIA' ? 'Incredible India' : 'Beyond borders'}</Eyebrow>
          <Typography
            id="welcome-popup-title"
            component="h2"
            sx={{
              fontFamily: fonts.display,
              fontWeight: 600,
              textTransform: 'uppercase',
              fontSize: { xs: 24, md: 34 },
              lineHeight: 1.08,
              mt: 1.25,
              textWrap: 'balance',
            }}
          >
            {title}
          </Typography>
          <Typography
            id="welcome-popup-text"
            sx={{ mt: 1.25, color: 'rgba(255,255,255,0.85)', fontSize: 15, display: { xs: 'none', sm: 'block' } }}
          >
            {text}
          </Typography>
          <Box
            component="ul"
            sx={{
              listStyle: 'none',
              p: 0,
              m: 0,
              mt: 3,
              display: { xs: 'none', md: 'grid' },
              gap: 1.25,
              fontSize: 14,
              '& li': { display: 'flex', gap: 1.25, alignItems: 'baseline' },
              '& li::before': { content: '""', width: 14, height: 2, bgcolor: brand.gold, flexShrink: 0, transform: 'translateY(-4px)' },
            }}
          >
            <li>Free quote, usually within a few working hours</li>
            <li>Hotels, transfers and sightseeing arranged</li>
            <li>{trip === 'INDIA' ? 'Trains, flights or our own vehicles' : 'Visa and flight help included'}</li>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label="Close and view the site"
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              color: '#fff',
              bgcolor: 'rgba(14,31,51,0.45)',
              display: { md: 'none' },
              '&:hover': { bgcolor: 'rgba(14,31,51,0.7)' },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Form side */}
        <Box sx={{ position: 'relative', bgcolor: '#fff', p: { xs: 2.5, md: 4 }, pt: { md: 4.5 } }}>
          <IconButton
            onClick={onClose}
            aria-label="Close and view the site"
            sx={{ position: 'absolute', top: 10, right: 10, display: { xs: 'none', md: 'inline-flex' } }}
          >
            <CloseIcon />
          </IconButton>

          {mutation.isSuccess ? (
            <Box role="status" sx={{ textAlign: 'center', py: { xs: 4, md: 10 } }}>
              <CheckCircleOutlineIcon sx={{ fontSize: 60, color: brand.gold }} />
              <Typography
                component="p"
                sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 26, color: brand.navyDark, mt: 1.5 }}
              >
                Thank you, {v.fullName.split(' ')[0]}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 380, mx: 'auto' }}>
                We have your request. Our travel team will call you shortly with ideas and a quote.
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mt: 3.5 }}>
                {whatsapp && (
                  <Button
                    href={whatsappLink(whatsapp, 'Hi, I just sent a trip request on your website.')}
                    target="_blank"
                    rel="noopener"
                    variant="outlined"
                    startIcon={<WhatsAppIcon />}
                  >
                    Chat on WhatsApp
                  </Button>
                )}
                <Button variant="contained" color="warning" onClick={onClose}>
                  Continue to the site
                </Button>
              </Box>
            </Box>
          ) : (
            <Box component="form" onSubmit={submit} noValidate>
              <Typography id="trip-type-label" sx={{ ...labelSx, color: brand.muted, mb: 1.25 }}>
                Where are you travelling?
              </Typography>
              <Box
                role="radiogroup"
                aria-labelledby="trip-type-label"
                sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25, mb: 2.5 }}
              >
                {tripTypes.map((t) => {
                  const selected = trip === t.value;
                  const Icon = t.icon;
                  return (
                    <Box
                      key={t.value}
                      component="button"
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => chooseTrip(t.value)}
                      sx={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        font: 'inherit',
                        display: 'flex',
                        gap: 1.25,
                        alignItems: 'center',
                        p: { xs: 1.25, sm: 1.5 },
                        borderRadius: '10px',
                        border: `1.5px solid ${selected ? brand.gold : 'rgba(30,58,95,0.18)'}`,
                        bgcolor: selected ? brand.creamLight : '#fff',
                        color: brand.navyDark,
                        transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
                        '&:hover': { borderColor: brand.gold },
                        '&:focus-visible': { outline: `3px solid ${brand.gold}`, outlineOffset: 2 },
                      }}
                    >
                      <Box
                        aria-hidden
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                          bgcolor: selected ? brand.gold : brand.cream,
                          color: selected ? brand.navyDeep : brand.goldDark,
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ fontWeight: 700, fontSize: 15 }}>{t.label}</Box>
                        <Box sx={{ fontSize: 12.5, color: brand.muted, display: { xs: 'none', sm: 'block' } }}>
                          {t.hint}
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gap: 1.75,
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' },
                  '& .full': { gridColumn: '1 / -1' },
                }}
              >
                <TextField
                  select
                  className="full"
                  label={trip === 'INDIA' ? 'Destination in India' : 'Country or region'}
                  value={v.destination}
                  onChange={set('destination')}
                  error={!!errors.destination}
                  helperText={errors.destination}
                >
                  <ListSubheader>{trip === 'INDIA' ? 'Indian destinations' : 'International destinations'}</ListSubheader>
                  {places.map((d) => (
                    <MenuItem key={d.id} value={d.name}>
                      {d.name}
                      {d.region && (
                        <Box component="span" sx={{ color: brand.muted, fontSize: 13, ml: 1 }}>
                          {d.region}
                        </Box>
                      )}
                    </MenuItem>
                  ))}
                  <MenuItem value={NOT_SURE}>Not decided yet – suggest something</MenuItem>
                </TextField>
                <TextField
                  className="full"
                  label="Full name"
                  required
                  autoComplete="name"
                  value={v.fullName}
                  onChange={set('fullName')}
                  error={!!errors.fullName}
                  helperText={errors.fullName}
                />
                <Box className="full" sx={{ display: 'grid', gridTemplateColumns: '118px minmax(0, 1fr)', gap: 1 }}>
                  <TextField
                    select
                    label="Code"
                    value={v.dial}
                    onChange={set('dial')}
                    slotProps={{ select: { renderValue: (val) => String(val) } }}
                  >
                    {dialCodes.map(([code, country]) => (
                      <MenuItem key={code} value={code}>
                        {code}
                        <Box component="span" sx={{ color: brand.muted, fontSize: 13, ml: 1 }}>
                          {country}
                        </Box>
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Phone / WhatsApp"
                    required
                    type="tel"
                    autoComplete="tel-national"
                    value={v.phone}
                    onChange={set('phone')}
                    error={!!errors.phone}
                    helperText={errors.phone}
                  />
                </Box>
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={v.email}
                  onChange={set('email')}
                  error={!!errors.email}
                  helperText={errors.email ?? 'Optional'}
                  className="full"
                />
                <TextField
                  select
                  label="When?"
                  value={v.month}
                  onChange={set('month')}
                  slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
                  error={!!errors.travelFrom}
                  helperText={errors.travelFrom}
                >
                  <MenuItem value="">Dates are flexible</MenuItem>
                  {nextMonths().map((m) => (
                    <MenuItem key={m.value} value={m.value}>
                      {m.label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Travellers"
                  type="number"
                  value={v.guests}
                  onChange={set('guests')}
                  slotProps={{ htmlInput: { min: 1, max: 500 } }}
                  error={!!errors.guests}
                  helperText={errors.guests}
                />
                <TextField
                  className="full"
                  label="Anything else?"
                  placeholder="Budget, honeymoon, family with kids…"
                  multiline
                  minRows={2}
                  value={v.requirements}
                  onChange={set('requirements')}
                />
                {/* Honeypot for bots. */}
                <Box aria-hidden sx={{ position: 'absolute', left: -9999, width: '1px', height: '1px', overflow: 'hidden' }}>
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} />
                  </label>
                </Box>
              </Box>

              {mutation.isError && Object.keys(errors).length === 0 && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {errorMessage(mutation.error, 'We could not send your request. Please try again or call us.')}
                </Alert>
              )}

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: { xs: 0.5, sm: 1.25 },
                  alignItems: { sm: 'center' },
                  '& .MuiButton-root': { whiteSpace: 'nowrap' },
                  position: { xs: 'sticky', sm: 'static' },
                  bottom: 0,
                  bgcolor: '#fff',
                  mx: { xs: -2.5, sm: 0 },
                  px: { xs: 2.5, sm: 0 },
                  pb: { xs: 1.5, sm: 0 },
                  pt: { xs: 1.5, sm: 0 },
                  borderTop: { xs: '1px solid rgba(30,58,95,0.1)', sm: 0 },
                  zIndex: 1,
                  mt: 2.75,
                }}
              >
                <Button
                  type="submit"
                  variant="contained"
                  color="warning"
                  size="large"
                  disabled={mutation.isPending}
                  startIcon={mutation.isPending ? <CircularProgress size={18} color="inherit" /> : undefined}
                  sx={{ px: 4 }}
                >
                  {mutation.isPending ? 'Sending…' : 'Get my free quote'}
                </Button>
                <Button onClick={onClose} sx={{ color: brand.muted, textTransform: 'none', letterSpacing: 0, fontSize: 15, fontWeight: 600 }}>
                  No thanks, view the site
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Dialog>
  );
}
