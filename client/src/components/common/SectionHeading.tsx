import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { brand, labelSx } from '@/theme/theme';

type Props = {
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Shown at the right of the heading block on wide screens, e.g. "All packages". */
  action?: ReactNode;
  align?: 'left' | 'center';
  /** Light text for dark grounds. */
  dark?: boolean;
  /** h1 on page heroes, h2 everywhere else. */
  level?: 'h1' | 'h2';
  size?: 'lg' | 'md';
  sx?: SxProps<Theme>;
};

/** Small gold rule and label, then a large uppercase heading, as in the client's reference design. */
export function Eyebrow({ children, dark, center }: { children: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <Box
      sx={{
        ...labelSx,
        display: 'flex',
        alignItems: 'center',
        justifyContent: center ? 'center' : 'flex-start',
        gap: 1.5,
        color: dark ? brand.goldLight : brand.goldDark,
        '&::before': { content: '""', width: 36, height: 2, bgcolor: brand.gold, flexShrink: 0 },
      }}
    >
      {children}
    </Box>
  );
}

export default function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  action,
  align = 'left',
  dark,
  level = 'h2',
  size = 'lg',
  sx,
}: Props) {
  const center = align === 'center';
  return (
    <Box
      sx={[
        {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: center ? 'center' : 'space-between',
          gap: { xs: 2.5, md: 4 },
          mb: { xs: 4, md: 6 },
          textAlign: center ? 'center' : 'left',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={{ maxWidth: center ? 820 : 640, mx: center ? 'auto' : 0 }}>
        {eyebrow && <Eyebrow dark={dark} center={center}>{eyebrow}</Eyebrow>}
        <Typography
          id={id}
          variant={level}
          sx={{
            mt: eyebrow ? 2 : 0,
            color: dark ? '#fff' : brand.navyDark,
            fontSize:
              size === 'lg'
                ? { xs: 34, sm: 44, md: 56 }
                : { xs: 28, sm: 34, md: 42 },
            textWrap: 'balance',
          }}
        >
          {title}
        </Typography>
        {intro && (
          <Typography
            sx={{
              mt: 2,
              color: dark ? 'rgba(255,255,255,0.82)' : brand.muted,
              fontSize: { xs: 16, md: 17 },
              maxWidth: '58ch',
              mx: center ? 'auto' : 0,
            }}
          >
            {intro}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}
