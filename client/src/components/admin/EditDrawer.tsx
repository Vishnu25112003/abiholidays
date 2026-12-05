import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, Drawer, IconButton, Stack, Typography } from '@mui/material';
import type { FormEvent, ReactNode } from 'react';

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  saving?: boolean;
  submitLabel?: string;
  children: ReactNode;
  width?: number;
};

/** Side panel form for editing one item without leaving the list. */
export default function EditDrawer({
  open,
  title,
  onClose,
  onSubmit,
  saving,
  submitLabel = 'Save',
  children,
  width = 520,
}: Props) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: 1, sm: width } } } }}
    >
      <Box
        component="form"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit();
        }}
        sx={{ height: 1, display: 'flex', flexDirection: 'column' }}
      >
        <Stack
          direction="row"
          sx={{ px: 2.5, py: 2, alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}
        >
          <Typography component="h2" sx={{ flex: 1, fontWeight: 700, fontSize: 17 }}>
            {title}
          </Typography>
          <IconButton onClick={onClose} aria-label="Close">
            <CloseIcon />
          </IconButton>
        </Stack>
        <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>{children}</Box>
        <Stack
          direction="row"
          spacing={1}
          sx={{ px: 2.5, py: 1.5, borderTop: 1, borderColor: 'divider', justifyContent: 'flex-end' }}
        >
          <Button color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Saving…' : submitLabel}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}
