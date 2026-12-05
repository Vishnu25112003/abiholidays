import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { settings } from '@/api/admin';
import { errorMessage, fieldErrors } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { SiteSettings } from '@/types';

/** Loads one website-content block into local form state and saves it back. */
export function useSettingForm<K extends keyof SiteSettings>(key: K, successMessage = 'Saved') {
  const queryClient = useQueryClient();
  const notify = useToast();
  const q = useQuery({ queryKey: ['admin', 'settings'], queryFn: settings.all });
  const [value, setValue] = useState<SiteSettings[K] | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (q.data) {
      setValue(q.data[key]);
      setDirty(false);
    }
  }, [q.data, key]);

  const save = useMutation({
    mutationFn: (v: SiteSettings[K]) => settings.update(key, v),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['public'] });
      setErrors({});
      setDirty(false);
      notify(successMessage);
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      notify(errorMessage(err), 'error');
    },
  });

  const set = <F extends keyof SiteSettings[K]>(field: F, v: SiteSettings[K][F]) => {
    setValue((cur) => (cur ? { ...cur, [field]: v } : cur));
    setDirty(true);
  };

  const err = (field: string) => (errors[field] ? { error: true, helperText: errors[field] } : {});

  return {
    value,
    set,
    setValue: (v: SiteSettings[K]) => {
      setValue(v);
      setDirty(true);
    },
    save: () => value && save.mutate(value),
    saving: save.isPending,
    dirty,
    err,
    isLoading: q.isLoading,
    error: q.error,
  };
}
