const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');
const verifyToken = require('../middleware/verifyToken');

// 🔐 Kullanıcı paneli (sadece giriş yapan kullanıcılar)
router.get('/', verifyToken, linkController.getAllLinks);
router.post('/', verifyToken, linkController.createLink);
router.patch('/:uuid/status', verifyToken, linkController.updateStatus);
router.patch('/:uuid/cancel', verifyToken, linkController.cancelLink);
router.patch('/:uuid/activate', verifyToken, linkController.activateLink);

// 🌐 Müşteri tarafı (herkese açık - token gerekmez)
router.get('/:uuid', linkController.getLinkByUuid);
router.post('/:uuid/pay', linkController.processPayment);

module.exports = router;
