
    const db = require('../config/database');
    const bcrypt = require('bcrypt');

    // Proses login
    exports.login = async (req, res) => {
        try {
            const { username, password } = req.body;
            // Mencari akun berdasarkan username
            const [users] = await db.execute(
                'SELECT id, nama, username, password, role FROM users WHERE username = ?',
                [username]
            );
            if (users.length === 0) {
                return res.send('Username atau password salah. <a href="/">Kembali</a>');
            }
            const user = users[0];
            // Memeriksa password
            const cocok = await bcrypt.compare(password, user.password);

            if (!cocok) {
                return res.send('Username atau password salah. <a href="/">Kembali</a>');
            }
            // Menyimpan data login ke session
            req.session.user = {
                id: user.id,
                nama: user.nama,
                username: user.username,
                role: user.role
            };
            // Mencatat aktivitas login
            await db.execute(
                'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
                [user.id, 'login']
            );
            // Mengarahkan sesuai role
            if (user.role === 'petugas') {
                return res.redirect('/petugas');
            }
            res.redirect('/siswa');
        } catch (error) {   
            console.log(error);
            res.status(500).send('Terjadi kesalahan pada server.');
        }
    };
    // Proses logout
    exports.logout = (req, res) => {
        req.session.destroy(() => {
            res.redirect('/');
        });
    };


// Proses register siswa
exports.register = async (req, res) => {
    try {
        const { nama, username, kelas, password } = req.body;

        const [cekUser] = await db.execute(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );

        if (cekUser.length > 0) {
            return res.send(
                'Username sudah digunakan. <a href="/">Kembali</a>'
            );
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const [hasil] = await db.execute(
            `INSERT INTO users (nama, username, password, role, kelas)
             VALUES (?, ?, ?, ?, ?)`,
            [nama, username, hashPassword, 'siswa', kelas]
        );

        // Otomatis membuat sesi login
        req.session.user = {
            id: hasil.insertId,
            nama: nama,
            username: username,
            role: 'siswa'
        };

        // Langsung masuk dashboard siswa
        res.redirect('/siswa');

    } catch (error) {
        console.error(error);
        res.status(500).send('Terjadi kesalahan saat membuat akun.');
    }
};