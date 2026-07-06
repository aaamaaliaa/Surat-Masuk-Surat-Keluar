const db = require('../config/database');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');

// ========================================================
// LIST SURAT MASUK
// ========================================================
const getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_masuk ORDER BY id DESC');
    res.render('suratmasuk/index', {
      layout: 'admin',
      title: 'Surat Masuk',
      activePage: 'suratmasuk',
      suratMasuk: rows,
      messages: req.flash(),
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Gagal menampilkan data surat masuk');
    res.redirect('/admin/dashboard');
  }
};

// ========================================================
// FORM TAMBAH SURAT MASUK
// ========================================================
const showAddForm = (req, res) => {
  res.render('suratmasuk/add', {
    layout: 'admin',
    title: 'Tambah Surat Masuk',
    activePage: 'suratmasuk',
    csrfToken: req.csrfToken(),  // ✅ tambahkan ini!
    messages: req.flash(),
  });
};

// ========================================================
// TAMBAH SURAT MASUK
// ========================================================
const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map((err) => err.msg).join(', '));
    return res.redirect('/suratmasuk/add');
  }

  const { no_surat, tgl_surat, pengirim, perihal, keterangan } = req.body;
  const file_path = req.file ? req.file.filename : null;

  try {
    await db.query(
      'INSERT INTO surat_masuk (no_surat, tgl_surat, pengirim, perihal, keterangan, file_path) VALUES (?, ?, ?, ?, ?, ?)',
      [no_surat, tgl_surat, pengirim, perihal, keterangan, file_path]
    );
    req.flash('success', 'Surat masuk berhasil ditambahkan');
    res.redirect('/suratmasuk');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal menambahkan surat masuk');
    res.redirect('/suratmasuk/add');
  }
};

// ========================================================
// FORM EDIT SURAT MASUK
// ========================================================
const editForm = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_masuk WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratmasuk');
    }
    res.render('suratmasuk/edit', {
      layout: 'admin',
      title: 'Edit Surat Masuk',
      activePage: 'suratmasuk',
      surat: rows[0],
      csrfToken: req.csrfToken(), // ✅ tambahkan ini juga
      messages: req.flash(),
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Terjadi kesalahan saat mengambil data');
    res.redirect('/suratmasuk');
  }
};

// ========================================================
// UPDATE SURAT MASUK
// ========================================================
const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map((err) => err.msg).join(', '));
    return res.redirect(`/suratmasuk/edit/${req.params.id}`);
  }

  const { no_surat, tgl_surat, pengirim, perihal, keterangan } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM surat_masuk WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratmasuk');
    }

    const surat = rows[0];
    let file_path = surat.file_path;

    // Jika upload file baru → hapus file lama
    if (req.file) {
      if (file_path && fs.existsSync(path.join('public/uploads', file_path))) {
        fs.unlinkSync(path.join('public/uploads', file_path));
      }
      file_path = req.file.filename;
    }

    await db.query(
      'UPDATE surat_masuk SET no_surat=?, tgl_surat=?, pengirim=?, perihal=?, keterangan=?, file_path=? WHERE id=?',
      [no_surat, tgl_surat, pengirim, perihal, keterangan, file_path, req.params.id]
    );

    req.flash('success', 'Surat masuk berhasil diperbarui');
    res.redirect('/suratmasuk');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal memperbarui surat masuk');
    res.redirect(`/suratmasuk/edit/${req.params.id}`);
  }
};

// ========================================================
// HAPUS SURAT MASUK
// ========================================================
const remove = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_masuk WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratmasuk');
    }

    const surat = rows[0];
    if (surat.file_path && fs.existsSync(path.join('public/uploads', surat.file_path))) {
      fs.unlinkSync(path.join('public/uploads', surat.file_path)); // hapus file
    }

    await db.query('DELETE FROM surat_masuk WHERE id = ?', [req.params.id]);
    req.flash('success', 'Surat masuk berhasil dihapus');
    res.redirect('/suratmasuk');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal menghapus surat masuk');
    res.redirect('/suratmasuk');
  }
};

module.exports = { getAll, showAddForm, create, editForm, update, remove };
