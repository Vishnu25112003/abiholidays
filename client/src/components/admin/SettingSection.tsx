import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import type { FormEvent, ReactNode } from 'react';
import { errorMessage } from '@/api/client';
import Panel from './Panel';

type Props = {
  title: string;
  description?: string;
  isLoading: boolean;
  error: unknown;
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  children: ReactNode;
};

/** Panel + form + save button for one website-content block. */
export default function SettingSection({
  title,
  description,
  isLoading,
  error,
  dirty,
  saving,
  onSave,
  children,
}: Props) {
  return (
    <Box
      component="form"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave();
      }}
    >
      <Panel title={title} description={description}>
        {error ? (
          <Alert severity="error">{errorMessage(error)}</Alert>
        ) : isLoading ? (
          <Stack spacing={1}>
            <Skeleton height={56} />
            <Skeleton height={56} />
            <Skeleton height={120} />
          </Stack>
        ) : (
          <>
            {children}
            <Stack
              direction="row"
              spacing={2}
              sx={{ mt: 3, alignItems: 'center', justifyContent: 'flex-end' }}
            >
              {dirty && (
                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                  Unsaved changes
                </Typography>
              )}
              <Button type="submit" variant="contained" disabled={saving || !dirty}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </Stack>
          </>
        )}
      </Panel>
    </Box>
  );
}
