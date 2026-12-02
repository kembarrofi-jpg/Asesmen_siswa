const db = require('../config/database');
const path = require('path');
const fs = require('fs');

// Menampilkan dashboard petugas
exports.dashboard = async (req, res) => {
    try {
        // Menghitung semua pengajuan
        const [total] = await db.execute(
            'SELECT COUNT(*) AS jumlah FROM pengajuan'
        );

        // Menghitung pengajuan yang belum ditinjau
        const [belum] = await db.execute(
            "SELECT COUNT(*) AS jumlah FROM pengajuan WHERE status = 'belum_ditinjau'"
        );

        // Menghitung pengajuan yang sudah selesai
        const [selesai] = await db.execute(
            "SELECT COUNT(*) AS jumlah FROM pengajuan WHERE status = 'selesai'"
        );

        // Mengambil daftar pengajuan dan nama siswa
        const [pengajuan] = await db.execute(`
            SELECT
                pengajuan.id,
                users.nama,
                users.kelas,
                pengajuan.status,
                pengajuan.updated_at
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            ORDER BY pengajuan.updated_at DESC
        `);

        // Mencatat aktivitas petugas
        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'lihat']
        );

        res.render('petugas', {
            user: req.session.user,
            total: total[0].jumlah,
            belum: belum[0].jumlah,
            selesai: selesai[0].jumlah,
            pengajuan: pengajuan
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menampilkan dashboard petugas.');
    }
};

// Menampilkan detail pengajuan siswa
exports.detailPengajuan = async (req, res) => {
    try {
        const id = req.params.id;

        const [hasil] = await db.execute(
            `SELECT
                pengajuan.*,
                users.nama,
                users.kelas
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
            WHERE pengajuan.id = ?`,
            [id]
        );

        if (hasil.length === 0) {
            return res.status(404).send('Pengajuan tidak ditemukan.');
        }

        res.render('detailPengajuan', {
            pengajuan: hasil[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menampilkan detail pengajuan.');
    }
};

exports.updatePengajuan = async (req, res) => {
    try {
        const id = req.params.id;
        const { status, pesan_siswa, catatan_internal } = req.body;

        const daftarStatus = [
            'belum_ditinjau',
            'perlu_komunikasi',
            'dirujuk_bk',
            'dalam_pendampingan',
            'selesai'
        ];

        if (!daftarStatus.includes(status)) {
            return res.status(400).send('Status tidak valid.');
        }

        await db.execute(
            `UPDATE pengajuan
             SET status = ?, pesan_siswa = ?, catatan_internal = ?
             WHERE id = ?`,
            [status, pesan_siswa, catatan_internal, id]
        );

        await db.execute(
            'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
            [req.session.user.id, 'ubah', id]
        );

        res.redirect('/petugas');

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menyimpan perubahan.');
    }
};

// Menampilkan halaman audit log
exports.auditLog = async (req, res) => {
    try {
        const [aktivitas] = await db.execute(`
            SELECT
                audit_log.id,
                users.nama,
                audit_log.aksi,
                audit_log.pengajuan_id,
                audit_log.waktu
            FROM audit_log
            JOIN users ON audit_log.user_id = users.id
            ORDER BY audit_log.waktu DESC
        `);

        res.render('auditLog', {
            aktivitas: aktivitas
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menampilkan audit log.');
    }
};

// Menampilkan foto pendukung siswa
exports.lihatFoto = async (req, res) => {
    try {
        const id = req.params.id;

        const [hasil] = await db.execute(
            'SELECT foto FROM pengajuan WHERE id = ?',
            [id]
        );

        if (hasil.length === 0 || !hasil[0].foto) {
            return res.status(404).send('Foto tidak ditemukan.');
        }

        const lokasiFoto = path.join(
            __dirname,
            '../uploads',
            hasil[0].foto
        );

        if (!fs.existsSync(lokasiFoto)) {
            return res.status(404).send('File foto tidak ditemukan.');
        }

        res.sendFile(lokasiFoto);

    } catch (error) {
        console.error(error);
        res.status(500).send('Gagal menampilkan foto.');
    }
};