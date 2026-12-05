import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import defaultLogo from '@/assets/logo.jpg';

/**
 * The supplied logo is a wide photo with a lot of empty margin, so the default
 * file is cropped to the lettering. A logo uploaded from the admin panel is shown as-is.
 */
export default function BrandLogo({
  src,
  height = 52,
  name = 'ABI Holidays',
  to = '/',
}: {
  src?: string | null;
  height?: number;
  name?: string;
  /** Pass null to show the logo without a link (used by the page loader). */
  to?: string | null;
}) {
  const custom = !!src;
  // Lettering sits at roughly x 23%–81%, y 27%–72% of the default file (1200 × 900).
  const scale = height / (900 * 0.46);
  return (
    <Box
      {...(to === null
        ? { role: 'img', 'aria-label': name }
        : { component: RouterLink, to, 'aria-label': `${name} home` })}
      sx={{
        display: 'block',
        flexShrink: 0,
        height,
        width: custom ? 'auto' : Math.round(1200 * 0.59 * scale),
        overflow: 'hidden',
        position: 'relative',
        borderRadius: 1,
      }}
    >
      {custom ? (
        <Box component="img" src={src} alt={name} sx={{ height: 1, width: 'auto', objectFit: 'contain' }} />
      ) : (
        <Box
          component="img"
          src={defaultLogo}
          alt={name}
          sx={{
            position: 'absolute',
            maxWidth: 'none',
            width: 1200 * scale,
            height: 900 * scale,
            left: -1200 * 0.225 * scale,
            top: -900 * 0.265 * scale,
          }}
        />
      )}
    </Box>
  );
}
