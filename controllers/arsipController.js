const db = require('../config/database');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// ============================================================
// GET ALL ARSIP (TAMPILKAN SEMUA DATA + FILTER)
// ============================================================
const getAll = async (req, res) => {
  try {
    const { jenis, keyword, start, end } = req.query;

    let query = `
      SELECT 
        id, 
        no_surat, 
        tgl_surat, 
        pengirim AS pihak, 
        perihal, 
        'Masuk' AS jenis
      FROM surat_masuk
      UNION ALL
      SELECT 
        id, 
        no_surat, 
        tgl_surat, 
        penerima AS pihak, 
        perihal, 
        'Keluar' AS jenis
      FROM surat_keluar
    `;
    const params = [];
    const filters = [];

    if (jenis && jenis !== 'Semua') {
      filters.push(`jenis = ?`);
      params.push(jenis);
    }
    if (keyword) {
      filters.push(`(no_surat LIKE ? OR pihak LIKE ? OR perihal LIKE ?)`);
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }
    if (start && end) {
      filters.push(`tgl_surat BETWEEN ? AND ?`);
      params.push(start, end);
    }

    if (filters.length > 0) {
      query = `SELECT * FROM (${query}) AS all_surat WHERE ${filters.join(' AND ')} ORDER BY tgl_surat DESC`;
    } else {
      query = `SELECT * FROM (${query}) AS all_surat ORDER BY tgl_surat DESC`;
    }

    const [rows] = await db.query(query, params);

    res.render('arsip/index', {
      layout: 'admin',
      title: 'Arsip Surat',
      activePage: 'arsip',
      arsip: rows,
      filter: { jenis, keyword, start, end },
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal memuat arsip surat');
    res.redirect('/admin/dashboard');
  }
};

// ============================================================
// CETAK LAPORAN PDF
// ============================================================
const printPDF = async (req, res) => {
  try {
    const { jenis, keyword, start, end } = req.query;

    let query = `
      SELECT 
        id, 
        no_surat, 
        tgl_surat, 
        pengirim AS pihak, 
        perihal, 
        'Masuk' AS jenis
      FROM surat_masuk
      UNION ALL
      SELECT 
        id, 
        no_surat, 
        tgl_surat, 
        penerima AS pihak, 
        perihal, 
        'Keluar' AS jenis
      FROM surat_keluar
    `;
    const params = [];
    const filters = [];

    if (jenis && jenis !== 'Semua') {
      filters.push(`jenis = ?`);
      params.push(jenis);
    }
    if (keyword) {
      filters.push(`(no_surat LIKE ? OR pihak LIKE ? OR perihal LIKE ?)`);
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }
    if (start && end) {
      filters.push(`tgl_surat BETWEEN ? AND ?`);
      params.push(start, end);
    }

    if (filters.length > 0) {
      query = `SELECT * FROM (${query}) AS all_surat WHERE ${filters.join(' AND ')} ORDER BY tgl_surat DESC`;
    } else {
      query = `SELECT * FROM (${query}) AS all_surat ORDER BY tgl_surat DESC`;
    }

    const [rows] = await db.query(query, params);

    // === Buat dokumen PDF ===
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Disposition', 'attachment; filename="Laporan_Arsip_Surat.pdf"');
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    // === Judul ===
    doc.fontSize(18).text('LAPORAN ARSIP SURAT', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).text(`Dicetak: ${new Date().toLocaleString('id-ID')}`, { align: 'center' });
    doc.moveDown(1);

    // === Info filter ===
    if (jenis && jenis !== 'Semua') doc.text(`Jenis Surat: ${jenis}`);
    if (start && end) doc.text(`Periode: ${start} s.d. ${end}`);
    if (keyword) doc.text(`Kata Kunci: ${keyword}`);
    doc.moveDown(1);

    // === Header tabel ===
    const headers = ['No', 'No Surat', 'Tanggal', 'Pihak', 'Perihal', 'Jenis'];
    const colWidths = [30, 80, 80, 100, 150, 60];
    let y = doc.y;

    headers.forEach((header, i) => {
      doc.font('Helvetica-Bold').fontSize(10)
        .text(header, 40 + i * 80, y, { width: colWidths[i] });
    });
    doc.moveDown(0.8);
    y = doc.y;

    // === Isi tabel ===
    rows.forEach((row, index) => {
      doc.font('Helvetica').fontSize(9)
        .text(index + 1, 40, y)
        .text(row.no_surat, 70, y)
        .text(new Date(row.tgl_surat).toLocaleDateString('id-ID'), 150, y)
        .text(row.pihak, 230, y)
        .text(row.perihal, 330, y)
        .text(row.jenis, 500, y);

      y += 18;
      if (y > 750) {
        doc.addPage();
        y = 60;
      }
    });

    doc.end();
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal mencetak laporan');
    res.redirect('/arsip');
  }
};

module.exports = { getAll, printPDF };
