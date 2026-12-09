import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import defaultLogo from '@/assets/logo.png';
import lightLogo from '@/assets/logo-light.png';

/**
 * The site logo: a transparent PNG trimmed to the artwork, with no box behind it.
 * `onDark` picks the variant whose "HOLIDAYS" line is cream, for navy backgrounds.
 * A logo uploaded from the admin panel (Site settings) replaces both.
 */
export default function BrandLogo({
  src,
  height = 52,
  name = 'ABI Holidays',
  to = '/',
  onDark = false,
}: {
  src?: string | null;
  height?: number;
  name?: string;
  /** Pass null to show the logo without a link (used by the page loader). */
  to?: string | null;
  /** On a dark background: uses the version with "HOLIDAYS" in cream instead of navy. */
  onDark?: boolean;
}) {
  return (
    <Box
      {...(to === null
        ? { role: 'img', 'aria-label': name }
        : { component: RouterLink, to, 'aria-label': `${name} home` })}
      sx={{ display: 'block', flexShrink: 0, height, lineHeight: 0 }}
    >
      <Box
        component="img"
        src={src || (onDark ? lightLogo : defaultLogo)}
        alt={name}
        sx={{ height: 1, width: 'auto', objectFit: 'contain', display: 'block' }}
      />
    </Box>
  );
}
