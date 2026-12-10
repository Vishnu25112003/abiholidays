import ExcelJS from 'exceljs';
import { prisma } from '../config/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { EnquiryExportQuery } from '../validators/enquiry.validator.js';

type Row = Prisma.EnquiryGetPayload<object>;

const statusLabels: Record<string, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CONFIRMED: 'Confirmed',
  CLOSED: 'Closed',
};
const serviceLabels: Record<string, string> = {
  PACKAGE: 'Package',
  TOUR: 'Tour',
  VEHICLE: 'Vehicle',
  FLIGHT: 'Flight',
  HOTEL: 'Hotel',
  GENERAL: 'General',
};
/** Status fill colours in the sheet (ARGB). */
const statusFill: Record<string, string> = {
  NEW: 'FFFFF4D6',
  CONTACTED: 'FFDCEFF7',
  CONFIRMED: 'FFDDF3E4',
  CLOSED: 'FFEDEDED',
};

type Kind = 'text' | 'date' | 'datetime' | 'number' | 'long';
type Column = { key: string; header: string; width: number; kind: Kind; value: (e: Row) => unknown };

/** Every column the export can include, in sheet order. Keys are what the admin picks. */
export const exportColumns: Column[] = [
  { key: 'id', header: 'Enquiry #', width: 10, kind: 'number', value: (e) => e.id },
  { key: 'receivedAt', header: 'Received', width: 18, kind: 'datetime', value: (e) => e.createdAt },
  { key: 'fullName', header: 'Name', width: 24, kind: 'text', value: (e) => e.fullName },
  { key: 'phone', header: 'Phone', width: 18, kind: 'text', value: (e) => e.phone },
  { key: 'email', header: 'Email', width: 28, kind: 'text', value: (e) => e.email },
  { key: 'serviceType', header: 'Service', width: 12, kind: 'text', value: (e) => serviceLabels[e.serviceType] },
  { key: 'interestedIn', header: 'Interested in', width: 30, kind: 'text', value: (e) => e.itemTitle },
  { key: 'destination', header: 'Destination', width: 22, kind: 'text', value: (e) => e.destination },
  { key: 'travelFrom', header: 'Travel from', width: 13, kind: 'date', value: (e) => e.travelFrom },
  { key: 'travelTo', header: 'Travel to', width: 13, kind: 'date', value: (e) => e.travelTo },
  { key: 'guests', header: 'Travellers', width: 11, kind: 'number', value: (e) => e.guests },
  { key: 'requirements', header: 'Requirements', width: 50, kind: 'long', value: (e) => e.requirements },
  { key: 'status', header: 'Status', width: 12, kind: 'text', value: (e) => statusLabels[e.status] },
  { key: 'adminNote', header: 'Admin note', width: 40, kind: 'long', value: (e) => e.adminNote },
  { key: 'currencyShown', header: 'Currency seen', width: 13, kind: 'text', value: (e) => e.currencyShown },
  { key: 'updatedAt', header: 'Last updated', width: 18, kind: 'datetime', value: (e) => e.updatedAt },
];

export const MAX_EXPORT_ROWS = 50_000;

export function exportWhere(q: EnquiryExportQuery): Prisma.EnquiryWhereInput {
  return {
    ...(q.status?.length && { status: { in: q.status } }),
    ...(q.serviceType?.length && { serviceType: { in: q.serviceType } }),
    ...((q.from || q.to) && { createdAt: { gte: q.from, lte: q.to } }),
    ...(q.search && {
      OR: [
        { fullName: { contains: q.search, mode: 'insensitive' } },
        { phone: { contains: q.search } },
        { email: { contains: q.search, mode: 'insensitive' } },
        { destination: { contains: q.search, mode: 'insensitive' } },
        { itemTitle: { contains: q.search, mode: 'insensitive' } },
      ],
    }),
  };
}

export const countForExport = (q: EnquiryExportQuery) => prisma.enquiry.count({ where: exportWhere(q) });

/** Shifts a UTC date so Excel (which has no time zones) shows the admin's local clock time. */
const local = (d: Date, tzOffset: number) => new Date(d.getTime() - tzOffset * 60_000);

