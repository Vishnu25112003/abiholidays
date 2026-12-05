import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { auth } from '@/api/admin';
import { errorMessage } from '@/api/client';
import PageHeader from '@/components/admin/PageHeader';
import Panel from '@/components/admin/Panel';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function ProfilePage() {
  const { admin } = useAuth();
  const queryClient = useQueryClient();
  const notify = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmNext, setConfirmNext] = useState('');
  const [pwError, setPwError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(admin?.name ?? '');
    setEmail(admin?.email ?? '');
  }, [admin]);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await auth.updateProfile({ name, email });
      queryClient.setQueryData(['admin', 'me'], updated);
      notify('Profile saved');
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (next.length < 8) return setPwError('The new password needs at least 8 characters.');
    if (next !== confirmNext) return setPwError('The two new passwords do not match.');
    setBusy(true);
    try {
      await auth.changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirmNext('');
      notify('Password changed');
    } catch (err) {
      setPwError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile & password" />
      <Stack spacing={3} sx={{ maxWidth: 560 }}>
        <Box component="form" onSubmit={saveProfile}>
          <Panel title="Profile">
            <Stack spacing={2}>
              <TextField label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <TextField
                label="Login email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Box sx={{ textAlign: 'right' }}>
                <Button type="submit" variant="contained" disabled={busy}>
                  Save profile
                </Button>
              </Box>
            </Stack>
          </Panel>
        </Box>
        <Box component="form" onSubmit={changePassword}>
          <Panel title="Change password">
            <Stack spacing={2}>
              {pwError && <Alert severity="error">{pwError}</Alert>}
              <TextField
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
              <TextField
                label="New password"
                type="password"
                autoComplete="new-password"
                required
                value={next}
                onChange={(e) => setNext(e.target.value)}
                helperText="At least 8 characters"
              />
              <TextField
                label="Repeat new password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmNext}
                onChange={(e) => setConfirmNext(e.target.value)}
              />
              <Box sx={{ textAlign: 'right' }}>
                <Button type="submit" variant="contained" disabled={busy}>
                  Change password
                </Button>
              </Box>
            </Stack>
          </Panel>
        </Box>
      </Stack>
    </>
  );
}
