const express = require('express');
const router = express.Router();
const petugasController = require('../controllers/petugasControllers');
const { cekLogin, cekPetugas } = require('../middleware/authmiddleware');
const exportController = require('../controllers/exportControllers');

router.get('/', cekLogin, cekPetugas, petugasController.dashboard);
router.get('/pengajuan/:id', cekLogin, cekPetugas, petugasController.detailPengajuan);
router.post('/pengajuan/:id', cekLogin, cekPetugas, petugasController.updatePengajuan);
router.get('/export-excel', cekLogin, cekPetugas, exportController.exportExcel);
router.get('/audit-log', cekLogin, cekPetugas, petugasController.auditLog);
router.get('/foto/:id', cekLogin, cekPetugas, petugasController.lihatFoto);
module.exports = router;