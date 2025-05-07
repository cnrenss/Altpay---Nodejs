const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const PaymentLink = require('../models/PaymentLink')(sequelize, DataTypes);

// Yeni link oluşturma
exports.createLink = async (req, res) => {
    try {
        const { customerName, amount, description } = req.body;
        const userId = req.user.userId; // token'dan gelen kullanıcı ID

        console.log('gelen veri:', req.body);

        const newLink = await PaymentLink.create({
            customerName,
            amount,
            description,
            userId, // linki oluşturan kullanıcı
        });

        res.status(201).json(newLink);
    } catch (error) {
        console.error('Link oluşturma hatası:', error);
        res.status(500).json({ message: 'Link oluşturulamadı.' });
    }
};

// Belirli bir linki UUID ile getirme
exports.getLinkByUuid = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link || !link.isActive) {
            return res.status(410).json({ message: 'Link geçersiz veya iptal edilmiş.' });
        }

        res.json(link);
    } catch (err) {
        console.error('UUID ile link getirme hatası:', err);
        res.status(500).json({ message: 'Link kontrolü başarısız.' });
    }
};

// Link iptal etme
exports.cancelLink = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link) return res.status(404).json({ message: 'Link bulunamadı.' });

        link.isActive = false;
        await link.save();

        res.json({ message: 'Link iptal edildi.', link });
    } catch (err) {
        console.error('Link iptal hatası:', err);
        res.status(500).json({ message: 'İptal işlemi sırasında hata oluştu.' });
    }
};

// Link yeniden aktifleştirme
exports.activateLink = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });

        if (!link) return res.status(404).json({ message: 'Link bulunamadı.' });

        link.isActive = true;
        await link.save();

        res.json({ message: 'Link aktifleştirildi.', link });
    } catch (err) {
        console.error('Link aktifleştirme hatası:', err);
        res.status(500).json({ message: 'Aktif etme sırasında hata oluştu.' });
    }
};

// Sadece giriş yapan kullanıcıya ait linkleri getirme
exports.getAllLinks = async (req, res) => {
    try {
        const userId = req.user.userId; // token'dan gelen kullanıcı ID

        const links = await PaymentLink.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']],
        });

        res.json(links);
    } catch (err) {
        console.error('Link listeleme hatası:', err);
        res.status(500).json({ message: 'Linkler alınamadı.' });
    }
};
exports.updateStatus = async (req, res) => {
    try {
        const link = await PaymentLink.findOne({ where: { uuid: req.params.uuid } });
        if (!link) return res.status(404).json({ message: 'Link bulunamadı.' });

        const { status } = req.body;

        // Geçersiz statü kontrolü
        if (!['aktif', 'pasif', 'tamamlandi'].includes(status)) {
            return res.status(400).json({ message: 'Geçersiz status değeri.' });
        }

        // Tamamlanmış link tekrar aktif yapılamaz
        if (link.status === 'tamamlandi') {
            return res.status(400).json({ message: 'Tamamlanan link tekrar değiştirilemez.' });
        }

        // Statü ayarlamaları
        link.status = status;
        if (status === 'aktif') {
            link.isActive = true;
        } else {
            link.isActive = false;
        }

        await link.save();
        res.json({ message: 'Durum güncellendi.', link });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Durum güncelleme hatası.' });
    }
};

