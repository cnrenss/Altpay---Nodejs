const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Kullanıcı Kayıt
exports.register = async (req, res) => {
    const { name, email, password, phone, company_name, tax_number } = req.body;

    try {
        // Kullanıcı varmı
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'Bu e-posta zaten kullanılıyor.' });
        }

        // hash
        const hashedPassword = await bcrypt.hash(password, 10);

        // Yeni kullanıcı oluştur
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            company_name,
            tax_number
        });

        res.status(201).json({ message: 'Kayıt başarılı', userId: newUser.id });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};

// Kullanıcı Giriş
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Kullanıcı var mı
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });
        }

        // Şifre Kontrol
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Geçersiz e-posta veya şifre' });
        }

        // Token
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ message: 'Giriş başarılı', token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Sunucu hatası' });
    }
};
