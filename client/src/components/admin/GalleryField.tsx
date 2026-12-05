import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import LinkIcon from '@mui/icons-material/Link';
import { Box, Button, CircularProgress, IconButton, Stack, TextField, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { uploadImages, type UploadFolder } from '@/api/admin';
import { errorMessage } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { ImageInput } from '@/types';

type Props = {
  label: string;
  value: ImageInput[];
  onChange: (value: ImageInput[]) => void;
  folder: UploadFolder;
  max?: number;
};

/** Multiple images with upload, URL add, reorder and remove. The first image is the cover. */
export default function GalleryField({ label, value, onChange, folder, max = 20 }: Props) {
  const notify = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, max - value.length);
    setUploading(true);
    try {
      const uploaded = await uploadImages(list, folder);
      onChange([...value, ...uploaded.map((u) => ({ url: u.url, publicId: u.publicId, alt: '' }))]);
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const addUrl = () => {
    if (!/^https?:\/\//.test(url)) return notify('Enter a full image URL starting with http', 'warning');
    onChange([...value, { url, publicId: null, alt: '' }]);
    setUrl('');
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>
        {label}{' '}
        <Typography component="span" color="text.secondary" sx={{ fontSize: 12, fontWeight: 400 }}>
          ({value.length}/{max})
        </Typography>
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 1.5 }}>
        {value.map((img, i) => (
          <Box
            key={`${img.url}-${i}`}
            sx={{
              position: 'relative',
              aspectRatio: '4 / 3',
              borderRadius: 1,
              overflow: 'hidden',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Box
              component="img"
              src={img.url}
              alt={img.alt ?? ''}
              sx={{ width: 1, height: 1, objectFit: 'cover' }}
            />
            {i === 0 && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 6,
                  top: 6,
                  px: 0.75,
                  py: 0.25,
                  fontSize: 11,
                  fontWeight: 700,
                  bgcolor: 'primary.main',
                  color: '#fff',
                  borderRadius: 0.5,
                }}
              >
                Cover
              </Box>
            )}
            <Stack
              direction="row"
              sx={{
                position: 'absolute',
                right: 4,
                bottom: 4,
                bgcolor: 'rgba(255,255,255,0.92)',
                borderRadius: 1,
              }}
            >
              <IconButton
                size="small"
                aria-label="Move left"
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                <ArrowBackIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                size="small"
                aria-label="Move right"
                disabled={i === value.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowForwardIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                size="small"
                aria-label="Remove image"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Stack>
          </Box>
        ))}
        {value.length < max && (
          <Button
            variant="outlined"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            sx={{
              aspectRatio: '4 / 3',
              borderStyle: 'dashed',
              flexDirection: 'column',
              gap: 0.5,
              color: 'text.secondary',
            }}
          >
            {uploading ? <CircularProgress size={24} /> : <AddPhotoAlternateOutlinedIcon />}
            <span>{uploading ? 'Uploading…' : 'Add images'}</span>
          </Button>
        )}
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5, maxWidth: 520 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="…or paste an image URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrl())}
          slotProps={{
            input: { startAdornment: <LinkIcon sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} /> },
          }}
        />
        <Button onClick={addUrl} disabled={!url}>
          Add
        </Button>
      </Stack>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => onFiles(e.target.files)}
      />
    </Box>
  );
}
