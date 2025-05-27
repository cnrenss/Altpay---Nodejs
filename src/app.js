const express = require('express');
const sequelize = require('./config/db');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User'); // Kullanıcı modeli
const PaymentLink = require('./models/PaymentLink')(sequelize, require('sequelize').DataTypes);
const Card = require('./models/Card')(sequelize, require('sequelize').DataTypes);

const authRoutes = require('./routes/authRoutes');
const linkRoutes = require('./routes/linkRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

const { swaggerUi, specs } = require('./config/swagger');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// CORS ayarları
app.use(cors({
    origin: ['http://localhost:3001',  'http://localhost:3002'],
    methods: ['GET', 'POST', 'PATCH'],
    credentials: true
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ROUTE TANIMLARI
app.use('/auth', authRoutes);
app.use('/link', linkRoutes);
app.use('/application', applicationRoutes);

// Sağlık testi
app.get('/', (req, res) => {
    res.send('API Çalışıyor!');
});

// DB bağlantısı ve tabloların senkronizasyonu
sequelize.sync({ alter: true }).then(async () => {
    console.log('✅ Veritabanı ve tablolar senkronize edildi.');

    // 💳 Eğer kartlar ekli değilse, örnek 3 kartı ekle
    const existingCards = await Card.findAll();
    if (existingCards.length === 0) {
        await Card.bulkCreate([
            {
                cardNumber: '4355084355084358',
                expiryDate: '12/26',
                cvv: '000',
            },
            {
                cardNumber: '5571135571135575',
                expiryDate: '11/26',
                cvv: '000',
            },
            {
                cardNumber: '5269737320050521',
                expiryDate: '08/29',
                cvv: '001',
            }
        ]);
        console.log('📥 Örnek kartlar başarıyla eklendi.');
    }

    app.listen(PORT, () => {
        console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
    });
}).catch((err) => {
    console.error('❌ Veritabanı bağlantı hatası:', err);
});
