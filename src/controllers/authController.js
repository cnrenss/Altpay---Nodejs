const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const sequelize = require('../config/db');
const User = require('../models/User');
const Application = require('../models/Application')(sequelize, require('sequelize').DataTypes);

// İlişki tanımları
User.hasOne(Application, { foreignKey: 'userId' });
Application.belongsTo(User, { foreignKey: 'userId' });

// Kullanıcı Kayıt
exports.register = async (req, res) => {
    try {
        let { name, surname, email, password, phone, iban, companyname, tc } = req.body;
        iban = iban?.replace(/\s/g, '').toUpperCase();
        tc = tc?.toString();

        if (!name) return res.status(400).json({ message: 'Ad alanı zorunludur.' });
        if (!/^[a-zA-ZığüşöçİĞÜŞÖÇ\s]+$/.test(name)) {
            return res.status(400).json({ message: 'Ad yalnızca harf içermelidir.' });
        }

        if (!surname) return res.status(400).json({ message: 'Soyad alanı zorunludur.' });
        if (!/^[a-zA-ZığüşöçİĞÜŞÖÇ\s]+$/.test(surname)) {
            return res.status(400).json({ message: 'Soyad yalnızca harf içermelidir.' });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Geçerli bir e-posta adresi giriniz.' });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Bu e-posta zaten kullanılıyor.' });

        if (!/^05\d{9}$/.test(phone)) {
            return res.status(400).json({ message: 'Geçerli bir telefon numarası giriniz (05xxxxxxxxx).' });
        }

        const existingPhone = await User.findOne({ where: { phone } });
        if (existingPhone) return res.status(400).json({ message: 'Bu telefon numarası zaten kullanılıyor.' });

        if (!/^\d{6}$/.test(password) || password.startsWith('0')) {
            return res.status(400).json({ message: 'Şifre 6 haneli ve sadece rakamlardan oluşmalı, 0 ile başlayamaz.' });
        }

        if (!/^[1-9][0-9]{10}$/.test(tc)) {
            return res.status(400).json({ message: 'Geçerli bir TC Kimlik Numarası giriniz.' });
        }

        const existingTC = await User.findOne({ where: { tc } });
        if (existingTC) return res.status(400).json({ message: 'Bu TC Kimlik Numarası zaten kullanılıyor.' });

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            surname,
            email,
            phone,
            password: hashedPassword,
            tc,
        });

        return res.status(201).json({ message: 'Kayıt başarılı', userId: newUser.id });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ message: 'Sunucu hatası' });
    }
};

// Giriş
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        return res.json({ message: 'Giriş başarılı', token });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Sunucu hatası' });
    }
};

// Profil
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await User.findByPk(userId, {
            attributes: ['name', 'surname', 'email', 'phone'],
            include: [
                {
                    model: Application,
                    attributes: ['companyName', 'iban'],
                },
            ],
        });

        if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });

        const userInfo = {
            name: user.name,
            surname: user.surname,
            email: user.email,
            phone: user.phone,
            companyname: user.Application?.companyName || null,
            iban: user.Application?.iban || null,
        };

        res.json(userInfo);
    } catch (error) {
        console.error('Profil alma hatası:', error);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};

// Şifre güncelleme
exports.updatePassword = async (req, res) => {
    const { oldPassword, newPassword, newPasswordRepeat } = req.body;
    const userId = req.user.userId;

    try {
        if (!oldPassword || !newPassword || !newPasswordRepeat) {
            return res.status(400).json({ message: 'Tüm alanlar zorunludur.' });
        }

        if (newPassword !== newPasswordRepeat) {
            return res.status(400).json({ message: 'Yeni şifreler eşleşmiyor.' });
        }

        if (!/^\d{6}$/.test(newPassword) || newPassword.startsWith('0')) {
            return res.status(400).json({ message: 'Yeni şifre 6 haneli ve 0 ile başlamayan rakamlardan oluşmalıdır.' });
        }

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Mevcut şifre hatalı.' });
        if (await bcrypt.compare(newPassword, user.password)) {
            return res.status(400).json({ message: 'Yeni şifre eski şifreyle aynı olamaz.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.json({ message: 'Şifre başarıyla güncellendi.' });
    } catch (error) {
        console.error('Şifre güncelleme hatası:', error);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};

exports.updateIban = async (req, res) => {
    const userId = req.user.userId;
    const { iban } = req.body;

    console.log("IBAN güncelleme çağrıldı.");
    console.log("Kullanıcı ID:", userId);
    console.log("Yeni IBAN:", iban);

    if (!iban) {
        return res.status(400).json({ message: 'IBAN zorunludur.' });
    }

    try {
        const application = await Application.findOne({ where: { userId } });
        if (!application) return res.status(404).json({ message: 'Kullanıcının başvurusu bulunamadı.' });

        application.iban = iban.replace(/\s/g, '').toUpperCase();
        await application.save();

        res.json({ message: 'IBAN başarıyla güncellendi.' });
    } catch (error) {
        console.error('IBAN güncelleme hatası:', error);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};
