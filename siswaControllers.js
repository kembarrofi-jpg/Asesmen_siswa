
const db = require('../config/database');

// Proses menyimpan pengajuan siswa
exports.simpanPengajuan = async (req, res) => {
    try {
        const {
            alamat,
            status_tinggal,
            kondisi_hunian,
            kondisi_keluarga,
            kendala
        } = req.body;

        const user_id = req.session.user.id;

        if (!alamat || !status_tinggal || !kondisi_hunian || !kondisi_keluarga) {
            return res.status(400).send('Mohon lengkapi formulir terlebih dahulu.');
        }

        // Mengambil nama file foto
        const foto = req.file ? req.file.filename : null;

        await db.execute(
            `INSERT INTO pengajuan
            (user_id, alamat, status_tinggal, kondisi_hunian, kondisi_keluarga, kendala, foto)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                alamat = VALUES(alamat),
                status_tinggal = VALUES(status_tinggal),
                kondisi_hunian = VALUES(kondisi_hunian),
                kondisi_keluarga = VALUES(kondisi_keluarga),
                kendala = VALUES(kendala),
                foto = COALESCE(VALUES(foto), foto)`,
            [
                user_id,
                alamat,
                status_tinggal,
                kondisi_hunian,
                kondisi_keluarga,
                kendala || null,
                foto
            ]
        );

        res.redirect('/siswa?berhasil=1');

    } catch (error) {
        console.error(error);
        res.status(500).send('Terjadi kesalahan saat menyimpan pengajuan.');
    }
};
