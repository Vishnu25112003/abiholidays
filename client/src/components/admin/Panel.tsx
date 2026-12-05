import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type Props = {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  noPadding?: boolean;
};

/** White content block used across admin pages. */
export default function Panel({ title, description, action, children, noPadding }: Props) {
  return (
    <Paper variant="outlined" sx={{ borderColor: 'divider', overflow: 'hidden' }}>
      {(title || action) && (
        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Box>
            {title && (
              <Typography component="h2" sx={{ fontSize: 16, fontWeight: 700 }}>
                {title}
              </Typography>
            )}
            {description && (
              <Typography color="text.secondary" sx={{ fontSize: 13, mt: 0.25 }}>
                {description}
              </Typography>
            )}
          </Box>
          {action}
        </Box>
      )}
      <Box sx={noPadding ? undefined : { p: 2.5 }}>{children}</Box>
    </Paper>
  );
}
