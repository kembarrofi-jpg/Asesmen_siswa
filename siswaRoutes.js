
const express = require('express');
const router = express.Router();

const siswaController = require('../controllers/siswaControllers');
const { cekLogin, cekSiswa } = require('../middleware/authmiddleware');
const db = require('../config/database');
const upload = require('../config/upload');

// Menampilkan halaman Dashboard Siswa
router.get('/', cekLogin, cekSiswa, async (req, res) => {
    try {
        const user_id = req.session.user.id;

        const [pengajuan] = await db.execute(
            'SELECT * FROM pengajuan WHERE user_id = ?',
            [user_id]
        );

        res.render('siswa', {
            user: req.session.user,
            pengajuan: pengajuan[0] || null
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menampilkan dashboard.');
    }
});

// Menyimpan pengajuan beserta foto
router.post(
    '/pengajuan',
    cekLogin,
    cekSiswa,
    upload.single('foto'),
    siswaController.simpanPengajuan
);

module.exports = router;
