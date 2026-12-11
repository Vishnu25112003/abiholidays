import EastIcon from '@mui/icons-material/East';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Button, Collapse, Container, Typography } from '@mui/material';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Eyebrow } from '@/components/common/SectionHeading';
import { packageCountLabel } from '@/components/destinations/DestinationCard';
import { useDestinations } from '@/hooks/usePublicData';
import { brand, fonts, labelSx, motion } from '@/theme/theme';
import type { Destination } from '@/types';

const groups = [
  { key: 'india', title: 'Indian destinations', all: 'All of India', category: 'india' },
  { key: 'international', title: 'International destinations', all: 'All international', category: 'international' },
] as const;

function MenuItemLink({ d, onPick }: { d: Destination; onPick: () => void }) {
  return (
    <Box
      component={RouterLink}
      to={`/destinations/${d.slug}`}
      onClick={onPick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 0.75,
        mx: -0.75,
        borderRadius: '6px',
        color: brand.navyDark,
        textDecoration: 'none',
        transition: `background-color 180ms ${motion.easeOut}`,
        '&:hover, &:focus-visible': { bgcolor: brand.creamLight },
        '&:hover .menu-name, &:focus-visible .menu-name': { color: brand.goldDark },
      }}
    >
      <Box
        sx={{
          width: 52,
          height: 52,
          flexShrink: 0,
          borderRadius: '4px',
          overflow: 'hidden',
          bgcolor: brand.navy,
        }}
      >
        {d.image && (
          <Box component="img" src={d.image} alt="" loading="lazy" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
        )}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          className="menu-name"
          sx={{
            fontFamily: fonts.display,
            fontWeight: 600,
            fontSize: 15,
            lineHeight: 1.25,
            transition: `color 180ms ${motion.easeOut}`,
          }}
        >
          {d.name}
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: brand.muted, lineHeight: 1.4 }}>
          {d.region ? `${d.region} · ` : ''}
          {packageCountLabel(d.packageCount)}
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * "Destinations" in the main bar. Opens a two-column panel on hover, click or keyboard:
 * Indian destinations on the left, international on the right.
 */
