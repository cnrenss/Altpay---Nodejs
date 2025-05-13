const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');

// Artık verifyToken kullanılmayacak burada
router.get('/', linkController.getAllLinks);
router.post('/', linkController.createLink);
router.get('/:uuid', linkController.getLinkByUuid);
router.patch('/:uuid/status', linkController.updateStatus);
router.patch('/:uuid/cancel', linkController.cancelLink);
router.patch('/:uuid/activate', linkController.activateLink);
router.post('/:uuid/pay', linkController.processPayment);

module.exports = router;