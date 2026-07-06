const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const laporanController = require('../controllers/laporanController');

// Tampilkan halaman laporan
router.get('/', requireAuth, laporanController.index);

// Export ke PDF
router.get('/export/pdf', requireAuth, laporanController.exportPDF);

module.exports = router;
