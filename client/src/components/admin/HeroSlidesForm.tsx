import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { packages as packagesApi } from '@/api/admin';
import { errorMessage } from '@/api/client';
import ImageField from '@/components/admin/ImageField';
import SettingSection from '@/components/admin/SettingSection';
import { useToast } from '@/context/ToastContext';
import { useSettingForm } from '@/hooks/useSettingForm';
import type { HeroSlide, PackageAdminRow } from '@/types';

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 12)
    : `s${Date.now().toString(36)}`;

const blankSlide = (): HeroSlide => ({
  id: newId(),
  image: '',
  imagePublicId: null,
  eyebrow: '',
  title: '',
  highlight: '',
  text: '',
  buttonText: '',
  buttonLink: '',
  active: true,
});

function Block({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{title}</Typography>
      {description && (
        <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.5, mb: 2, maxWidth: '72ch' }}>
          {description}
        </Typography>
      )}
      {children}
    </Box>
  );
}

function Thumb({ src }: { src?: string | null }) {
  return (
    <Box
      sx={{
        width: 112,
        height: 64,
        flexShrink: 0,
        borderRadius: 1,
        overflow: 'hidden',
        bgcolor: 'action.hover',
        display: 'grid',
        placeItems: 'center',
        color: 'text.disabled',
      }}
    >
      {src ? (
        <Box component="img" src={src} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
      ) : (
        <ImageOutlinedIcon />
      )}
    </Box>
  );
}

