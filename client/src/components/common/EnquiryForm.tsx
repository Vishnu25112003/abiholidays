import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { Alert, Box, Button, CircularProgress, MenuItem, TextField, Typography } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { errorMessage, fieldErrors } from '@/api/client';
import { sendEnquiry, type EnquiryPayload } from '@/api/public';
import { useCurrency } from '@/context/CurrencyContext';
import { useSite } from '@/hooks/usePublicData';
import { brand } from '@/theme/theme';
import type { ServiceType } from '@/types';
import { whatsappLink } from '@/utils/format';

export type EnquiryPreset = {
  serviceType?: ServiceType;
  /** Name of the package, tour or vehicle the visitor is asking about. */
  itemTitle?: string;
  packageId?: number;
  tourId?: number;
  vehicleId?: number;
  destination?: string;
};

const serviceOptions: { value: ServiceType; label: string }[] = [
  { value: 'PACKAGE', label: 'Holiday package' },
  { value: 'TOUR', label: 'Day tour' },
  { value: 'VEHICLE', label: 'Vehicle hire' },
  { value: 'FLIGHT', label: 'Flight tickets' },
  { value: 'HOTEL', label: 'Hotel booking' },
  { value: 'GENERAL', label: 'Something else' },
];

const empty = {
  fullName: '',
  phone: '',
  email: '',
  destination: '',
  travelFrom: '',
  travelTo: '',
  guests: '',
  requirements: '',
  website: '',
};

type Props = {
  preset?: EnquiryPreset;
  /** Lets the visitor pick the service (booking section). Hidden when the item is already known. */
  showServicePicker?: boolean;
  serviceType?: ServiceType;
  onServiceTypeChange?: (s: ServiceType) => void;
  submitLabel?: string;
  dense?: boolean;
  /** Use 1 in narrow places such as a sidebar. */
  columns?: 1 | 2;
};

export default function EnquiryForm({
  preset,
  showServicePicker = false,
  serviceType: controlledService,
  onServiceTypeChange,
  submitLabel = 'Send enquiry',
  dense = false,
  columns = 2,
}: Props) {
  const { currency } = useCurrency();
  const site = useSite();
  const [values, setValues] = useState({ ...empty, destination: preset?.destination ?? '' });
  const [localService, setLocalService] = useState<ServiceType>(preset?.serviceType ?? 'GENERAL');
  const serviceType = controlledService ?? localService;
  const setServiceType = onServiceTypeChange ?? setLocalService;

  const mutation = useMutation({ mutationFn: (p: EnquiryPayload) => sendEnquiry(p) });
  const errors = fieldErrors(mutation.error);
  const whatsapp = site.data?.settings.contact.whatsapp;

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      ...values,
      guests: values.guests ? Number(values.guests) : undefined,
      serviceType,
      packageId: preset?.packageId ?? null,
      tourId: preset?.tourId ?? null,
      vehicleId: preset?.vehicleId ?? null,
      currencyShown: currency,
    });
  };

  if (mutation.isSuccess) {
    return (
      <Box role="status" sx={{ textAlign: 'center', py: dense ? 2 : 4, px: 2 }}>
        <CheckCircleOutlineIcon sx={{ fontSize: 56, color: brand.teal }} />
        <Typography variant="h5" component="p" sx={{ mt: 1.5, color: brand.navy }}>
          Thank you, {values.fullName.split(' ')[0]}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 420, mx: 'auto' }}>
          We have your enquiry{preset?.itemTitle ? ` for ${preset.itemTitle}` : ''}. Our team will call you on{' '}
          {values.phone} shortly.
        </Typography>
        {whatsapp && (
          <Button
            href={whatsappLink(
              whatsapp,
              `Hi, I just sent an enquiry${preset?.itemTitle ? ` for ${preset.itemTitle}` : ''}.`,
            )}
            target="_blank"
            rel="noopener"
            startIcon={<WhatsAppIcon />}
            variant="outlined"
            color="secondary"
            sx={{ mt: 3 }}
          >
            Chat on WhatsApp now
          </Button>
        )}
      </Box>
    );
  }

  const gap = dense ? 1.75 : 2.25;
  const datesNeeded = serviceType !== 'GENERAL';

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <Box
        sx={{
          display: 'grid',
          gap,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: columns === 1 ? '1fr' : '1fr 1fr' },
          '& .full': { gridColumn: '1 / -1' },
        }}
      >
        {showServicePicker && (
          <TextField
            select
            className="full"
            label="I need help with"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as ServiceType)}
          >
            {serviceOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          label="Full name"
          required
          autoComplete="name"
          value={values.fullName}
          onChange={set('fullName')}
          error={!!errors.fullName}
          helperText={errors.fullName}
        />
        <TextField
          label="Phone / WhatsApp"
          required
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={set('phone')}
          error={!!errors.phone}
          helperText={errors.phone}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          error={!!errors.email}
          helperText={errors.email ?? 'Optional'}
        />
        <TextField
          label={serviceType === 'VEHICLE' ? 'Pickup city' : 'Destination'}
          value={values.destination}
          onChange={set('destination')}
          error={!!errors.destination}
          helperText={errors.destination}
        />
        {datesNeeded && (
          <>
            <TextField
              label={serviceType === 'VEHICLE' ? 'From date' : 'Travel date'}
              type="date"
              value={values.travelFrom}
              onChange={set('travelFrom')}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.travelFrom}
              helperText={errors.travelFrom}
            />
            <TextField
              label={serviceType === 'FLIGHT' || serviceType === 'PACKAGE' ? 'Return date' : 'To date'}
              type="date"
              value={values.travelTo}
              onChange={set('travelTo')}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: values.travelFrom || undefined } }}
              error={!!errors.travelTo}
              helperText={errors.travelTo ?? 'Optional'}
            />
          </>
        )}
        <TextField
          label={serviceType === 'VEHICLE' ? 'Passengers' : 'Travellers'}
          type="number"
          value={values.guests}
          onChange={set('guests')}
          slotProps={{ htmlInput: { min: 1, max: 500 } }}
          error={!!errors.guests}
          helperText={errors.guests}
          className={datesNeeded ? 'full' : undefined}
        />
        <TextField
          className="full"
          label="Anything we should know?"
          placeholder="Budget, hotel preference, special occasions…"
          multiline
          minRows={dense ? 2 : 3}
          value={values.requirements}
          onChange={set('requirements')}
          error={!!errors.requirements}
          helperText={errors.requirements}
        />
        {/* Honeypot: hidden from people, filled in by bots. */}
        <Box aria-hidden sx={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
          </label>
        </Box>
      </Box>

      {mutation.isError && Object.keys(errors).length === 0 && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorMessage(mutation.error, 'We could not send your enquiry. Please try again or call us.')}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        color="secondary"
        size="large"
        disabled={mutation.isPending}
        startIcon={mutation.isPending ? <CircularProgress size={18} color="inherit" /> : undefined}
        sx={{ mt: 2.5, width: { xs: 1, sm: 'auto' }, py: 1.4, px: 4 }}
      >
        {mutation.isPending ? 'Sending…' : submitLabel}
      </Button>
    </Box>
  );
}
