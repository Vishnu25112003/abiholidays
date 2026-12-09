import {
  Box,
  FormControlLabel,
  ListItemIcon,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { stats, whyChooseUs } from '@/api/admin';
import ImageField from '@/components/admin/ImageField';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import SettingSection from '@/components/admin/SettingSection';
import SimpleListManager from '@/components/admin/SimpleListManager';
import StringListField from '@/components/admin/StringListField';
import { useSettingForm } from '@/hooks/useSettingForm';
import type { HeadingKey, SectionKey, Stat, WhyChooseUsItem } from '@/types';
import { FeatureIcon, featureIcons } from '@/utils/icons';

const tabs = [
  ['hero', 'Hero banner'],
  ['about', 'About'],
  ['founder', 'Founder'],
  ['why', 'Why choose us'],
  ['stats', 'Stats'],
  ['mission', 'Mission & vision'],
  ['cta', 'Call to action'],
  ['headings', 'Section headings'],
  ['sections', 'Show / hide sections'],
  ['popup', 'Welcome popup'],
] as const;

export default function ContentPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') ?? 'hero';

  return (
    <>
      <PageHeader
        title="Homepage content"
        description="Edit the text and photos of every homepage section."
      />
      <Paper variant="outlined" sx={{ borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_e, v: string) => setParams({ tab: v }, { replace: true })}
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map(([k, label]) => (
            <Tab key={k} value={k} label={label} />
          ))}
        </Tabs>
      </Paper>
      <Box sx={{ maxWidth: 900 }}>
        {tab === 'hero' && <HeroForm />}
        {tab === 'about' && <AboutForm />}
        {tab === 'founder' && <FounderForm />}
        {tab === 'why' && (
          <Panel
            title="Why choose us"
            description="Feature blocks with an icon. Hidden items are not shown on the website."
          >
            <SimpleListManager<WhyChooseUsItem>
              queryKey="why-choose-us"
              api={whyChooseUs}
              itemLabel="Item"
              newItem={{ icon: 'Star', title: '', description: '', sortOrder: 0, isActive: true }}
              columns={[
                {
                  key: 'icon',
                  label: 'Icon',
                  width: 150,
                  render: (value, onChange) => (
                    <TextField
                      select
                      size="small"
                      fullWidth
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      slotProps={{ htmlInput: { 'aria-label': 'Icon' } }}
                    >
                      {Object.keys(featureIcons).map((name) => (
                        <MenuItem key={name} value={name}>
                          <ListItemIcon sx={{ minWidth: 28 }}>
                            <FeatureIcon name={name} fontSize="small" />
                          </ListItemIcon>
                          {name.replace(/([a-z])([A-Z])/g, '$1 $2')}
                        </MenuItem>
                      ))}
                    </TextField>
                  ),
                },
                { key: 'title', label: 'Title', width: 200 },
                { key: 'description', label: 'Description', multiline: true },
              ]}
            />
          </Panel>
        )}
        {tab === 'stats' && (
          <Panel
            title="Stats"
            description="Short numbers shown in the stats strip, e.g. 12+ Years Experience."
          >
            <SimpleListManager<Stat>
              queryKey="stats"
              api={stats}
              itemLabel="Stat"
              newItem={{ value: '', label: '', sortOrder: 0, isActive: true }}
              columns={[
                { key: 'value', label: 'Value', width: 140, placeholder: '12+' },
                { key: 'label', label: 'Label', placeholder: 'Years Experience' },
              ]}
            />
          </Panel>
        )}
        {tab === 'mission' && <MissionForm />}
        {tab === 'cta' && <CtaForm />}
        {tab === 'headings' && <HeadingsForm />}
        {tab === 'sections' && <SectionsForm />}
        {tab === 'popup' && <PopupForm />}
      </Box>
    </>
  );
}

