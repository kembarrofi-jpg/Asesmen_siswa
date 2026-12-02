
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },

    filename: (req, file, cb) => {
        const namaFile = crypto.randomBytes(16).toString('hex');
        const ekstensi = path.extname(file.originalname);

        cb(null, namaFile + ekstensi);
    }
});

const upload = multer({
    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const tipeDiizinkan = ['image/jpeg', 'image/png'];

        if (tipeDiizinkan.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Foto harus berformat JPG atau PNG.'));
        }
    }
});

module.exports = upload;
