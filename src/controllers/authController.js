const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Kullanıcı Kayıt
exports.register = async (req, res) => {
    const { name, surname,  email, password, phone } = req.body;
    const tc = req.body.tc?.toString();

    try {
        // Kullanıcı varmıaaaaaaaaa
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'Bu e-posta zaten kullanılıyor.' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Geçerli bir e-posta adresi giriniz.' });
        }

        const existingPhone = await User.findOne({ where: { phone } });
        if (existingPhone) {
            return res.status(400).json({ message: 'Bu telefon numarası zaten kullanılıyor.' });
        }
        const phoneRegex = /^05\d{9}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({ message: 'Geçerli bir telefon numarası giriniz (05xxxxxxxxx).' });
        }
        if (!/^\d+$/.test(password)) {
            return res.status(400).json({ message: 'Şifre sadece rakamlardan oluşmalıdır.' });
        }
        if (password.length !== 6) {
            return res.status(400).json({ message: 'Şifre 6 haneli olmalıdır.' });
        }
        if (password.startsWith('0')) {
            return res.status(400).json({ message: 'Şifre 0 ile başlayamaz.' });
        }

        const tcRegex = /^[1-9][0-9]{10}$/;
        if (!tcRegex.test(tc)) {
            return res.status(400).json({ message: 'Geçerli bir TC Kimlik Numarası giriniz.' });
        }
        else if (tc.startsWith('0')) {
            return res.status(400).json({ message: 'TC Kimlik numarası 0 ile başlayamaz.' });
        }


        const existingtc = await User.findOne({ where: { tc } });
        if (existingtc) {
            return res.status(400).json({ message: 'Bu TC Kimlik zaten kullanılıyor.' });
        }



        // hash
        const hashedPassword = await bcrypt.hash(password, 10);

        // Yeni kullanıcı oluştur
        const newUser = await User.create({
            name,
            surname,
            tc,
            email,
            password: hashedPassword,
            phone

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
