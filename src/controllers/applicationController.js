const sequelize = require('../config/db');
const Application = require('../models/Application')(sequelize, require('sequelize').DataTypes); // ✅ Doğru


exports.createApplication = async (req, res) => {
    try {
        const userId = req.user.userId;
        let {
            vkn,
            companyName,
            brandName,
            iban,
        } = req.body;

        // IBAN'ı temizle
        iban = iban?.replace(/\s/g, '').toUpperCase();

        // ✅ IBAN sistemde var mı kontrolü
        const existingIban = await Application.findOne({ where: { iban } });
        if (existingIban) {
            return res.status(400).json({ message: 'Bu IBAN zaten sistemde kayıtlı. Lütfen başka bir IBAN giriniz.' });
        }

        const newApp = await Application.create({
            vkn,
            companyName,
            brandName,
            iban,
            status: 'pending',
            userId,
        });

        res.status(201).json(newApp);
    } catch (err) {
        console.error('Başvuru hatası:', err);
        res.status(500).json({ message: 'Başvuru yapılamadı.' });
    }
};
exports.checkIban = async (req, res) => {
    const { iban } = req.query;

    if (!iban) {
        return res.status(400).json({ message: 'IBAN parametresi gerekli.' });
    }

    try {
        const existing = await Application.findOne({ where: { iban } });
        if (existing) {
            return res.json({ exists: true });
        } else {
            return res.json({ exists: false });
        }
    } catch (err) {
        console.error('IBAN kontrol hatası:', err);
        return res.status(500).json({ message: 'Sunucu hatası' });
    }
};
exports.getApplicationStatus = async (req, res) => {
    try {
        const userId = req.user.userId;
        const app = await Application.findOne({ where: { userId } });

        if (!app) return res.json({ status: 'none' });

        return res.json({ status: app.status });
    } catch (err) {
        res.status(500).json({ message: 'Başvuru durumu alınamadı.' });
    }
};

exports.getApplicationStatus = async (req, res) => {
    try {
        const userId = req.user.userId;
        const app = await Application.findOne({ where: { userId } });

        if (!app) return res.json({ status: 'none' });

        return res.json({ status: app.status });
    } catch (err) {
        res.status(500).json({ message: 'Başvuru durumu alınamadı.' });
    }
};
exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const app = await Application.findByPk(id);
        if (!app) return res.status(404).json({ message: 'Başvuru bulunamadı.' });

        app.status = status;
        await app.save();

        res.json({ message: 'Durum güncellendi.' });
    } catch (err) {
        res.status(500).json({ message: 'Durum güncellenemedi.' });
    }
};

exports.uploadDocuments = async (req, res) => {
    console.log("📦 Gelen dosyalar:", req.files); // ✅ Artık dolu
    console.log("📩 req.body:", req.body);         // ✅ Şu an boş, normal

    try {
        const userId = req.user.userId;
        const application = await Application.findOne({ where: { userId } });

        if (!application) return res.status(404).json({ message: 'Başvuru bulunamadı.' });

        const files = req.files;

        if (files.fileTax) {
            application.fileTax = files.fileTax[0].filename;
            application.fileTaxType = files.fileTax[0].mimetype;
        }

        if (files.fileSignature) {
            application.fileSignature = files.fileSignature[0].filename;
            application.fileSignatureType = files.fileSignature[0].mimetype;
        }

        if (files.fileActivity) {
            application.fileActivity = files.fileActivity[0].filename;
            application.fileActivityType = files.fileActivity[0].mimetype;
        }

        await application.save();

        res.json({ message: '✅ Dosyalar yüklendi ve güncellendi.', application });

    } catch (err) {
        console.error('📛 Dosya yükleme hatası:', err);
        res.status(500).json({ message: 'Dosyalar yüklenemedi.' });
    }
};