/** Admin → Homepage content → Hero banner: every slide of the homepage slider in one place. */
export default function HeroSlidesForm() {
  const f = useSettingForm('hero', 'Hero slider saved');
  const v = f.value;
  const [open, setOpen] = useState<string | null>(null);
  const [migrated, setMigrated] = useState(false);

  // Older setup: a single background photo. Move it into the slide list once.
  useEffect(() => {
    if (v && !migrated && (v.slides ?? []).length === 0 && v.backgroundImage) {
      setMigrated(true);
      f.setValue({
        ...v,
        slides: [{ ...blankSlide(), image: v.backgroundImage, imagePublicId: v.backgroundPublicId }],
        backgroundImage: null,
        backgroundPublicId: null,
      });
    }
  }, [v, migrated, f]);

  const slides = v?.slides ?? [];
  const setSlides = (next: HeroSlide[]) => v && f.setValue({ ...v, slides: next });
  const update = (id: string, patch: Partial<HeroSlide>) =>
    setSlides(slides.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const move = (i: number, dir: -1 | 1) => {
    const next = [...slides];
    const [item] = next.splice(i, 1);
    next.splice(i + dir, 0, item);
    setSlides(next);
  };
  const add = () => {
    const s = blankSlide();
    setSlides([...slides, s]);
    setOpen(s.id);
  };
  const missingPhoto = slides.some((s) => !s.image);

  return (
    <SettingSection
      title="Hero slider"
      description="Everything the homepage slider shows: your photo slides first, then (if switched on) the packages marked “Hero”. Changes to photo slides and slider settings go live when you press Save."
      isLoading={f.isLoading}
      error={f.error}
      dirty={f.dirty}
      saving={f.saving}
      onSave={() => {
        if (missingPhoto) return;
        f.save();
      }}
    >
      {v && (
        <Stack spacing={4} divider={<Divider flexItem />}>
          {migrated && (
            <Alert severity="info">
              Your previous background photo is now the first slide below. Press Save to keep it this way.
            </Alert>
          )}

          <Block
            title={`Photo slides (${slides.filter((s) => s.active).length} showing)`}
            description="Upload as many photos as you like and set their order. Leave a slide's text empty to use the default text further down. Switch a slide off to hide it without deleting it."
          >
            <Stack spacing={1.5}>
              {slides.length === 0 && (
                <Typography sx={{ fontSize: 14, color: 'text.secondary', py: 1 }}>
                  No photo slides yet.
                </Typography>
              )}
              {slides.map((s, i) => {
                const expanded = open === s.id;
                return (
                  <Box
                    key={s.id}
                    sx={{
                      border: 1,
                      borderColor: expanded ? 'primary.main' : 'divider',
                      borderRadius: 1.5,
                      p: 1.5,
                      opacity: s.active ? 1 : 0.6,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                      <Typography sx={{ width: 22, fontWeight: 700, color: 'text.secondary', textAlign: 'center' }}>
                        {i + 1}
                      </Typography>
                      <Thumb src={s.image} />
                      <Box sx={{ flex: 1, minWidth: 160 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 14.5 }} noWrap>
                          {s.title || `${v.titleSolid} ${v.titleOutline}`.trim()}
                          {!s.title && (
                            <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                              {' '}
                              (default text)
                            </Box>
                          )}
                        </Typography>
                        <Typography sx={{ fontSize: 13, color: 'text.secondary' }} noWrap>
                          Button: {s.buttonText || v.primaryButtonText} → {s.buttonLink || '/#booking'}
                        </Typography>
                        {!s.image && <Chip size="small" color="error" label="Add a photo" sx={{ mt: 0.5 }} />}
                      </Box>
                      <Tooltip title={s.active ? 'Showing – click to hide' : 'Hidden – click to show'}>
                        <Switch
                          checked={s.active}
                          onChange={(e) => update(s.id, { active: e.target.checked })}
                          slotProps={{ input: { 'aria-label': `Show slide ${i + 1}` } }}
                        />
                      </Tooltip>
                      <IconButton size="small" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowUpwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Move down"
                        disabled={i === slides.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowDownwardIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={expanded ? 'Close' : 'Edit slide'}
                        onClick={() => setOpen(expanded ? null : s.id)}
                      >
                        {expanded ? <ExpandLessIcon fontSize="small" /> : <EditOutlinedIcon fontSize="small" />}
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Delete slide"
                        onClick={() => {
                          if (window.confirm(`Delete slide ${i + 1}? Its photo is removed when you save.`)) {
                            setSlides(slides.filter((x) => x.id !== s.id));
                          }
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    {expanded && (
                      <Box
                        sx={{
                          display: 'grid',
                          gap: 2,
                          mt: 2,
                          gridTemplateColumns: { xs: '1fr', md: '320px 1fr' },
                          alignItems: 'start',
                        }}
                      >
                        <ImageField
                          label="Photo"
                          value={{ url: s.image || null, publicId: s.imagePublicId }}
                          onChange={(img) => update(s.id, { image: img.url ?? '', imagePublicId: img.publicId })}
                          folder="content"
                          helperText="Wide landscape photo, at least 1920 px wide. A dark overlay is added automatically."
                        />
                        <Stack spacing={1.5}>
                          <TextField
                            size="small"
                            label="Small line above the title"
                            placeholder="e.g. Kerala · South India"
                            value={s.eyebrow}
                            onChange={(e) => update(s.id, { eyebrow: e.target.value })}
                          />
                          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                            <TextField
                              size="small"
                              label="Title"
                              placeholder={v.titleSolid}
                              value={s.title}
                              onChange={(e) => update(s.id, { title: e.target.value })}
                            />
                            <TextField
                              size="small"
                              label="Second line (gold)"
                              placeholder={v.titleOutline}
                              value={s.highlight}
                              onChange={(e) => update(s.id, { highlight: e.target.value })}
                            />
                          </Box>
                          <TextField
                            size="small"
                            label="Text"
                            placeholder={v.subtitle}
                            multiline
                            minRows={2}
                            value={s.text}
                            onChange={(e) => update(s.id, { text: e.target.value })}
                          />
                          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                            <TextField
                              size="small"
                              label="Button text"
                              placeholder={v.primaryButtonText}
                              value={s.buttonText}
                              onChange={(e) => update(s.id, { buttonText: e.target.value })}
                            />
                            <TextField
                              size="small"
                              label="Button link"
                              placeholder="/#booking"
                              value={s.buttonLink}
                              onChange={(e) => update(s.id, { buttonLink: e.target.value })}
                              helperText="e.g. /destinations/kerala or /packages"
                            />
                          </Box>
                        </Stack>
                      </Box>
                    )}
                  </Box>
                );
              })}
              <Box>
                <Button startIcon={<AddIcon />} variant="outlined" onClick={add}>
                  Add photo slide
                </Button>
              </Box>
              {missingPhoto && (
                <Alert severity="warning">Every slide needs a photo before you can save. Add one or delete the slide.</Alert>
              )}
            </Stack>
          </Block>

          <HeroPackages include={v.includePackages} onInclude={(on) => f.set('includePackages', on)} />

          <Block
            title="Slider settings"
            description="How many slides the homepage shows in total (photo slides first, then packages) and how long each one stays."
          >
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, maxWidth: 560 }}>
              <TextField
                select
                label="Number of slides"
                value={v.maxSlides}
                onChange={(e) => f.set('maxSlides', Number(e.target.value))}
                {...f.err('maxSlides')}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <MenuItem key={n} value={n}>
                    {n} {n === 1 ? 'slide (no sliding)' : 'slides'}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Each slide shows for"
                value={v.intervalSeconds}
                onChange={(e) => f.set('intervalSeconds', Number(e.target.value))}
                {...f.err('intervalSeconds')}
              >
                {[4, 5, 6, 7, 8, 10, 12, 15].map((n) => (
                  <MenuItem key={n} value={n}>
                    {n} seconds
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Block>

          <Block
            title="Default text"
            description="Used by any photo slide whose own text is empty."
          >
            <Stack spacing={2}>
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                <TextField
                  label="Title"
                  required
                  value={v.titleSolid}
                  onChange={(e) => f.set('titleSolid', e.target.value)}
                  {...f.err('titleSolid')}
                />
                <TextField
                  label="Second line (gold)"
                  value={v.titleOutline}
                  onChange={(e) => f.set('titleOutline', e.target.value)}
                />
              </Box>
              <TextField
                label="Text"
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
                  {...f.err('primaryButtonText')}
                />
                <TextField
                  label="WhatsApp button text"
                  value={v.secondaryButtonText}
                  onChange={(e) => f.set('secondaryButtonText', e.target.value)}
                  helperText="Empty hides the WhatsApp button"
                />
              </Box>
            </Stack>
          </Block>
        </Stack>
      )}
    </SettingSection>
  );
}

/** Packages marked "Hero": add or remove them here; this saves straight away. */
function HeroPackages({ include, onInclude }: { include: boolean; onInclude: (on: boolean) => void }) {
  const qc = useQueryClient();
  const notify = useToast();
  const q = useQuery({ queryKey: ['admin', 'packages', ''], queryFn: () => packagesApi.list() });
  const toggle = useMutation({
    mutationFn: ({ id, on }: { id: number; on: boolean }) => packagesApi.patch(id, { showInHero: on }),
    onSuccess: (_d, { on }) => {
      qc.invalidateQueries({ queryKey: ['admin', 'packages'] });
      qc.invalidateQueries({ queryKey: ['public'] });
      notify(on ? 'Package added to the slider' : 'Package removed from the slider');
    },
    onError: (err) => notify(errorMessage(err), 'error'),
  });
  const all = [...(q.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const inHero = all.filter((p) => p.showInHero);
  const addable = all.filter((p) => !p.showInHero && p.isActive && p.bannerImage);
  const why = (p: PackageAdminRow) =>
    !p.isActive ? 'Hidden from the website' : !p.bannerImage ? 'No banner image' : null;

  return (
    <Block
      title={`Package slides (${include ? inHero.filter((p) => !why(p)).length : 0} showing)`}
      description={
        <>
          Packages switched to “Hero” appear after your photo slides, using their banner image, title and price. Adding
          or removing a package here saves straight away. Their order follows the package order in{' '}
          <RouterLink to="/admin/packages">Packages</RouterLink>.
        </>
      }
    >
      <FormControlLabel
        control={<Switch checked={include} onChange={(e) => onInclude(e.target.checked)} />}
        label="Show packages in the slider (press Save to apply)"
        sx={{ mb: 1.5 }}
      />
      <Stack spacing={1.25} sx={{ opacity: include ? 1 : 0.55 }}>
        {q.isLoading && <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Loading packages…</Typography>}
        {!q.isLoading && inHero.length === 0 && (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>No packages in the slider.</Typography>
        )}
        {inHero.map((p) => (
          <Box
            key={p.id}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, border: 1, borderColor: 'divider', borderRadius: 1.5, p: 1.25 }}
          >
            <Thumb src={p.bannerImage} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14.5 }} noWrap>
                {p.title}
              </Typography>
              {why(p) && <Chip size="small" color="warning" label={`Not shown: ${why(p)}`} sx={{ mt: 0.5 }} />}
            </Box>
            <Button
              size="small"
              color="error"
              disabled={toggle.isPending}
              onClick={() => toggle.mutate({ id: p.id, on: false })}
            >
              Remove
            </Button>
          </Box>
        ))}
        {addable.length > 0 && (
          <TextField
            select
            size="small"
            label="Add a package to the slider"
            value=""
            onChange={(e) => toggle.mutate({ id: Number(e.target.value), on: true })}
            sx={{ maxWidth: 420 }}
            disabled={toggle.isPending}
          >
            {addable.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.title}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>
    </Block>
  );
}
