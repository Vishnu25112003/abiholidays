import { Box, Container, Typography, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { brand } from '@/theme/theme';

type Props = {
  id?: string;
  title?: ReactNode;
  intro?: ReactNode;
  /** Shown at the right of the heading row, e.g. a "View all" link. */
  action?: ReactNode;
  tone?: 'light' | 'white' | 'navy' | 'teal';
  children: ReactNode;
  sx?: SxProps<Theme>;
  containerSx?: SxProps<Theme>;
};

const tones = {
  light: { bg: brand.offWhite, fg: brand.ink, heading: brand.navy, intro: brand.muted },
  white: { bg: '#fff', fg: brand.ink, heading: brand.navy, intro: brand.muted },
  navy: { bg: brand.navy, fg: '#fff', heading: '#fff', intro: 'rgba(255,255,255,0.78)' },
  teal: { bg: brand.teal, fg: '#fff', heading: '#fff', intro: 'rgba(255,255,255,0.85)' },
};

export default function Section({
  id,
  title,
  intro,
  action,
  tone = 'light',
  children,
  sx,
  containerSx,
}: Props) {
  const t = tones[tone];
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={id && title ? `${id}-title` : undefined}
      sx={[{ bgcolor: t.bg, color: t.fg, py: { xs: 7, md: 11 } }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Container maxWidth="lg" sx={containerSx}>
        {(title || action) && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 2,
              mb: { xs: 4, md: 6 },
            }}
          >
            <Box sx={{ maxWidth: 680 }}>
              {title && (
                <Typography
                  id={id ? `${id}-title` : undefined}
                  variant="h2"
                  sx={{ color: t.heading, fontSize: { xs: 30, sm: 38, md: 46 }, textWrap: 'balance' }}
                >
                  {title}
                </Typography>
              )}
              {intro && (
                <Typography sx={{ mt: 1.75, color: t.intro, fontSize: { xs: 16, md: 17 }, maxWidth: '60ch' }}>
                  {intro}
                </Typography>
              )}
            </Box>
            {action}
          </Box>
        )}
        {children}
      </Container>
    </Box>
  );
}
