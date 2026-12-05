import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, IconButton, Stack, TextField, Typography } from '@mui/material';

type Props = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  max?: number;
};

/** Editable list of short texts (highlights, inclusions, phone numbers…). */
export default function StringListField({
  label,
  value,
  onChange,
  placeholder,
  addLabel = 'Add',
  max = 50,
}: Props) {
  const set = (i: number, text: string) => onChange(value.map((v, j) => (j === i ? text : v)));

  return (
    <Box>
      <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>{label}</Typography>
      <Stack spacing={1}>
        {value.map((item, i) => (
          <Stack key={i} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              size="small"
              fullWidth
              value={item}
              placeholder={placeholder}
              onChange={(e) => set(i, e.target.value)}
              slotProps={{ htmlInput: { 'aria-label': `${label} ${i + 1}` } }}
            />
            <IconButton
              size="small"
              aria-label="Remove"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        ))}
      </Stack>
      {value.length < max && (
        <Button size="small" startIcon={<AddIcon />} onClick={() => onChange([...value, ''])} sx={{ mt: 1 }}>
          {addLabel}
        </Button>
      )}
    </Box>
  );
}
