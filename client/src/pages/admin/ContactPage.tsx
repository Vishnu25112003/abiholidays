import LinkIcon from '@mui/icons-material/Link';
import { Box, InputAdornment, Stack, TextField } from '@mui/material';
import PageHeader from '@/components/admin/PageHeader';
import SettingSection from '@/components/admin/SettingSection';
import StringListField from '@/components/admin/StringListField';
import { useSettingForm } from '@/hooks/useSettingForm';

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact & social"
        description="Phone numbers, WhatsApp, email and office address shown across the website."
      />
      <Stack spacing={3} sx={{ maxWidth: 900 }}>
        <ContactForm />
        <SocialForm />
        <FooterForm />
      </Stack>
    </>
  );
}

function ContactForm() {
  const f = useSettingForm('contact', 'Contact details saved');
  const v = f.value;
  return (
    <SettingSection
      title="Contact details"
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2.5}>
          <TextField
            label="WhatsApp number"
            value={v.whatsapp}
            onChange={(e) => f.set('whatsapp', e.target.value)}
            helperText={
              f.err('whatsapp').helperText ??
              'With country code, e.g. +91 98765 43210. Used by every WhatsApp button.'
            }
            error={f.err('whatsapp').error}
          />
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <StringListField
              label="Phone numbers"
              value={v.phones}
              onChange={(p) => f.set('phones', p)}
              placeholder="+91 98765 43210"
              addLabel="Add phone"
              max={5}
            />
            <StringListField
              label="Email addresses"
              value={v.emails}
              onChange={(p) => f.set('emails', p)}
              placeholder="info@abiholidays.in"
              addLabel="Add email"
              max={5}
            />
          </Box>
          <TextField
            label="Office address"
            multiline
            minRows={3}
            value={v.address}
            onChange={(e) => f.set('address', e.target.value)}
          />
          <TextField
            label="Working hours"
            value={v.workingHours}
            onChange={(e) => f.set('workingHours', e.target.value)}
            placeholder="Mon – Sat: 9:30 AM – 7:00 PM"
          />
          <TextField
            label="Google Maps embed link (optional)"
            value={v.mapEmbedUrl}
            onChange={(e) => f.set('mapEmbedUrl', e.target.value)}
            helperText={
              f.err('mapEmbedUrl').helperText ??
              'Google Maps → Share → Embed a map → copy only the src="…" link.'
            }
            error={f.err('mapEmbedUrl').error}
          />
        </Stack>
      )}
    </SettingSection>
  );
}

function SocialForm() {
  const f = useSettingForm('social', 'Social links saved');
  const v = f.value;
  const fields = [
    ['facebook', 'Facebook'],
    ['instagram', 'Instagram'],
    ['youtube', 'YouTube'],
    ['linkedin', 'LinkedIn'],
    ['twitter', 'X (Twitter)'],
  ] as const;
  return (
    <SettingSection
      title="Social media"
      description="Full profile links. Empty links are hidden."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {fields.map(([k, label]) => (
            <TextField
              key={k}
              label={label}
              value={v[k]}
              onChange={(e) => f.set(k, e.target.value)}
              placeholder={`https://${k}.com/…`}
              {...f.err(k)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LinkIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          ))}
        </Box>
      )}
    </SettingSection>
  );
}

function FooterForm() {
  const f = useSettingForm('footer', 'Footer saved');
  const v = f.value;
  return (
    <SettingSection
      title="Footer"
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <TextField
            label="About text"
            multiline
            minRows={2}
            value={v.aboutText}
            onChange={(e) => f.set('aboutText', e.target.value)}
          />
          <TextField
            label="Copyright line"
            value={v.copyright}
            onChange={(e) => f.set('copyright', e.target.value)}
          />
        </Stack>
      )}
    </SettingSection>
  );
}
