import { Box, Breadcrumbs, Link, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  crumbs?: { label: string; to: string }[];
};

export default function PageHeader({ title, description, actions, crumbs }: Props) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: 3, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}
    >
      <Box sx={{ minWidth: 0 }}>
        {crumbs && (
          <Breadcrumbs sx={{ mb: 0.5, fontSize: 13 }}>
            {crumbs.map((c) => (
              <Link key={c.to} component={RouterLink} to={c.to} underline="hover" color="text.secondary">
                {c.label}
              </Link>
            ))}
            <Typography sx={{ fontSize: 13 }} color="text.primary">
              {title}
            </Typography>
          </Breadcrumbs>
        )}
        <Typography component="h1" sx={{ fontSize: 24, fontWeight: 700, lineHeight: 1.25 }}>
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: 14, maxWidth: '70ch' }}>
            {description}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          {actions}
        </Stack>
      )}
    </Stack>
  );
}
