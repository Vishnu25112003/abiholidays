import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import { Box, IconButton } from '@mui/material';
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { brand, motion } from '@/theme/theme';

type Props = {
  children: ReactNode;
  /** Cards visible at once on large screens. */
  perView?: 3 | 4;
  label: string;
  dark?: boolean;
};

const GAP = 24;

/**
 * A row of cards that scrolls sideways (touch, trackpad or the arrow buttons).
 * Uses native scroll snapping, so it still works without JavaScript.
 */
export default function CardCarousel({ children, perView = 4, label, dark }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const count = Children.count(children);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, count]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + GAP : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const md = perView === 4 ? `calc((100% - ${GAP * 3}px) / 4)` : `calc((100% - ${GAP * 2}px) / 3)`;
  const scrolls = !(edge.start && edge.end);

  const arrow = {
    width: 44,
    height: 44,
    border: '1.5px solid',
    borderColor: dark ? 'rgba(255,255,255,0.5)' : 'rgba(19,40,64,0.35)',
    color: dark ? '#fff' : brand.navyDark,
    transition: `background-color 200ms ${motion.easeOut}, color 200ms ${motion.easeOut}`,
    '&:hover': { bgcolor: dark ? '#fff' : brand.navyDark, color: dark ? brand.navyDark : '#fff' },
    '&.Mui-disabled': { opacity: 0.35, color: dark ? '#fff' : brand.navyDark },
  } as const;

  return (
    <Box role="region" aria-roledescription="carousel" aria-label={label}>
      <Box
        ref={track}
        onScroll={update}
        tabIndex={0}
        sx={{
          display: 'flex',
          gap: `${GAP}px`,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          // Let the cards' hover lift and shadow show without being clipped.
          py: 1.5,
          my: -1.5,
          px: 0.5,
          mx: -0.5,
          '&:focus-visible': { outlineOffset: 4 },
          '& > *': {
            flex: {
              xs: '0 0 82%',
              sm: `0 0 calc((100% - ${GAP}px) / 2)`,
              md: `0 0 ${md}`,
            },
            minWidth: 0,
            scrollSnapAlign: 'start',
          },
        }}
      >
        {children}
      </Box>
      {scrolls && (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, mt: { xs: 3.5, md: 5 } }}>
          <IconButton aria-label="Previous" onClick={() => go(-1)} disabled={edge.start} sx={arrow}>
            <WestIcon fontSize="small" />
          </IconButton>
          <IconButton aria-label="Next" onClick={() => go(1)} disabled={edge.end} sx={arrow}>
            <EastIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}
