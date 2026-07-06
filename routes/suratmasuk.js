const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const csrf = require('csurf');
const { requireAuth } = require('../middleware/auth');
const suratMasukController = require('../controllers/suratMasukController');

// === Konfigurasi Upload File ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads'); // Pastikan folder ini ada
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // nama unik
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Hanya file PDF/JPG/PNG yang diizinkan.'));
    }
    cb(null, true);
  },
});

// === CSRF Protection hanya untuk form GET ===
const csrfProtection = csrf({ cookie: false });

// === Validasi Input ===
const validateSurat = [
  body('no_surat').notEmpty().withMessage('Nomor surat wajib diisi'),
  body('tgl_surat').notEmpty().withMessage('Tanggal surat wajib diisi'),
  body('pengirim').notEmpty().withMessage('Pengirim wajib diisi'),
  body('perihal').notEmpty().withMessage('Perihal wajib diisi'),
];

// === ROUTES ===

// List semua surat masuk
router.get('/', requireAuth, suratMasukController.getAll);

// Form tambah surat masuk (CSRF aktif di sini)
router.get('/add', requireAuth, csrfProtection, suratMasukController.showAddForm);

// Proses tambah surat masuk (pakai multer, tanpa CSRF global)
router.post('/add', requireAuth, upload.single('lampiran'), validateSurat, suratMasukController.create);

// Form edit surat masuk (CSRF aktif di sini)
router.get('/edit/:id', requireAuth, csrfProtection, suratMasukController.editForm);

// Proses update surat masuk
router.post('/edit/:id', requireAuth, upload.single('lampiran'), validateSurat, suratMasukController.update);

// Hapus surat masuk
router.get('/delete/:id', requireAuth, suratMasukController.remove);

module.exports = router;
