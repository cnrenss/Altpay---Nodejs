const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const PaymentLink = require('../models/PaymentLink')(sequelize, DataTypes);
const Card = require('../models/Card')(sequelize, DataTypes);
// Yeni link oluşturma
exports.createLink = async (req, res) => {
    try {
        const { customerName, amount, description,customerPhone } = req.body;
        const name = customerName?.trim();
        const nameParts = name?.split(/\s+/) || [];

        if (!name || nameParts.length < 2) {
            return res.status(400).json({ message: 'Lütfen hem ad hem soyad giriniz.' });
        }

        if (!/^[a-zA-ZçÇğĞıİöÖşŞüÜ\s]+$/.test(name)) {
            return res.status(400).json({ message: 'Ad Soyad sadece harflerden oluşmalıdır.' });
        }
        const userId = req.user.userId; // token'dan gelen kullanıcı ID

        const phoneRegex = /^05\d{9}$/;
        if (!phoneRegex.test(customerPhone)) {
            return res.status(400).json({ message: 'Telefon numarası 05XXXXXXXXX formatında olmalıdır.' });
        }
        const amountRegex = /^(?!0+(\.0+)?$)\d+(\.\d{1,2})?$/;
        if (!amountRegex.test(amount)) {
            return res.status(400).json({message:'Tutar 0 TL Olamaz!'})
        }
        if (!customerName || customerName.trim() === '') {
            return res.status(400).json({ message: 'Müşteri ismi boş bırakılamaz' });
        }
        const customerNameRegex = /^[a-zA-ZğüşöçıİĞÜŞÖÇ\s]+$/;
        if (!customerNameRegex.test(customerName)) {
            return res.status(400).json({ message: 'Müşteri ismi sadece harflerden oluşabilir.' });
        }



        console.log('gelen veri:', req.body);

        const newLink = await PaymentLink.create({
            customerName,
            customerPhone,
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

        if (!['aktif', 'pasif', 'tamamlandi'].includes(status)) {
            return res.status(400).json({ message: 'Geçersiz status değeri.' });
        }

        if (link.status === 'tamamlandi') {
            return res.status(400).json({ message: 'Tamamlanan link tekrar değiştirilemez.' });
        }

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
exports.processPayment = async (req, res) => {
    const { cardNumber, expiryDate, cvv } = req.body;
    const { uuid } = req.params;

    try {
        // Link kontrolü
        const link = await PaymentLink.findOne({ where: { uuid } });
        if (!link || !link.isActive) {
            return res.status(410).json({ message: 'Link geçersiz veya iptal edilmiş.' });
        }

        // Kart doğrulama
        const card = await Card.findOne({ where: { cardNumber, expiryDate, cvv } });
        if (!card) {
            // Girilen kartın son 4 hanesini al ve sakla
            link.cardNumber = cardNumber.slice(-4).padStart(cardNumber.length, '*');
            link.paymentCase = 'failed';
            link.isActive = false;
            link.status = 'pasif';
            await link.save();
            return res.status(400).json({ message: 'Kart bilgileri geçersiz. Ödeme başarısız.' });
        }

        // Ödeme başarılı → Link güncelle
        link.paymentCase = 'success';
        link.isActive = false;
        link.status='tamamlandi';

        // Sadece son 4 haneyi sakla
        link.cardNumber = cardNumber.slice(-4).padStart(cardNumber.length, '*');

        await link.save();

        res.status(200).json({
            message: 'Ödeme başarılı',
            link: {
                customerName: link.customerName,
                amount: link.amount,
                description: link.description,
                createdAt: link.createdAt,
                status: link.status,
                isActive: link.isActive,
                paymentCase: link.paymentCase,
            },
        });
    } catch (err) {
        console.error('Ödeme hatası:', err);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};

