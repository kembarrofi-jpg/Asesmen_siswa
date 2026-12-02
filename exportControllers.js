
const db = require('../config/database');
const ExcelJS = require('exceljs');

exports.exportExcel = async (req, res) => {
    try {
        const [data] = await db.execute(`
            SELECT users.nama, users.kelas, pengajuan.*
            FROM pengajuan
            JOIN users ON pengajuan.user_id = users.id
        `);

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Data Siswa');

        sheet.mergeCells('A1:I1');
        sheet.getCell('A1').value = 'SMART SCHOOL - SMK NEGERI 8 MALANG';
        sheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF2563EB' } };
        sheet.getCell('A1').alignment = { horizontal: 'center' };

        sheet.addRow([]);
        sheet.addRow(['Nama', 'Kelas', 'Alamat', 'Status Tinggal', 'Hunian', 'Keluarga', 'Kendala', 'Status', 'Pesan Siswa']);

        sheet.columns = [
            { width: 25 }, { width: 15 }, { width: 30 },
            { width: 22 }, { width: 20 }, { width: 22 },
            { width: 30 }, { width: 22 }, { width: 30 }
        ];

        sheet.getRow(3).eachCell(cell => {
            cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
            cell.alignment = { horizontal: 'center' };
        });

        data.forEach(item => {
            sheet.addRow([
                item.nama,
                item.kelas || '-',
                item.alamat,
                item.status_tinggal,
                item.kondisi_hunian,
                item.kondisi_keluarga,
                item.kendala || '-',
                item.status,
                item.pesan_siswa || '-'
            ]);
        });

        sheet.autoFilter = 'A3:I3';

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=data_pengajuan_siswa.xlsx');

        await workbook.xlsx.write(res);
        res.end();

        await db.execute(
            'INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)',
            [req.session.user.id, 'ekspor']
        );

    } catch (error) {
        console.error(error);
        if (!res.headersSent) res.status(500).send('Gagal mengunduh Excel.');
    }
};
