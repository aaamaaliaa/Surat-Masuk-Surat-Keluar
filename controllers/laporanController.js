const db = require('../config/database');
const { jsPDF } = require('jspdf');
const autoTable = require('jspdf-autotable').default; // ✅ penting: ambil default export


// === TAMPIL HALAMAN LAPORAN ===
const index = async (req, res) => {
  try {
    const [masuk] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_masuk
      WHERE tgl_surat IS NOT NULL
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan
    `);

    const [keluar] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_keluar
      WHERE tgl_surat IS NOT NULL
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan
    `);

    console.log("📬 Data Surat Masuk:", masuk);
    console.log("📤 Data Surat Keluar:", keluar);

    res.render('laporan/index', {
      layout: 'admin',
      title: 'Laporan Surat',
      activePage: 'laporan',
      masukData: masuk,
      keluarData: keluar,
      messages: req.flash()
    });
  } catch (err) {
    console.error('❌ Error ambil data laporan:', err);
    req.flash('error', 'Gagal memuat data laporan');
    res.redirect('/admin/dashboard');
  }
};

// === EXPORT PDF LAPORAN ===
const exportPDF = async (req, res) => {
  try {
    const [masuk] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_masuk
      WHERE tgl_surat IS NOT NULL
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan
    `);

    const [keluar] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_keluar
      WHERE tgl_surat IS NOT NULL
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan
    `);

    const bulanNama = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text('Laporan Surat Masuk & Keluar per Bulan', 14, 15);
    doc.setFontSize(11);
    doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 22);

    // ✅ gunakan fungsi autoTable() secara langsung
    autoTable(doc, {
  startY: 30,
  head: [['Bulan', 'Surat Masuk', 'Surat Keluar']],
  body: bulanNama.map((nama, i) => {
    const bulan = i + 1;
    const masukTotal = masuk.find(m => m.bulan === bulan)?.total || 0;
    const keluarTotal = keluar.find(k => k.bulan === bulan)?.total || 0;
    return [nama, masukTotal, keluarTotal];
  }),
});


    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan_surat.pdf"');
    res.send(pdfBuffer);
  } catch (err) {
    console.error('❌ Error export PDF:', err);
    req.flash('error', 'Gagal mencetak laporan PDF');
    res.redirect('/laporan');
  }
};

module.exports = { index, exportPDF };
