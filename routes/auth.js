const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const csrf = require('csurf');
const db = require('../config/database');

// === CSRF Protection ===
const csrfProtection = csrf({ cookie: false });

// === GET Login Page ===
router.get('/login', csrfProtection, (req, res) => {
  res.render('auth/login', {
    title: 'Login',
    csrfToken: req.csrfToken(), // kirim token ke view
    messages: req.flash()
  });
});

// === POST Login (Proses) ===
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').notEmpty().withMessage('Password wajib diisi')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect('/auth/login');
    }

    const { email, password } = req.body;
    try {
      const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      if (users.length === 0) {
        req.flash('error', 'Email tidak ditemukan');
        return res.redirect('/auth/login');
      }

      const user = users[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        req.flash('error', 'Password salah');
        return res.redirect('/auth/login');
      }

      // Simpan sesi pengguna
      req.session.userId = user.id;
      req.session.userName = user.name;
      req.session.userRole = user.role;

      req.flash('success', 'Login berhasil');
      res.redirect('/admin/dashboard');
    } catch (err) {
      console.error(err);
      req.flash('error', 'Terjadi kesalahan server');
      res.redirect('/auth/login');
    }
  }
);

// === Logout ===
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
});

module.exports = router;
