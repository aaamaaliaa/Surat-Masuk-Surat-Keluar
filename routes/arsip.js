const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const arsipController = require('../controllers/arsipController');

// Daftar arsip
router.get('/', requireAuth, arsipController.getAll);

// Cetak arsip ke PDF
router.get('/print', requireAuth, arsipController.printPDF);

module.exports = router;
