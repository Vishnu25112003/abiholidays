import { Table, type TableProps } from '@mui/material';
import { useLayoutEffect, useRef } from 'react';

/**
 * A MUI Table that becomes a list of cards on phones (below 600px).
 * Each body cell is labelled with its column heading (copied from the table head),
 * the first cell is the card's title, and a last cell headed "Actions" (or nothing)
 * becomes the card's button row. Wider screens get the normal table.
 */
export default function ResponsiveTable({ sx, ...props }: TableProps) {
  const ref = useRef<HTMLTableElement>(null);

  useLayoutEffect(() => {
    const table = ref.current;
    if (!table) return;
    const label = () => {
      const heads = Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent?.trim() ?? '');
      table.querySelectorAll('tbody tr').forEach((tr) => {
        let col = 0;
        Array.from(tr.children).forEach((cell) => {
          const td = cell as HTMLTableCellElement;
          const head = heads[col] ?? '';
          if (td.dataset.label !== head) td.dataset.label = head;
          td.classList.toggle('rt-first', col === 0);
          td.classList.toggle('rt-actions', col === heads.length - 1 && (!head || /^actions?$/i.test(head)));
          td.classList.toggle('rt-span', td.colSpan > 1);
          col += td.colSpan || 1;
        });
      });
    };
    label();
    const obs = new MutationObserver(label);
    obs.observe(table, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  return (
    <Table
      ref={ref}
      {...props}
      sx={[
        (theme) => ({
          [theme.breakpoints.down('sm')]: {
            display: 'block',
            minWidth: '0 !important',
            '& thead': {
              position: 'absolute',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
              clip: 'rect(0 0 0 0)',
            },
            '& tbody': { display: 'grid', gap: 1.25, p: 1.25 },
            '& tbody tr': {
              display: 'flex',
              flexDirection: 'column',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1.5,
              bgcolor: 'background.paper',
              px: 1.75,
              py: 1.25,
            },
            '& tbody td': {
              display: 'flex',
              // MUI reverses right-aligned cells; keep label left, value right.
              flexDirection: 'row !important',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              maxWidth: 'none !important',
              width: 'auto !important',
              border: 0,
              px: 0,
              py: 0.6,
              textAlign: 'right !important',
              whiteSpace: 'normal !important',
              minWidth: 0,
              fontSize: 14,
              '&::before': {
                content: 'attr(data-label)',
                flexShrink: 0,
                fontSize: 12.5,
                fontWeight: 500,
                color: 'text.secondary',
                textAlign: 'left',
              },
              '&[data-label=""]::before': { display: 'none' },
            },
            '& tbody td.rt-first': {
              justifyContent: 'flex-start',
              textAlign: 'left !important',
              fontSize: 15,
              pb: 1,
              mb: 0.5,
              borderBottom: 1,
              borderColor: 'divider',
              '&::before': { display: 'none' },
            },
            // An editable first cell keeps its label like any other field.
            '& tbody td.rt-first:has(input)': {
              justifyContent: 'space-between',
              '&::before': { display: 'block' },
            },
            '& tbody td.rt-actions': {
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              mt: 0.5,
              pt: 1,
              borderTop: 1,
              borderColor: 'divider',
              '&::before': { display: 'none' },
            },
            '& tbody td.rt-span': {
              display: 'block',
              textAlign: 'center !important',
              border: 0,
              '&::before': { display: 'none' },
            },
            '& tbody tr:has(td.rt-span)': { border: 0, bgcolor: 'transparent' },
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
