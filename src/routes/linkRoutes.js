const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');
const verifyToken = require('../middleware/verifyToken');

/**
 * @swagger
 * tags:
 *   name: Link
 *   description: Ödeme linki işlemleri
 */

/**
 * @swagger
 * /link/:
 *   get:
 *     summary: Giriş yapan kullanıcıya ait tüm linkleri getir (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Link listesi döner
 */
router.get('/', verifyToken, linkController.getAllLinks);

/**
 * @swagger
 * /link/:
 *   post:
 *     summary: Yeni ödeme linki oluştur (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerName
 *               - customerPhone
 *               - amount
 *             properties:
 *               customerName:
 *                 type: string
 *               customerPhone:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Link başarıyla oluşturuldu
 */
router.post('/', verifyToken, linkController.createLink);

/**
 * @swagger
 * /link/{uuid}:
 *   get:
 *     summary: UUID ile ödeme linki getir (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         required: true
 *         description: Linkin UUID değeri
 *     responses:
 *       200:
 *         description: Link bilgileri döner
 *       410:
 *         description: Link geçersiz veya iptal edilmiş
 */
router.get('/:uuid', verifyToken, linkController.getLinkByUuid);

/**
 * @swagger
 * /link/{uuid}/status:
 *   patch:
 *     summary: Linkin durumunu güncelle (aktif, pasif, tamamlandi) (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [aktif, pasif, tamamlandi]
 *     responses:
 *       200:
 *         description: Durum güncellendi
 */
router.patch('/:uuid/status', verifyToken, linkController.updateStatus);

/**
 * @swagger
 * /link/{uuid}/cancel:
 *   patch:
 *     summary: Linki iptal et (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Link iptal edildi
 */
router.patch('/:uuid/cancel', verifyToken, linkController.cancelLink);

/**
 * @swagger
 * /link/{uuid}/activate:
 *   patch:
 *     summary: Linki tekrar aktif hale getir (Token Gerekli)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Link aktifleştirildi
 */
router.patch('/:uuid/activate', verifyToken, linkController.activateLink);

/**
 * @swagger
 * /link/{uuid}/pay:
 *   post:
 *     summary: Kart bilgisi ile ödeme yap (Token Gerekmez)
 *     tags: [Link]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cardNumber
 *               - expiryDate
 *               - cvv
 *             properties:
 *               cardNumber:
 *                 type: string
 *               expiryDate:
 *                 type: string
 *               cvv:
 *                 type: string
 *     responses:
 *       200:
 *         description: Ödeme başarılı
 *       400:
 *         description: Kart bilgileri geçersiz
 */
router.post('/:uuid/pay',  linkController.processPayment);

module.exports = router;
