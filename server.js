
const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();

// Pengaturan EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static('public'));

// Membaca data formulir
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Pengaturan session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// Menghubungkan route login
const authRoutes = require('./routes/authRoutes');
app.use(authRoutes);

// Menghubungkan route siswa
const siswaRoutes = require('./routes/siswaRoutes');
app.use('/siswa', siswaRoutes);

// Menghubungkan route petugas
const petugasRoutes = require('./routes/petugasRoutes');
app.use('/petugas', petugasRoutes);

// Halaman login
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});
