const pool = require('../../config/db');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const exportOrdersExcel = async (res) => {
  const result = await pool.query(
    `SELECT o.order_id, o.order_details, o.order_type, o.current_status,
            o.responsible_department, o.created_date,
            v.vendor_name, l.location_name, u.name AS created_by
     FROM orders o
     LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
     LEFT JOIN locations l ON o.location_id = l.location_id
     LEFT JOIN users u ON o.created_by = u.user_id
     ORDER BY o.created_date DESC`
  );

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'LWMS System';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Orders');
  sheet.columns = [
    { header: 'Order ID', key: 'order_id', width: 12 },
    { header: 'Details', key: 'order_details', width: 40 },
    { header: 'Type', key: 'order_type', width: 15 },
    { header: 'Status', key: 'current_status', width: 15 },
    { header: 'Department', key: 'responsible_department', width: 20 },
    { header: 'Vendor', key: 'vendor_name', width: 25 },
    { header: 'Location', key: 'location_name', width: 25 },
    { header: 'Created By', key: 'created_by', width: 20 },
    { header: 'Created Date', key: 'created_date', width: 20 },
  ];

  // Style header
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3C5E' } };

  result.rows.forEach(row => sheet.addRow({
    ...row,
    created_date: row.created_date ? new Date(row.created_date).toLocaleString('en-IN') : '',
  }));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="lwms_orders.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
};

const exportOrdersPDF = async (res) => {
  const result = await pool.query(
    `SELECT o.order_id, o.order_details, o.current_status, o.order_type,
            o.responsible_department, o.created_date,
            v.vendor_name, l.location_name
     FROM orders o
     LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
     LEFT JOIN locations l ON o.location_id = l.location_id
     ORDER BY o.created_date DESC LIMIT 100`
  );

  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="lwms_orders.pdf"');
  doc.pipe(res);

  // Title
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#1A3C5E')
    .text('LWMS — Orders Report', { align: 'center' });
  doc.moveDown(0.5);
  doc.font('Helvetica').fontSize(10).fillColor('#666666')
    .text(`Generated: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });
  doc.moveDown(1);

  // Table headers
  const headers = ['ID', 'Details', 'Status', 'Type', 'Department', 'Vendor', 'Date'];
  const colWidths = [40, 180, 75, 70, 100, 110, 100];
  let y = doc.y;

  doc.font('Helvetica-Bold').fontSize(9).fillColor('#FFFFFF');
  let x = 40;
  headers.forEach((h, i) => {
    doc.rect(x, y, colWidths[i], 20).fill('#1A3C5E');
    doc.fillColor('#FFFFFF').text(h, x + 4, y + 5, { width: colWidths[i] - 4 });
    x += colWidths[i];
  });

  y += 20;
  doc.font('Helvetica').fontSize(8).fillColor('#333333');

  result.rows.forEach((row, idx) => {
    if (y > 500) { doc.addPage({ layout: 'landscape' }); y = 40; }
    const bg = idx % 2 === 0 ? '#F5F8FB' : '#FFFFFF';
    let x = 40;
    const values = [
      row.order_id, row.order_details?.substring(0, 35) + (row.order_details?.length > 35 ? '...' : ''),
      row.current_status, row.order_type || '',
      row.responsible_department || '', row.vendor_name || '',
      row.created_date ? new Date(row.created_date).toLocaleDateString('en-IN') : '',
    ];
    colWidths.forEach((w, i) => {
      doc.rect(x, y, w, 18).fill(bg).stroke('#E0E8F0');
      doc.fillColor('#333333').text(String(values[i] || ''), x + 3, y + 4, { width: w - 6 });
      x += w;
    });
    y += 18;
  });

  doc.end();
};

const exportFinanceExcel = async (res) => {
  const [invoices, payments] = await Promise.all([
    pool.query(
      `SELECT i.invoice_id, i.amount, i.generated_date, i.status,
              s.order_id, s.shipment_status
       FROM invoices i JOIN shipments s ON i.shipment_id = s.shipment_id
       ORDER BY i.generated_date DESC`
    ),
    pool.query(
      `SELECT p.payment_id, p.invoice_id, p.payment_amount, p.payment_date,
              p.payment_method, p.payment_status
       FROM payments p ORDER BY p.payment_date DESC`
    ),
  ]);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'LWMS System';

  const invoiceSheet = workbook.addWorksheet('Invoices');
  invoiceSheet.columns = [
    { header: 'Invoice ID', key: 'invoice_id', width: 12 },
    { header: 'Order ID', key: 'order_id', width: 12 },
    { header: 'Amount (₹)', key: 'amount', width: 15 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Shipment Status', key: 'shipment_status', width: 18 },
    { header: 'Generated Date', key: 'generated_date', width: 18 },
  ];
  invoiceSheet.getRow(1).font = { bold: true };
  invoiceSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3C5E' } };
  invoiceSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  invoices.rows.forEach(r => invoiceSheet.addRow(r));

  const paymentSheet = workbook.addWorksheet('Payments');
  paymentSheet.columns = [
    { header: 'Payment ID', key: 'payment_id', width: 12 },
    { header: 'Invoice ID', key: 'invoice_id', width: 12 },
    { header: 'Amount (₹)', key: 'payment_amount', width: 15 },
    { header: 'Method', key: 'payment_method', width: 15 },
    { header: 'Status', key: 'payment_status', width: 12 },
    { header: 'Date', key: 'payment_date', width: 18 },
  ];
  paymentSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  paymentSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3C5E' } };
  payments.rows.forEach(r => paymentSheet.addRow(r));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="lwms_finance.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
};

module.exports = { exportOrdersExcel, exportOrdersPDF, exportFinanceExcel };