const pad = (n: number) => String(n).padStart(2, '0');
const fmtDate = (d: Date) => `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
const fmtDateTime = (d: Date) => `${fmtDate(d)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;

export function fileName(q: EnquiryExportQuery) {
  const now = local(new Date(), q.tzOffset);
  const stamp = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
  return `abi-holidays-enquiries-${stamp}.${q.format}`;
}

async function rowsFor(q: EnquiryExportQuery) {
  return prisma.enquiry.findMany({
    where: exportWhere(q),
    orderBy: { createdAt: q.order === 'oldest' ? 'asc' : 'desc' },
    take: MAX_EXPORT_ROWS,
  });
}

function pickColumns(q: EnquiryExportQuery) {
  const wanted = q.columns?.length ? new Set(q.columns) : null;
  const cols = exportColumns.filter((c) => !wanted || wanted.has(c.key));
  return cols.length ? cols : exportColumns;
}

/** CSV with a UTF-8 BOM so Excel opens ₹ and non-English names correctly. */
export async function buildCsv(q: EnquiryExportQuery): Promise<Buffer> {
  const cols = pickColumns(q);
  const rows = await rowsFor(q);
  const cell = (v: unknown, kind: Kind) => {
    if (v === null || v === undefined) return '';
    let s: string;
    if (v instanceof Date) s = kind === 'date' ? fmtDate(v) : fmtDateTime(local(v, q.tzOffset));
    else s = String(v);
    // Stop spreadsheet apps treating text as a formula.
    if (/^[=+\-@\t\r]/.test(s) && kind !== 'number') s = `'${s}`;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    cols.map((c) => cell(c.header, 'text')).join(','),
    ...rows.map((e) => cols.map((c) => cell(c.value(e), c.kind)).join(',')),
  ];
  return Buffer.from('﻿' + lines.join('\r\n') + '\r\n', 'utf8');
}

export async function buildXlsx(q: EnquiryExportQuery, filtersText: string[]): Promise<Buffer> {
  const cols = pickColumns(q);
  const rows = await rowsFor(q);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ABI Holidays admin';
  wb.created = new Date();

  // ── Enquiries sheet ──
  const ws = wb.addWorksheet('Enquiries', {
    views: [{ state: 'frozen', ySplit: 1, xSplit: cols[0]?.key === 'id' ? 1 : 0 }],
    properties: { defaultRowHeight: 18 },
  });
  ws.columns = cols.map((c) => ({ key: c.key, header: c.header, width: c.width }));

  const header = ws.getRow(1);
  header.height = 24;
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF132840' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFC6A15B' } } };
  });

  for (const e of rows) {
    const values: Record<string, unknown> = {};
    for (const c of cols) {
      const v = c.value(e);
      values[c.key] =
        v instanceof Date ? (c.kind === 'date' ? v : local(v, q.tzOffset)) : v === null || v === undefined ? '' : v;
    }
    const row = ws.addRow(values);
    cols.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      cell.alignment = { vertical: 'top', wrapText: c.kind === 'long' };
      if (c.kind === 'date') cell.numFmt = 'dd-mmm-yyyy';
      if (c.kind === 'datetime') cell.numFmt = 'dd-mmm-yyyy hh:mm';
      if (c.key === 'phone') cell.numFmt = '@';
      if (c.key === 'status' && statusFill[e.status]) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: statusFill[e.status] } };
      }
      if (c.key === 'email' && e.email) {
        cell.value = { text: e.email, hyperlink: `mailto:${e.email}` };
        cell.font = { color: { argb: 'FF1F5F99' }, underline: true };
      }
    });
  }
  if (rows.length) {
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  }

  // ── Summary sheet ──
  const sum = wb.addWorksheet('Summary');
  sum.columns = [
    { key: 'a', width: 26 },
    { key: 'b', width: 40 },
  ];
  const title = sum.addRow(['ABI Holidays – Enquiries export']);
  title.font = { bold: true, size: 14, color: { argb: 'FF132840' } };
  sum.addRow([]);
  const now = local(new Date(), q.tzOffset);
  sum.addRow(['Exported on', fmtDateTime(now)]);
  sum.addRow(['Enquiries in this file', rows.length]);
  for (const f of filtersText) {
    const [k, ...v] = f.split(': ');
    sum.addRow([k, v.join(': ')]);
  }
  const section = (label: string, counts: Map<string, number>) => {
    sum.addRow([]);
    const h = sum.addRow([label, 'Count']);
    h.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    h.eachCell((c) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF132840' } };
    });
    for (const [k, n] of counts) sum.addRow([k, n]);
  };
  const tally = (key: (e: Row) => string, order: string[]) => {
    const m = new Map<string, number>(order.map((k) => [k, 0]));
    for (const e of rows) m.set(key(e), (m.get(key(e)) ?? 0) + 1);
    return m;
  };
  section('By status', tally((e) => statusLabels[e.status], Object.values(statusLabels)));
  section('By service', tally((e) => serviceLabels[e.serviceType], Object.values(serviceLabels)));
  const top = new Map<string, number>();
  for (const e of rows) {
    const k = e.itemTitle || e.destination;
    if (k) top.set(k, (top.get(k) ?? 0) + 1);
  }
  section(
    'Most requested (top 10)',
    new Map([...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)),
  );
  sum.getColumn(2).alignment = { horizontal: 'left' };

  return Buffer.from(await wb.xlsx.writeBuffer());
}
