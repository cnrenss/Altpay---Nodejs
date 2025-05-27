// routes/applicationRoutes.js
const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const verifyToken = require('../middleware/verifyToken');
const upload = require('../middleware/upload');

router.post('/submit-documents',
    verifyToken,
    upload.fields([
        { name: 'fileTax', maxCount: 1 },
        { name: 'fileSignature', maxCount: 1 },
        { name: 'fileActivity', maxCount: 1 },
    ]),
    applicationController.uploadDocuments
);

// Başvuru oluşturma
router.post('/', verifyToken, applicationController.createApplication);

// Başvuru durumunu getirme
router.get('/status', verifyToken, applicationController.getApplicationStatus);

// Admin: başvuru onayı/güncelleme
router.patch('/:id/status', verifyToken, applicationController.updateStatus);

router.get('/check-iban', verifyToken, applicationController.checkIban);
module.exports = router;