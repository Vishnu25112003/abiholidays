import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import LinkIcon from '@mui/icons-material/Link';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { uploadImages, type UploadFolder } from '@/api/admin';
import { errorMessage } from '@/api/client';
import { useToast } from '@/context/ToastContext';

export type ImageValue = { url: string | null; publicId: string | null };

type Props = {
  label: string;
  value: ImageValue;
  onChange: (value: ImageValue) => void;
  folder: UploadFolder;
  helperText?: string;
  aspectRatio?: string;
};

/** Single image: upload to Cloudinary, or paste an image URL. */
export default function ImageField({
  label,
  value,
  onChange,
  folder,
  helperText,
  aspectRatio = '16 / 9',
}: Props) {
  const notify = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  const onFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const [img] = await uploadImages([file], folder);
      onChange({ url: img.url, publicId: img.publicId });
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>{label}</Typography>
      <Box
        sx={{
          position: 'relative',
          aspectRatio,
          maxWidth: 420,
          border: 1,
          borderStyle: value.url ? 'solid' : 'dashed',
          borderColor: 'divider',
          bgcolor: 'grey.50',
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          borderRadius: 1,
        }}
      >
        {value.url ? (
          <Box component="img" src={value.url} alt="" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
        ) : (
          <Stack sx={{ alignItems: 'center', color: 'text.secondary' }} spacing={0.5}>
            <ImageOutlinedIcon />
            <Typography sx={{ fontSize: 13 }}>No image</Typography>
          </Stack>
        )}
        {uploading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(255,255,255,0.7)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <CircularProgress size={28} />
          </Box>
        )}
      </Box>

      <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: 'center' }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<CloudUploadOutlinedIcon />}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {value.url ? 'Replace' : 'Upload'}
        </Button>
        <Tooltip title="Use an image URL instead">
          <IconButton size="small" onClick={() => setShowUrl((s) => !s)} aria-label="Use image URL">
            <LinkIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {value.url && (
          <Tooltip title="Remove image">
            <IconButton
              size="small"
              onClick={() => onChange({ url: null, publicId: null })}
              aria-label="Remove image"
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      {showUrl && (
        <TextField
          size="small"
          fullWidth
          sx={{ mt: 1, maxWidth: 420 }}
          label="Image URL"
          value={value.url ?? ''}
          onChange={(e) => onChange({ url: e.target.value || null, publicId: null })}
        />
      )}
      {helperText && (
        <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.5 }}>
          {helperText}
        </Typography>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </Box>
  );
}
