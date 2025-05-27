const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Kullanıcı Kayıt
exports.register = async (req, res) => {
    try {
        let { name, surname, email, password, phone, iban, companyname, tc } = req.body;

        // Temizlik
        iban = iban?.replace(/\s/g, '').toUpperCase();
        tc = tc?.toString();

        //  Email kontrolü
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Geçerli bir e-posta adresi giriniz.' });
        }
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'Bu e-posta zaten kullanılıyor.' });
        }

        // Telefon kontrolü
        if (!/^05\d{9}$/.test(phone)) {
            return res.status(400).json({ message: 'Geçerli bir telefon numarası giriniz (05xxxxxxxxx).' });
        }
        const existingPhone = await User.findOne({ where: { phone } });
        if (existingPhone) {
            return res.status(400).json({ message: 'Bu telefon numarası zaten kullanılıyor.' });
        }

        //  Şifre kontrolü
        if (!/^\d{6}$/.test(password) || password.startsWith('0')) {
            return res.status(400).json({ message: 'Şifre 6 haneli ve sadece rakamlardan oluşmalı, 0 ile başlayamaz.' });
        }

        //  TC kontrolü
        if (!/^[1-9][0-9]{10}$/.test(tc)) {
            return res.status(400).json({ message: 'Geçerli bir TC Kimlik Numarası giriniz.' });
        }
        const existingTC = await User.findOne({ where: { tc } });
        if (existingTC) {
            return res.status(400).json({ message: 'Bu TC Kimlik Numarası zaten kullanılıyor.' });
        }

        //IBAN kontrolü
        const ibanRegex = /^TR\d{24}$/;
        if (!ibanRegex.test(iban)) {
            return res.status(400).json({ message: 'Geçersiz IBAN formatı. TR ile başlamalı ve 24 rakam içermelidir.' });
        }

        // Şifre hashle
        const hashedPassword = await bcrypt.hash(password, 10);

        // Kullanıcı oluştur
        const newUser = await User.create({
            name,
            surname,
            email,
            phone,
            password: hashedPassword,
            tc,
            iban,
            companyname,
        });

        return res.status(201).json({ message: 'Kayıt başarılı', userId: newUser.id });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ message: 'Sunucu hatası' });
    }
};

// Kullanıcı Giriş
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.json({ message: 'Giriş başarılı', token });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Sunucu hatası' });
    }
};
// Giriş Yapan Kullanıcı
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.userId; // Token'dan gelen ID
        const user = await User.findByPk(userId, {
            attributes: ['name', 'surname', 'companyname', 'iban' ,'email','phone']
        });

        if (!user) {
            return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
        }

        res.json(user);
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
        if (!user) {
            return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Mevcut şifre hatalı.' });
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
