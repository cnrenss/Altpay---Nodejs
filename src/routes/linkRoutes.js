const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');
const verifyToken = require('../middleware/verifyToken');
//Link Listeleme Endpoint
router.get('/', verifyToken, linkController.getAllLinks);

router.post('/',verifyToken, linkController.createLink);
router.get('/:uuid',verifyToken, linkController.getLinkByUuid);
router.patch('/:uuid/status',verifyToken, linkController.updateStatus);
router.patch('/:uuid/cancel',verifyToken, linkController.cancelLink);
router.patch('/:uuid/activate',verifyToken, linkController.activateLink);
router.post('/:uuid/pay', verifyToken, linkController.processPayment);

module.exports = router;

