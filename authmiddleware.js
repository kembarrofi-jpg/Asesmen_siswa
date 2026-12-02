// Memeriksa apakah pengguna sudah login
function cekLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/');
    }
    next();
}

// Memeriksa apakah pengguna adalah petugas
function cekPetugas(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'petugas') {
        return res.status(403).send('Kamu tidak memiliki akses ke halaman ini!');
    }
    next();
}
// Memeriksa apakah pengguna adalah siswa
function cekSiswa(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'siswa') {
        return res.status(403).send('Kamu tidak memiliki akses ke halaman ini!');
    }
    next();
}
module.exports = { cekLogin, cekPetugas, cekSiswa };
