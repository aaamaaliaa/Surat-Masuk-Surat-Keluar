const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const csrf = require('csurf');
const { requireAuth } = require('../middleware/auth');
const suratKeluarController = require('../controllers/suratKeluarController');

// === Konfigurasi Upload File ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads'); // Pastikan folder ada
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
  body('penerima').notEmpty().withMessage('Penerima wajib diisi'),
  body('perihal').notEmpty().withMessage('Perihal wajib diisi'),
];

// === ROUTES ===

// Tampilkan semua surat keluar
router.get('/', requireAuth, suratKeluarController.getAll);

// Form tambah surat keluar (pakai CSRF)
router.get('/add', requireAuth, csrfProtection, suratKeluarController.showAddForm);

// Tambah surat keluar (pakai upload file)
router.post('/add', requireAuth, upload.single('lampiran'), validateSurat, suratKeluarController.create);

// Form edit surat keluar (pakai CSRF)
router.get('/edit/:id', requireAuth, csrfProtection, suratKeluarController.editForm);

// Update surat keluar (boleh upload file baru)
router.post('/edit/:id', requireAuth, upload.single('lampiran'), validateSurat, suratKeluarController.update);

// Hapus surat keluar
router.get('/delete/:id', requireAuth, suratKeluarController.remove);

module.exports = router;