function HeroForm() {
  const f = useSettingForm('hero', 'Hero banner saved');
  const v = f.value;
  return (
    <SettingSection
      title="Hero banner"
      description="The first slide of the homepage slider: this photo, title, subtitle and buttons. Every active package switched to “Hero” (with a banner image) follows as its own slide."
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
              label="Heading – solid words"
              required
              value={v.titleSolid}
              onChange={(e) => f.set('titleSolid', e.target.value)}
              helperText="e.g. Explore Dream"
              {...f.err('titleSolid')}
            />
            <TextField
              label="Heading – outlined word"
              value={v.titleOutline}
              onChange={(e) => f.set('titleOutline', e.target.value)}
              helperText="e.g. Destination"
            />
          </Box>
          <TextField
            label="Sub-heading"
            multiline
            minRows={2}
            value={v.subtitle}
            onChange={(e) => f.set('subtitle', e.target.value)}
          />
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              label="Main button text"
              required
              value={v.primaryButtonText}
              onChange={(e) => f.set('primaryButtonText', e.target.value)}
            />
            <TextField
              label="WhatsApp button text"
              value={v.secondaryButtonText}
              onChange={(e) => f.set('secondaryButtonText', e.target.value)}
              helperText="Empty hides the button"
            />
          </Box>
          <ImageField
            label="Background photo"
            value={{ url: v.backgroundImage, publicId: v.backgroundPublicId }}
            onChange={(img) =>
              f.setValue({ ...v, backgroundImage: img.url, backgroundPublicId: img.publicId })
            }
            folder="content"
            helperText="Wide landscape photo, at least 1920 px wide. A dark overlay is added automatically."
          />
        </Stack>
      )}
    </SettingSection>
  );
}

function AboutForm() {
  const f = useSettingForm('about', 'About section saved');
  const v = f.value;
  return (
    <SettingSection
      title="About"
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <TextField
            label="Title"
            required
            value={v.title}
            onChange={(e) => f.set('title', e.target.value)}
            {...f.err('title')}
          />
          <TextField
            label="Text"
            multiline
            minRows={5}
            value={v.text}
            onChange={(e) => f.set('text', e.target.value)}
            helperText="Leave a blank line between paragraphs."
          />
          <StringListField
            label="Experience points"
            value={v.points}
            onChange={(p) => f.set('points', p)}
            addLabel="Add point"
            max={20}
          />
          <ImageField
            label="Photo"
            value={{ url: v.image, publicId: v.imagePublicId }}
            onChange={(img) => f.setValue({ ...v, image: img.url, imagePublicId: img.publicId })}
            folder="content"
            aspectRatio="4 / 3"
          />
        </Stack>
      )}
    </SettingSection>
  );
}

function FounderForm() {
  const f = useSettingForm('founder', 'Founder section saved');
  const v = f.value;
  return (
    <SettingSection
      title="Founder"
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <TextField
            label="Section title"
            required
            value={v.title}
            onChange={(e) => f.set('title', e.target.value)}
          />
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField label="Name" value={v.name} onChange={(e) => f.set('name', e.target.value)} />
            <TextField
              label="Designation"
              value={v.designation}
              onChange={(e) => f.set('designation', e.target.value)}
            />
          </Box>
          <TextField
            label="Message"
            multiline
            minRows={5}
            value={v.message}
            onChange={(e) => f.set('message', e.target.value)}
          />
          <ImageField
            label="Photo"
            value={{ url: v.photo, publicId: v.photoPublicId }}
            onChange={(img) => f.setValue({ ...v, photo: img.url, photoPublicId: img.publicId })}
            folder="content"
            aspectRatio="6 / 7"
          />
        </Stack>
      )}
    </SettingSection>
  );
}

function MissionForm() {
  const f = useSettingForm('missionVision', 'Mission & vision saved');
  const v = f.value;
  return (
    <SettingSection
      title="Mission & vision"
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <TextField
            label="Mission"
            multiline
            minRows={3}
            value={v.mission}
            onChange={(e) => f.set('mission', e.target.value)}
          />
          <TextField
            label="Vision"
            multiline
            minRows={3}
            value={v.vision}
            onChange={(e) => f.set('vision', e.target.value)}
          />
        </Stack>
      )}
    </SettingSection>
  );
}

function CtaForm() {
  const f = useSettingForm('cta', 'Call to action saved');
  const v = f.value;
  return (
    <SettingSection
      title="Call to action"
      description="The “Ready to plan?” band that opens WhatsApp."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <TextField
            label="Heading"
            required
            value={v.title}
            onChange={(e) => f.set('title', e.target.value)}
          />
          <TextField
            label="Text"
            multiline
            minRows={2}
            value={v.text}
            onChange={(e) => f.set('text', e.target.value)}
          />
          <TextField
            label="Button text"
            required
            value={v.buttonText}
            onChange={(e) => f.set('buttonText', e.target.value)}
          />
        </Stack>
      )}
    </SettingSection>
  );
}

