import { Chip } from '@mui/material';
import type { EnquiryStatus } from '@/types';
import { statusLabels } from '@/utils/format';

const styles: Record<EnquiryStatus, { bg: string; fg: string }> = {
  NEW: { bg: '#FBF1DC', fg: '#7A5A14' },
  CONTACTED: { bg: '#E1F0F3', fg: '#155866' },
  CONFIRMED: { bg: '#E3F1E6', fg: '#1E6B34' },
  CLOSED: { bg: '#ECEDEF', fg: '#4A5260' },
};

export default function StatusChip({ status }: { status: EnquiryStatus }) {
  const s = styles[status];
  return (
    <Chip
      size="small"
      label={statusLabels[status]}
      sx={{ bgcolor: s.bg, color: s.fg, fontWeight: 700, fontSize: 12, borderRadius: 1 }}
    />
  );
}
