const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');
const verifyToken = require('../middleware/verifyToken');
//Tüm Link Listeleme Endpoint
router.get('/', verifyToken, linkController.getAllLinks);
// Link Oluşturma
router.post('/',verifyToken, linkController.createLink);
// uuid'si olan linki gösterme
router.get('/:uuid',verifyToken, linkController.getLinkByUuid);
// status durumunu güncelleme
router.patch('/:uuid/status',verifyToken, linkController.updateStatus);
// linki iptal eetme
router.patch('/:uuid/cancel',verifyToken, linkController.cancelLink);
// linki aktif etme
router.patch('/:uuid/activate',verifyToken, linkController.activateLink);
// ödeme sayfasına yönlendirme
router.post('/:uuid/pay', verifyToken, linkController.processPayment);

module.exports = router;

