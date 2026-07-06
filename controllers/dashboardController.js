const db = require('../config/database');

const getDashboard = async (req, res) => {
  try {
    const [masuk] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_masuk
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan ASC
    `);

    const [keluar] = await db.query(`
      SELECT MONTH(tgl_surat) AS bulan, COUNT(*) AS total
      FROM surat_keluar
      GROUP BY MONTH(tgl_surat)
      ORDER BY bulan ASC
    `);

    // Kirim data ke view
    res.render('admin/dashboard', {
      layout: 'admin',
      title: 'Dashboard',
      activePage: 'dashboard',
      masukData: masuk,
      keluarData: keluar,
      messages: req.flash(),
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error dashboard:', error);
    req.flash('error', 'Gagal mengambil data statistik');
    res.redirect('/admin/dashboard');
  }
};

module.exports = { getDashboard };
