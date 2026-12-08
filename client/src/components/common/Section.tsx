import { Box, Container, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';
import { brand } from '@/theme/theme';
import SectionHeading from './SectionHeading';

type Props = {
  id?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  /** Shown at the right of the heading row, e.g. a "View all" link. */
  action?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'white' | 'cream' | 'navy' | 'teal';
  children: ReactNode;
  sx?: SxProps<Theme>;
  containerSx?: SxProps<Theme>;
};

const tones = {
  light: { bg: brand.creamLight, fg: brand.ink, dark: false },
  white: { bg: '#fff', fg: brand.ink, dark: false },
  cream: { bg: brand.cream, fg: brand.ink, dark: false },
  navy: { bg: brand.navyDark, fg: '#fff', dark: true },
  teal: { bg: brand.teal, fg: '#fff', dark: true },
};

/** A page section: heading in the reference format, then its content. */
export default function Section({
  id,
  eyebrow,
  title,
  intro,
  action,
  align,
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
      sx={[{ bgcolor: t.bg, color: t.fg, py: { xs: 8, md: 13 } }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Container maxWidth="lg" sx={containerSx}>
        {(title || action) && (
          <SectionHeading
            id={id ? `${id}-title` : undefined}
            eyebrow={eyebrow}
            title={title}
            intro={intro}
            action={action}
            align={align}
            dark={t.dark}
          />
        )}
        {children}
      </Container>
    </Box>
  );
}
