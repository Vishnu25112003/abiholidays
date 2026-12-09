import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import {
  Alert,
  Box,
  Button,
  IconButton,
  Skeleton,
  Switch,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { errorMessage } from '@/api/client';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import ResponsiveTable from '@/components/admin/ResponsiveTable';

type Row = { id: number; sortOrder: number; isActive: boolean };
const field = (r: object, key: string) => String((r as Record<string, unknown>)[key] ?? '');

export type Column = {
  key: string;
  label: string;
  width?: number | string;
  multiline?: boolean;
  placeholder?: string;
  /** Custom editor (e.g. icon picker). */
  render?: (value: string, onChange: (v: string) => void) => ReactNode;
};

type Api<T> = {
  list: () => Promise<T[]>;
  create: (data: Omit<T, 'id'>) => Promise<T>;
  update: (id: number, data: Omit<T, 'id'>) => Promise<T>;
  remove: (id: number) => Promise<void>;
};

type Props<T extends Row> = {
  queryKey: string;
  api: Api<T>;
  columns: Column[];
  newItem: Omit<T, 'id'>;
  itemLabel: string;
};

/** Inline-editable table for short ordered lists (stats, why choose us, destinations). */
export default function SimpleListManager<T extends Row>({
  queryKey,
  api,
  columns,
  newItem,
  itemLabel,
}: Props<T>) {
  const queryClient = useQueryClient();
  const notify = useToast();
  const confirm = useConfirm();
  const q = useQuery({ queryKey: ['admin', queryKey], queryFn: api.list });
  const [rows, setRows] = useState<(T | (Omit<T, 'id'> & { id: number }))[]>([]);
  const [changed, setChanged] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (q.data) {
      setRows(q.data);
      setChanged(new Set());
    }
  }, [q.data]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', queryKey] });
    queryClient.invalidateQueries({ queryKey: ['site'] });
  };

  const update = (id: number, key: string, value: unknown) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
    setChanged((s) => new Set(s).add(id));
  };

  const saveRow = async (row: (typeof rows)[number]) => {
    setBusy(true);
    const { id, ...data } = row as Row & Record<string, unknown>;
    try {
      if (id < 0) await api.create(data as unknown as Omit<T, 'id'>);
      else await api.update(id, data as unknown as Omit<T, 'id'>);
      notify(`${itemLabel} saved`);
      refresh();
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeRow = async (row: (typeof rows)[number]) => {
    if (row.id < 0) {
      setRows((rs) => rs.filter((r) => r.id !== row.id));
      return;
    }
    if (
      !(await confirm({
        title: `Delete this ${itemLabel.toLowerCase()}?`,
        confirmText: 'Delete',
        danger: true,
      }))
    )
      return;
    try {
      await api.remove(row.id);
      notify(`${itemLabel} deleted`);
      refresh();
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  const add = () => {
    const tempId = -Date.now();
    const maxOrder = rows.reduce((m, r) => Math.max(m, r.sortOrder), 0);
    setRows((rs) => [...rs, { ...newItem, id: tempId, sortOrder: maxOrder + 1 }]);
    setChanged((s) => new Set(s).add(tempId));
  };

  if (q.isError) return <Alert severity="error">{errorMessage(q.error)}</Alert>;

  return (
    <Box>
      <Box sx={{ overflowX: 'auto' }}>
        <ResponsiveTable size="small">
          <TableHead>
            <TableRow>
              {columns.map((c) => (
                <TableCell key={c.key} sx={{ width: c.width }}>
                  {c.label}
                </TableCell>
              ))}
              <TableCell sx={{ width: 90 }}>Order</TableCell>
              <TableCell align="center" sx={{ width: 70 }}>
                Live
              </TableCell>
              <TableCell align="right" sx={{ width: 100 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {q.isLoading && (
              <TableRow>
                <TableCell colSpan={columns.length + 3}>
                  <Skeleton height={40} />
                </TableCell>
              </TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id}>
                {columns.map((c) => (
                  <TableCell key={c.key} sx={{ verticalAlign: 'top' }}>
                    {c.render ? (
                      c.render(field(r, c.key), (v) => update(r.id, c.key, v))
                    ) : (
                      <TextField
                        size="small"
                        fullWidth
                        multiline={c.multiline}
                        placeholder={c.placeholder}
                        value={field(r, c.key)}
                        onChange={(e) => update(r.id, c.key, e.target.value)}
                        slotProps={{ htmlInput: { 'aria-label': c.label } }}
                      />
                    )}
                  </TableCell>
                ))}
                <TableCell sx={{ verticalAlign: 'top' }}>
                  <TextField
                    size="small"
                    type="number"
                    value={r.sortOrder}
                    onChange={(e) => update(r.id, 'sortOrder', Number(e.target.value))}
                    slotProps={{ htmlInput: { min: 0, 'aria-label': 'Order' } }}
                  />
                </TableCell>
                <TableCell align="center" sx={{ verticalAlign: 'top' }}>
                  <Switch
                    size="small"
                    checked={r.isActive}
                    onChange={(e) => update(r.id, 'isActive', e.target.checked)}
                    slotProps={{ input: { 'aria-label': 'Show on website' } }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  <Tooltip title="Save">
                    <span>
                      <IconButton
                        size="small"
                        color="primary"
                        disabled={busy || !changed.has(r.id)}
                        onClick={() => saveRow(r)}
                        aria-label="Save row"
                      >
                        <SaveOutlinedIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => removeRow(r)} aria-label="Delete row">
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {!q.isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 3} sx={{ py: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">Nothing here yet.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </ResponsiveTable>
      </Box>
      <Button startIcon={<AddIcon />} onClick={add} sx={{ mt: 1.5 }}>
        Add {itemLabel.toLowerCase()}
      </Button>
    </Box>
  );
}
