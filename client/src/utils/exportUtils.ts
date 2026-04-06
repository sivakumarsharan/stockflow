/**
 * src/utils/exportUtils.ts
 *
 * Central export helpers used by all pages.
 * Dependencies: jspdf, jspdf-autotable, xlsx
 * Install: npm install jspdf jspdf-autotable xlsx
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Product, Grn, StockIssue } from '../types';

// ── Shared PDF helpers ────────────────────────────────────────

const PDF_PRIMARY   = [37, 99, 235] as [number, number, number];   // blue-600
const PDF_DARK      = [15, 23, 42]  as [number, number, number];   // slate-900
const PDF_LIGHT     = [248, 250, 252] as [number, number, number]; // slate-50
const PDF_BORDER    = [226, 232, 240] as [number, number, number]; // slate-200
const PDF_TEXT_MUTED = [100, 116, 139] as [number, number, number]; // slate-500

/**
 * Add a branded header to a jsPDF document.
 * Returns the Y position after the header so content can start below it.
 */
function addPdfHeader(doc: jsPDF, title: string, subtitle: string): number {
  const pageW = doc.internal.pageSize.getWidth();

  // Top colour bar
  doc.setFillColor(...PDF_PRIMARY);
  doc.rect(0, 0, pageW, 18, 'F');

  // App name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('StockFlow', 14, 12);

  // Right: generated date
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const now = new Date().toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
  doc.text(`Generated: ${now}`, pageW - 14, 12, { align: 'right' });

  // Title block
  doc.setTextColor(...PDF_DARK);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 30);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...PDF_TEXT_MUTED);
  doc.text(subtitle, 14, 37);

  // Divider line
  doc.setDrawColor(...PDF_BORDER);
  doc.setLineWidth(0.3);
  doc.line(14, 41, pageW - 14, 41);

  return 47; // Y to start content
}

/**
 * Add page numbers to every page footer.
 */
function addPageNumbers(doc: jsPDF): void {
  const pageCount = (doc as unknown as { internal: { getNumberOfPages(): number } }).internal.getNumberOfPages();
  const pageW     = doc.internal.pageSize.getWidth();
  const pageH     = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...PDF_TEXT_MUTED);
    doc.text(`Page ${i} of ${pageCount}`, pageW / 2, pageH - 8, { align: 'center' });
  }
}

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

const fmtDateTime = (d: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(d));

// ── Product exports ───────────────────────────────────────────

