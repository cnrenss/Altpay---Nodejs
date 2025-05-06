const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const PaymentLink = require('../models/PaymentLink')(sequelize, DataTypes);

exports.createLink = async (req, res) => {
    try {
        const { customerName, amount, description } = req.body;
        console.log('gelen veri:', req.body); // <-- eklendi
        const newLink = await PaymentLink.create({ customerName, amount, description });
        res.status(201).json(newLink);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Link oluşturulamadı.' });
    }
};

exports.getLinkByUuid = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link || !link.isActive) {
            return res.status(410).json({ message: 'Link geçersiz veya iptal edilmiş.' });
        }

        res.json(link);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Link kontrolü başarısız.' });
    }
};

exports.cancelLink = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link) return res.status(404).json({ message: 'Link bulunamadı.' });

        link.isActive = false;
        await link.save();

        res.json({ message: 'Link iptal edildi.', link });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'İptal işlemi sırasında hata oluştu.' });
    }
};

exports.activateLink = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link) return res.status(404).json({ message: 'Link bulunamadı.' });

        link.isActive = true;
        await link.save();

        res.json({ message: 'Link aktifleştirildi.', link });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Aktif etme sırasında hata oluştu.' });
    }
};
