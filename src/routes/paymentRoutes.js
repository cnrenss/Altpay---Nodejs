const express = require('express');
const router = express.Router();
const { PaymentLink, Card } = require('../models'); // veya doğrudan require ile tek tek çek

// 1. GET /links/:uuid/pay — Ödeme detaylarını getir
router.get('/:uuid/pay', async (req, res) => {
    const { uuid } = req.params;

    try {
        const link = await PaymentLink.findOne({ where: { uuid } });

        if (!link || link.status === 'pasif') {
            return res.status(404).json({ message: 'Bağlantı geçersiz veya süresi dolmuş.' });
        }

        res.status(200).json({
            name: link.customerName,
            amount: link.amount,
            status: link.status,
            createdAt: link.createdAt,
            uuid: link.uuid
        });
    } catch (err) {
        res.status(500).json({ message: 'Sunucu hatası', error: err.message });
    }
});

// 2. POST /links/:uuid/checkout — Ödeme işlemi
router.post('/:uuid/checkout', async (req, res) => {
    const { uuid } = req.params;
    const { cardHolder, cardNumber, expiryMonth, expiryYear, cvv } = req.body;

    try {
        const link = await PaymentLink.findOne({ where: { uuid } });
        if (!link || link.status !== 'aktif') {
            return res.status(400).json({ message: 'Geçersiz veya pasif link' });
        }

        const fullExpiry = `${expiryMonth}/${expiryYear.slice(-2)}`;

        const cardExists = await Card.findOne({
            where: {
                cardNumber,
                expiryDate: fullExpiry,
                cvv
            }
        });

        if (!cardExists) {
            await link.update({ paymentCase: 'fail' });
            return res.status(402).json({ status: 'fail', message: 'Kart reddedildi. Lütfen bilgileri kontrol edin.' });
        }

        await link.update({ status: 'tamamlandi', paymentCase: 'success' });
        return res.status(200).json({ status: 'success', message: 'Ödeme başarıyla tamamlandı.' });

    } catch (err) {
        res.status(500).json({ message: 'Sunucu hatası', error: err.message });
    }
});

module.exports = router;