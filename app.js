require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const csrf = require('csurf');
const { requireAuth } = require('./middleware/auth');

// === Import Routes ===
const authRoutes = require('./routes/auth');
const suratMasukRoutes = require('./routes/suratmasuk');
const suratKeluarRoutes = require('./routes/suratkeluar');
const arsipRoutes = require('./routes/arsip');
const laporanRoutes = require('./routes/laporan');
const { getDashboard } = require('./controllers/dashboardController');

const app = express();
const PORT = process.env.PORT || 3000;

// === Middleware Dasar ===
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'secretKey',
  resave: false,
  saveUninitialized: false,
}));
app.use(flash());

// === CSRF Protection ===
// Catatan: Jangan aktifkan CSRF global bila ada route pakai multer.
// Kita aktifkan secara selective di route yang perlu.
const csrfProtection = csrf({ cookie: false });

// === View Engine & Layouts ===
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);

// === Static Folder ===
app.use(express.static('public'));

// === ROUTES ===

// Auth routes (login/logout)
app.use('/auth', csrfProtection, authRoutes);

// Surat Masuk & Keluar — proteksi pakai requireAuth, 
// CSRF di-handle langsung di dalam file route masing-masing.
app.use('/suratmasuk', requireAuth, suratMasukRoutes);
app.use('/suratkeluar', requireAuth, suratKeluarRoutes);
app.use('/arsip', requireAuth, arsipRoutes);
app.use('/laporan', requireAuth, laporanRoutes);


// === DASHBOARD ===
app.get('/admin/dashboard', requireAuth, csrfProtection, getDashboard);

// === ROOT Redirect ===
app.get('/', (req, res) => {
  if (req.session.userId) return res.redirect('/admin/dashboard');
  res.redirect('/auth/login');
});

// === 404 Page ===
app.use((req, res) => {
  res.status(404).render('errors/404', {
    title: 'Halaman Tidak Ditemukan',
    layout: false,
  });
});

// === START SERVER ===
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
