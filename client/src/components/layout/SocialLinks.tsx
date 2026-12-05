import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import XIcon from '@mui/icons-material/X';
import YouTubeIcon from '@mui/icons-material/YouTube';
import { Box, IconButton } from '@mui/material';
import type { SiteSettings } from '@/types';

const items = [
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'youtube', label: 'YouTube', Icon: YouTubeIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon },
  { key: 'twitter', label: 'X', Icon: XIcon },
] as const;

/** Only the networks the admin filled in are shown. */
export default function SocialLinks({
  social,
  direction = 'row',
  color = '#fff',
  size = 'small',
}: {
  social: SiteSettings['social'];
  direction?: 'row' | 'column';
  color?: string;
  size?: 'small' | 'medium';
}) {
  const links = items.filter((i) => social[i.key]);
  if (!links.length) return null;
  return (
    <Box
      component="ul"
      sx={{ display: 'flex', flexDirection: direction, gap: 0.5, listStyle: 'none', m: 0, p: 0 }}
    >
      {links.map(({ key, label, Icon }) => (
        <li key={key}>
          <IconButton
            component="a"
            href={social[key]}
            target="_blank"
            rel="noopener"
            aria-label={label}
            size={size}
            sx={{ color, opacity: 0.85, '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            <Icon fontSize={size === 'small' ? 'small' : 'medium'} />
          </IconButton>
        </li>
      ))}
    </Box>
  );
}
