import { Box, Stack, TextField } from '@mui/material';
import ImageField from '@/components/admin/ImageField';
import PageHeader from '@/components/admin/PageHeader';
import SettingSection from '@/components/admin/SettingSection';
import { useSettingForm } from '@/hooks/useSettingForm';

export default function SiteSettingsPage() {
  const f = useSettingForm('general', 'Site settings saved');
  const v = f.value;
  return (
    <>
      <PageHeader
        title="Site settings"
        description="Company name, logo and the default text search engines show."
      />
      <Box sx={{ maxWidth: 900 }}>
        <SettingSection
          title="General"
          isLoading={f.isLoading}
          error={f.error}
          dirty={f.dirty}
          saving={f.saving}
          onSave={f.save}
        >
          {v && (
            <Stack spacing={2}>
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                <TextField
                  label="Company name"
                  required
                  value={v.siteName}
                  onChange={(e) => f.set('siteName', e.target.value)}
                  {...f.err('siteName')}
                />
                <TextField
                  label="Tagline"
                  value={v.tagline}
                  onChange={(e) => f.set('tagline', e.target.value)}
                />
              </Box>
              <TextField
                label="Default page title (Google)"
                value={v.metaTitle}
                onChange={(e) => f.set('metaTitle', e.target.value)}
                helperText={`${v.metaTitle.length}/60 characters recommended`}
              />
              <TextField
                label="Default description (Google)"
                multiline
                minRows={2}
                value={v.metaDescription}
                onChange={(e) => f.set('metaDescription', e.target.value)}
                helperText={`${v.metaDescription.length}/160 characters recommended`}
              />
              <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                <ImageField
                  label="Logo (optional – replaces the built-in logo)"
                  value={{ url: v.logo, publicId: v.logoPublicId ?? null }}
                  onChange={(img) => f.setValue({ ...v, logo: img.url, logoPublicId: img.publicId })}
                  folder="general"
                  aspectRatio="4 / 3"
                />
                <ImageField
                  label="Browser icon (favicon)"
                  value={{ url: v.favicon, publicId: v.faviconPublicId ?? null }}
                  onChange={(img) => f.setValue({ ...v, favicon: img.url, faviconPublicId: img.publicId })}
                  folder="general"
                  aspectRatio="1 / 1"
                  helperText="Square PNG, 512 × 512 px."
                />
              </Box>
            </Stack>
          )}
        </SettingSection>
      </Box>
    </>
  );
}