export function exportProductsPdf(products: Product[]): void {
  const doc  = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const startY = addPdfHeader(
    doc,
    'Product Inventory Report',
    `${products.length} product(s) | All statuses`
  );

  // Summary badges
  const active      = products.filter((p) => p.is_active).length;
  const inactive    = products.length - active;
  const lowStock    = products.filter((p) => p.is_low_stock).length;

  const badges = [
    { label: 'Total',     value: String(products.length), color: PDF_PRIMARY },
    { label: 'Active',    value: String(active),          color: [22, 163, 74]  as [number,number,number] },
    { label: 'Inactive',  value: String(inactive),        color: [100, 116, 139] as [number,number,number] },
    { label: 'Low Stock', value: String(lowStock),        color: [217, 119, 6]   as [number,number,number] },
  ];

  let bx = 14;
  badges.forEach(({ label, value, color }) => {
    doc.setFillColor(...color);
    doc.roundedRect(bx, startY - 2, 38, 12, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text(value, bx + 19, startY + 3.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(label, bx + 19, startY + 8, { align: 'center' });
    bx += 42;
  });

  autoTable(doc, {
    startY: startY + 16,
    head: [['#', 'Product Name', 'Category', 'Unit', 'Qty', 'Min Level', 'Status', 'Low Stock']],
    body: products.map((p, i) => [
      i + 1,
      p.name,
      p.category?.name ?? 'N/A',
      p.unit?.symbol ?? 'N/A',
      p.quantity,
      p.min_stock_level ?? 'N/A',
      p.is_active ? 'Active' : 'Inactive',
      p.is_low_stock ? '! Yes' : 'No',
    ]),
    styles: {
      fontSize: 8,
      cellPadding: 3,
      lineColor: PDF_BORDER,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: PDF_PRIMARY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: PDF_LIGHT },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'center' },
      7: { halign: 'center' },
    },
    didParseCell(data) {
      // Highlight low stock rows
      if (data.row.index >= 0 && data.section === 'body') {
        const product = products[data.row.index];
        if (product?.is_low_stock) {
          data.cell.styles.textColor = [185, 28, 28]; // red-700
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    margin: { left: 14, right: 14 },
  });

  addPageNumbers(doc);
  doc.save(`products-${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportProductsCsv(products: Product[]): void {
  const headers = ['Name', 'Category', 'Unit', 'Quantity', 'Min Stock Level', 'Status', 'Low Stock', 'Created At'];
  const rows    = products.map((p) => [
    p.name,
    p.category?.name ?? '',
    p.unit?.symbol ?? '',
    p.quantity,
    p.min_stock_level ?? '',
    p.is_active ? 'Active' : 'Inactive',
    p.is_low_stock ? 'Yes' : 'No',
    fmtDate(p.createdAt),
  ]);

  const csv    = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
  const blob   = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url    = URL.createObjectURL(blob);
  const a      = document.createElement('a');
  a.href       = url;
  a.download   = `products-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportProductsExcel(products: Product[]): void {
  const data = [
    ['Name', 'Category', 'Unit', 'Quantity', 'Min Stock Level', 'Status', 'Low Stock', 'Created At'],
    ...products.map((p) => [
      p.name,
      p.category?.name ?? '',
      p.unit?.symbol ?? '',
      p.quantity,
      p.min_stock_level ?? '',
      p.is_active ? 'Active' : 'Inactive',
      p.is_low_stock ? 'Yes' : 'No',
      fmtDate(p.createdAt),
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  // Column widths
  ws['!cols'] = [
    { wch: 25 }, { wch: 20 }, { wch: 10 },
    { wch: 12 }, { wch: 16 }, { wch: 12 },
    { wch: 12 }, { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Products');
  XLSX.writeFile(wb, `products-${new Date().toISOString().split('T')[0]}.xlsx`);
}

// ── GRN exports ───────────────────────────────────────────────

export function exportGrnPdf(grn: Grn): void {
  const doc    = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW  = doc.internal.pageSize.getWidth();
  const startY = addPdfHeader(
    doc,
    `Goods Received Note  ${grn.grn_number}`,
    `Status: ${grn.status.toUpperCase()}   Source: ${grn.source}`
  );

  // Info grid
  const infoItems = [
    ['GRN Number',     grn.grn_number],
    ['Status',         grn.status.toUpperCase()],
    ['Source',         grn.source],
    ['Received Date',  fmtDate(grn.received_date)],
    ['Received By',    grn.received_by?.name ?? 'N/A'],
    ['Confirmed At',   grn.confirmed_at ? fmtDateTime(grn.confirmed_at) : 'N/A'],
  ];

  doc.setFillColor(...PDF_LIGHT);
  doc.roundedRect(14, startY, pageW - 28, 42, 2, 2, 'F');

  let iy = startY + 7;
  const col1x = 20, col2x = 80, col3x = 115, col4x = 175;

  for (let i = 0; i < infoItems.length; i += 2) {
    // Left pair
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PDF_TEXT_MUTED);
    doc.text(infoItems[i][0].toUpperCase(), col1x, iy);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PDF_DARK);
    doc.setFontSize(9);
    doc.text(infoItems[i][1], col2x, iy);

    // Right pair
    if (infoItems[i + 1]) {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PDF_TEXT_MUTED);
      doc.text(infoItems[i + 1][0].toUpperCase(), col3x, iy);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PDF_DARK);
      doc.setFontSize(9);
      doc.text(infoItems[i + 1][1], col4x, iy);
    }
    iy += 9;
  }

  let tableStartY = startY + 48;

  // Notes section
  if (grn.notes) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PDF_TEXT_MUTED);
    doc.text('NOTES', 14, tableStartY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PDF_DARK);
    doc.text(grn.notes, 14, tableStartY + 5);
    tableStartY += 13;
  }

  // Items table
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PDF_DARK);
  doc.text('Items Received', 14, tableStartY);

  autoTable(doc, {
    startY: tableStartY + 4,
    head: [['#', 'Product', 'Category', 'Unit', 'Qty Received']],
    body: grn.items.map((item, i) => [
      i + 1,
      item.product.name,
      item.product.category?.name ?? 'N/A',
      item.product.unit?.symbol ?? 'N/A',
      Number(item.quantity_received),
    ]),
    foot: [[
      '', '', '', 'Total Items:',
      grn.items.reduce((s, i) => s + Number(i.quantity_received), 0).toFixed(2),
    ]],
    styles: { fontSize: 9, cellPadding: 3, lineColor: PDF_BORDER, lineWidth: 0.2 },
    headStyles: { fillColor: PDF_PRIMARY, textColor: [255, 255, 255], fontStyle: 'bold' },
    footStyles: { fillColor: PDF_LIGHT, fontStyle: 'bold', textColor: PDF_DARK },
    alternateRowStyles: { fillColor: PDF_LIGHT },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      4: { halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  // Status stamp — uses only ASCII characters to ensure consistent
  // rendering across all PDF viewers (Chrome, Edge, Firefox, Acrobat)
  if (grn.status === 'confirmed') {
    const stampY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
    // Filled green rounded rectangle
    doc.setFillColor(22, 163, 74);
    doc.roundedRect(pageW - 66, stampY - 7, 52, 16, 3, 3, 'F');
    // White text — plain ASCII only, no Unicode symbols
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('CONFIRMED', pageW - 40, stampY + 3.5, { align: 'center' });
  }

  addPageNumbers(doc);
  doc.save(`${grn.grn_number}.pdf`);
}

// ── Stock Issue exports ───────────────────────────────────────

export function exportStockIssuePdf(issue: StockIssue): void {
  const doc    = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW  = doc.internal.pageSize.getWidth();
  const startY = addPdfHeader(
    doc,
    `Stock Issue  ${issue.issue_number}`,
    `Status: ${issue.status.toUpperCase()}   Issued To: ${issue.issued_to}`
  );

  const infoItems = [
    ['Issue Number',  issue.issue_number],
    ['Status',        issue.status.toUpperCase()],
    ['Issued To',     issue.issued_to],
    ['Issue Date',    fmtDate(issue.issue_date)],
    ['Issued By',     issue.issued_by?.name ?? 'N/A'],
    ['Confirmed At',  issue.confirmed_at ? fmtDateTime(issue.confirmed_at) : 'N/A'],
  ];

  doc.setFillColor(...PDF_LIGHT);
  doc.roundedRect(14, startY, pageW - 28, 42, 2, 2, 'F');

  let iy = startY + 7;
  const col1x = 20, col2x = 80, col3x = 115, col4x = 175;

  for (let i = 0; i < infoItems.length; i += 2) {
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PDF_TEXT_MUTED);
    doc.text(infoItems[i][0].toUpperCase(), col1x, iy);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PDF_DARK);
    doc.setFontSize(9);
    doc.text(infoItems[i][1], col2x, iy);

    if (infoItems[i + 1]) {
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PDF_TEXT_MUTED);
      doc.text(infoItems[i + 1][0].toUpperCase(), col3x, iy);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PDF_DARK);
      doc.setFontSize(9);
      doc.text(infoItems[i + 1][1], col4x, iy);
    }
    iy += 9;
  }

  let tableStartY = startY + 48;

  if (issue.notes) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...PDF_TEXT_MUTED);
    doc.text('NOTES', 14, tableStartY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...PDF_DARK);
    doc.text(issue.notes, 14, tableStartY + 5);
    tableStartY += 13;
  }

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PDF_DARK);
  doc.text('Items Issued', 14, tableStartY);

  autoTable(doc, {
    startY: tableStartY + 4,
    head: [['#', 'Product', 'Category', 'Unit', 'Qty Issued']],
    body: issue.items.map((item, i) => [
      i + 1,
      item.product.name,
      item.product.category?.name ?? 'N/A',
      item.product.unit?.symbol ?? 'N/A',
      Number(item.quantity_issued),
    ]),
    foot: [[
      '', '', '', 'Total Items:',
      issue.items.reduce((s, i) => s + Number(i.quantity_issued), 0).toFixed(2),
    ]],
    styles: { fontSize: 9, cellPadding: 3, lineColor: PDF_BORDER, lineWidth: 0.2 },
    headStyles: { fillColor: PDF_PRIMARY, textColor: [255, 255, 255], fontStyle: 'bold' },
    footStyles: { fillColor: PDF_LIGHT, fontStyle: 'bold', textColor: PDF_DARK },
    alternateRowStyles: { fillColor: PDF_LIGHT },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      4: { halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  if (issue.status === 'confirmed') {
    const stampY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
    doc.setFillColor(22, 163, 74);
    doc.roundedRect(pageW - 66, stampY - 7, 52, 16, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('CONFIRMED', pageW - 40, stampY + 3.5, { align: 'center' });
  }

  addPageNumbers(doc);
  doc.save(`${issue.issue_number}.pdf`);
}