export function DestinationsMegaMenu({ light }: { light: boolean }) {
  const lists = useDestinations();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const { pathname } = useLocation();
  const active = pathname.startsWith('/destinations');

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    if (!open) hoverOpenedAt.current = Date.now();
    setOpen(true);
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };
  const close = (focusButton = false) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      close(true);
    }
    if (e.key === 'ArrowDown' && e.target === buttonRef.current) {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('a')?.focus());
    }
  };

  const shown = { india: lists.india.filter((d) => d.showInMenu), international: lists.international.filter((d) => d.showInMenu) };

  return (
    <Box
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      sx={{ position: 'static' }}
    >
      <Button
        ref={buttonRef}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        // A click right after hover-open keeps it open instead of toggling it shut.
        onClick={() => setOpen((o) => (o && Date.now() - hoverOpenedAt.current < 500 ? true : !o))}
        endIcon={
          <ExpandMoreIcon
            sx={{ fontSize: '18px !important', transition: `transform 200ms ${motion.easeOut}`, transform: open ? 'rotate(180deg)' : 'none' }}
          />
        }
        sx={navButtonSx(light, active || open)}
      >
        Destinations
      </Button>

      <Box
        ref={panelRef}
        id={panelId}
        role="region"
        aria-label="Destinations"
        hidden={!open}
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '100%',
          pt: 1,
          zIndex: 1,
          '@keyframes menuIn': {
            from: { opacity: 0, transform: 'translateY(-8px)' },
            to: { opacity: 1, transform: 'none' },
          },
          animation: `menuIn 260ms ${motion.easeOut}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              bgcolor: '#fff',
              color: brand.ink,
              borderRadius: '8px',
              boxShadow: '0 30px 60px -30px rgba(14,31,51,0.55), 0 2px 6px rgba(14,31,51,0.08)',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                '& > div + div': { borderLeft: `1px solid ${brand.cream}` },
              }}
            >
              {groups.map((g) => (
                <Box key={g.key} sx={{ p: 3.5 }}>
                  <Eyebrow>{g.title}</Eyebrow>
                  <Box
                    component="ul"
                    sx={{ listStyle: 'none', p: 0, m: 0, mt: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 2, rowGap: 0.75 }}
                  >
                    {shown[g.key].map((d) => (
                      <li key={d.id}>
                        <MenuItemLink d={d} onPick={() => close()} />
                      </li>
                    ))}
                  </Box>
                  {shown[g.key].length === 0 && (
                    <Typography sx={{ mt: 2, color: brand.muted, fontSize: 14 }}>Coming soon.</Typography>
                  )}
                  <Button
                    component={RouterLink}
                    to={`/destinations?category=${g.category}`}
                    onClick={() => close()}
                    endIcon={<EastIcon />}
                    size="small"
                    sx={{ mt: 2.5, ml: -1.5, color: brand.goldDark }}
                  >
                    {g.all}
                  </Button>
                </Box>
              ))}
            </Box>
            <Box
              sx={{
                bgcolor: brand.navyDark,
                color: '#fff',
                px: 3.5,
                py: 1.75,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Typography sx={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>
                Not sure where to go? Every trip can be planned around your dates and budget.
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button component={RouterLink} to="/packages" onClick={() => close()} size="small" sx={{ color: '#fff' }}>
                  All packages
                </Button>
                <Button
                  component={RouterLink}
                  to="/destinations"
                  onClick={() => close()}
                  size="small"
                  variant="contained"
                  color="warning"
                >
                  All destinations
                </Button>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

export const navButtonSx = (light: boolean, active = false) => {
  const accent = light ? brand.goldLight : brand.goldDark;
  return {
    color: light ? '#fff' : brand.navyDark,
    fontSize: 12.5,
    letterSpacing: '0.12em',
    px: 1.5,
    py: 1,
    borderRadius: 0,
    position: 'relative',
    transition: `color 200ms ${motion.easeOut}`,
    // Gold underline that grows from the centre on hover / focus and stays on the current page.
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 12,
      right: 12,
      bottom: 4,
      height: '2px',
      borderRadius: 2,
      bgcolor: accent,
      transform: active ? 'scaleX(1)' : 'scaleX(0)',
      transformOrigin: 'center',
      transition: `transform 260ms ${motion.easeOut}`,
    },
    ...(active && { color: accent }),
    '&:hover, &.Mui-focusVisible': {
      bgcolor: 'transparent',
      color: accent,
      '&::after': { transform: 'scaleX(1)' },
    },
    '@media (prefers-reduced-motion: reduce)': { '&::after': { transition: 'none' } },
  } as const;
};

/** Destinations in the mobile drawer: two groups that open and close. */
export function DestinationsDrawerGroups({ onPick }: { onPick: () => void }) {
  const lists = useDestinations();
  const [openKey, setOpenKey] = useState<'india' | 'international' | null>(null);
  return (
    <Box>
      <Typography sx={{ ...labelSx, color: brand.goldLight, px: 1, pt: 1, pb: 0.5 }}>Destinations</Typography>
      {groups.map((g) => {
        const list = lists[g.key];
        const isOpen = openKey === g.key;
        return (
          <Box key={g.key}>
            <Button
              onClick={() => setOpenKey(isOpen ? null : g.key)}
              aria-expanded={isOpen}
              endIcon={<ExpandMoreIcon sx={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }} />}
              sx={{ width: 1, justifyContent: 'space-between', color: '#fff', fontSize: 15, letterSpacing: '0.06em', py: 1.25, px: 1 }}
            >
              {g.title.replace(' destinations', '')}
              <Box component="span" sx={{ ml: 'auto', mr: 1, color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
                {list.length}
              </Box>
            </Button>
            <Collapse in={isOpen} unmountOnExit>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, pl: 1, pb: 1 }}>
                {list.map((d) => (
                  <li key={d.id}>
                    <Box
                      component={RouterLink}
                      to={`/destinations/${d.slug}`}
                      onClick={onPick}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        py: 0.9,
                        color: 'rgba(255,255,255,0.9)',
                        textDecoration: 'none',
                        fontSize: 15,
                        '&:hover': { color: brand.goldLight },
                      }}
                    >
                      {d.image && (
                        <Box component="img" src={d.image} alt="" loading="lazy" sx={{ width: 36, height: 36, objectFit: 'cover', borderRadius: '4px' }} />
                      )}
                      {d.name}
                    </Box>
                  </li>
                ))}
                <li>
                  <Box
                    component={RouterLink}
                    to={`/destinations?category=${g.category}`}
                    onClick={onPick}
                    sx={{ display: 'inline-block', py: 1, color: brand.goldLight, fontSize: 14, fontWeight: 600 }}
                  >
                    {g.all} →
                  </Box>
                </li>
              </Box>
            </Collapse>
          </Box>
        );
      })}
    </Box>
  );
}
