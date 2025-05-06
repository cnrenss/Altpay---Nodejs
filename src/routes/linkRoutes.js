const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');
const verifyToken = require('../middleware/verifyToken');


router.post('/',verifyToken, linkController.createLink);
router.get('/:uuid',verifyToken, linkController.getLinkByUuid);
router.patch('/:uuid/cancel',verifyToken, linkController.cancelLink);
router.patch('/:uuid/activate',verifyToken, linkController.activateLink);

module.exports = router;

