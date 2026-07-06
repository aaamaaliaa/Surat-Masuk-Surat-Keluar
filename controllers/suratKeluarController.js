const db = require('../config/database');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');

// ========================================================
// LIST SURAT KELUAR
// ========================================================
const getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_keluar ORDER BY id DESC');
    res.render('suratkeluar/index', {
      layout: 'admin',
      title: 'Surat Keluar',
      activePage: 'suratkeluar',
      suratKeluar: rows,
      messages: req.flash()
    });
  } catch (error) {
    console.error(error);
    req.flash('error', 'Gagal menampilkan data surat keluar');
    res.redirect('/admin/dashboard');
  }
};

// ========================================================
// FORM TAMBAH SURAT KELUAR
// ========================================================
const showAddForm = (req, res) => {
  try {
    res.render('suratkeluar/add', {
      layout: 'admin',
      title: 'Tambah Surat Keluar',
      activePage: 'suratkeluar',
      csrfToken: req.csrfToken(), // ✅ tambahkan ini
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal menampilkan form tambah');
    res.redirect('/suratkeluar');
  }
};

// ========================================================
// TAMBAH SURAT KELUAR
// ========================================================
const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(', '));
    return res.redirect('/suratkeluar/add');
  }

  const { no_surat, tgl_surat, penerima, perihal, keterangan } = req.body;
  const file_path = req.file ? req.file.filename : null;

  try {
    await db.query(
      'INSERT INTO surat_keluar (no_surat, tgl_surat, penerima, perihal, keterangan, file_path) VALUES (?, ?, ?, ?, ?, ?)',
      [no_surat, tgl_surat, penerima, perihal, keterangan, file_path]
    );
    req.flash('success', 'Surat keluar berhasil ditambahkan');
    res.redirect('/suratkeluar');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal menambahkan surat keluar');
    res.redirect('/suratkeluar/add');
  }
};

// ========================================================
// FORM EDIT SURAT KELUAR
// ========================================================
const editForm = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_keluar WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratkeluar');
    }

    res.render('suratkeluar/edit', {
      layout: 'admin',
      title: 'Edit Surat Keluar',
      activePage: 'suratkeluar',
      surat: rows[0],
      csrfToken: req.csrfToken(), // ✅ tambahkan ini
      messages: req.flash()
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Terjadi kesalahan saat mengambil data');
    res.redirect('/suratkeluar');
  }
};

// ========================================================
// UPDATE SURAT KELUAR
// ========================================================
const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error', errors.array().map(err => err.msg).join(', '));
    return res.redirect(`/suratkeluar/edit/${req.params.id}`);
  }

  const { no_surat, tgl_surat, penerima, perihal, keterangan } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM surat_keluar WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratkeluar');
    }

    const surat = rows[0];
    let file_path = surat.file_path;

    // Jika user upload file baru → hapus file lama
    if (req.file) {
      if (file_path && fs.existsSync(path.join('public/uploads', file_path))) {
        fs.unlinkSync(path.join('public/uploads', file_path));
      }
      file_path = req.file.filename;
    }

    await db.query(
      'UPDATE surat_keluar SET no_surat=?, tgl_surat=?, penerima=?, perihal=?, keterangan=?, file_path=? WHERE id=?',
      [no_surat, tgl_surat, penerima, perihal, keterangan, file_path, req.params.id]
    );

    req.flash('success', 'Surat keluar berhasil diperbarui');
    res.redirect('/suratkeluar');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal memperbarui surat keluar');
    res.redirect(`/suratkeluar/edit/${req.params.id}`);
  }
};

// ========================================================
// HAPUS SURAT KELUAR
// ========================================================
const remove = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat_keluar WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      req.flash('error', 'Surat tidak ditemukan');
      return res.redirect('/suratkeluar');
    }

    const surat = rows[0];
    if (surat.file_path && fs.existsSync(path.join('public/uploads', surat.file_path))) {
      fs.unlinkSync(path.join('public/uploads', surat.file_path)); // hapus file
    }

    await db.query('DELETE FROM surat_keluar WHERE id = ?', [req.params.id]);
    req.flash('success', 'Surat keluar berhasil dihapus');
    res.redirect('/suratkeluar');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Gagal menghapus surat keluar');
    res.redirect('/suratkeluar');
  }
};

module.exports = { getAll, showAddForm, create, editForm, update, remove };