const sectionLabels: Record<SectionKey, string> = {
  hero: 'Hero banner',
  search: 'Search bar',
  groupDeparture: 'Featured group departure',
  stats: 'Stats',
  packages: 'Packages',
  tours: 'Tours',
  vehicles: 'Vehicles',
  about: 'About',
  founder: 'Founder',
  whyChooseUs: 'Why choose us',
  missionVision: 'Mission & vision',
  cta: 'Call to action',
  booking: 'Booking / enquiry form',
  currencyConverter: 'Currency converter',
};

function SectionsForm() {
  const f = useSettingForm('sections', 'Sections updated');
  const v = f.value;
  return (
    <SettingSection
      title="Show / hide sections"
      description="Switch off a section to hide it from the homepage without deleting its content."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 3 }}>
          {(Object.keys(sectionLabels) as SectionKey[]).map((k) => (
            <FormControlLabel
              key={k}
              control={<Switch checked={v[k] ?? true} onChange={(e) => f.set(k, e.target.checked)} />}
              label={<Typography sx={{ fontSize: 14 }}>{sectionLabels[k]}</Typography>}
            />
          ))}
        </Box>
      )}
    </SettingSection>
  );
}

function PopupForm() {
  const f = useSettingForm('enquiryPopup', 'Welcome popup saved');
  const v = f.value;
  return (
    <SettingSection
      title="Welcome popup"
      description="A trip request form that opens when someone visits the website. Visitors choose India or International, pick a place and send their details, or close it and browse. Requests arrive in Enquiries."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={2}>
          <FormControlLabel
            control={<Switch checked={v.enabled} onChange={(e) => f.set('enabled', e.target.checked)} />}
            label="Show the popup on the website"
          />
          <TextField
            label="Heading"
            required
            value={v.title}
            onChange={(e) => f.set('title', e.target.value)}
            {...f.err('title')}
          />
          <TextField
            label="Short text"
            multiline
            minRows={2}
            value={v.text}
            onChange={(e) => f.set('text', e.target.value)}
            {...f.err('text')}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Open after (seconds)"
              type="number"
              value={v.delaySeconds}
              onChange={(e) => f.set('delaySeconds', Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0, max: 60 } }}
              helperText="How long after the page opens. 0 = straight away."
              {...f.err('delaySeconds')}
            />
            <TextField
              label="Show again after (days)"
              type="number"
              value={v.showAgainAfterDays}
              onChange={(e) => f.set('showAgainAfterDays', Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0, max: 60 } }}
              helperText="After a visitor closes it or sends a request. 0 = every visit."
              {...f.err('showAgainAfterDays')}
            />
          </Box>
        </Stack>
      )}
    </SettingSection>
  );
}

const headingLabels: Record<HeadingKey, string> = {
  packages: 'Packages',
  tours: 'Tours',
  vehicles: 'Vehicles',
  whyChooseUs: 'Why choose us',
  booking: 'Booking / enquiry form',
  currencyConverter: 'Currency converter',
};

function HeadingsForm() {
  const f = useSettingForm('headings', 'Section headings saved');
  const v = f.value;
  return (
    <SettingSection
      title="Section headings"
      description="The heading and short introduction shown at the top of each homepage section."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={f.save}
    >
      {v && (
        <Stack spacing={3}>
          {(Object.keys(headingLabels) as HeadingKey[]).map((k) => (
            <Box key={k}>
              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 1.5 }}>{headingLabels[k]}</Typography>
              <Stack spacing={1.5}>
                <TextField
                  label="Heading"
                  required
                  value={v[k]?.title ?? ''}
                  onChange={(e) => f.set(k, { ...v[k], title: e.target.value })}
                  {...f.err(`${k}.title`)}
                />
                <TextField
                  label="Introduction"
                  multiline
                  minRows={2}
                  value={v[k]?.intro ?? ''}
                  onChange={(e) => f.set(k, { ...v[k], intro: e.target.value })}
                  {...f.err(`${k}.intro`)}
                />
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </SettingSection>
  );
}
