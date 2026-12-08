import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import defaultLogo from '@/assets/logo.png';

/**
 * The site logo. The default file is a transparent PNG already trimmed to the artwork;
 * a logo uploaded from the admin panel (Site settings) replaces it.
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
  return (
    <Box
      {...(to === null
        ? { role: 'img', 'aria-label': name }
        : { component: RouterLink, to, 'aria-label': `${name} home` })}
      sx={{ display: 'block', flexShrink: 0, height, lineHeight: 0 }}
    >
      <Box
        component="img"
        src={src || defaultLogo}
        alt={name}
        sx={{ height: 1, width: 'auto', objectFit: 'contain', display: 'block' }}
      />
    </Box>
  );
}
