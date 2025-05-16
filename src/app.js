const express = require('express');
const sequelize = require('./config/db');
const cors = require('cors');
const linkController = require('./controllers/linkController');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// MODELLER
const User = require('./models/User');
const PaymentLink = require('./models/PaymentLink')(sequelize, require('sequelize').DataTypes);

// ROUTES ve MIDDLEWARE
const authRoutes = require('./routes/authRoutes');
const linkRoutes = require('./routes/linkRoutes');
const verifyToken = require('./middleware/verifyToken');

// MIDDLEWARE SIRASI ÖNEMLİ
app.use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3002'],
    methods: ['GET', 'POST', 'PATCH'],
    credentials: true
}));

app.use(express.json()); // JSON body okuma BURADA olmalı

// PUBLIC ROUTE
app.use('/auth', authRoutes);
app.use('/link', linkRoutes);  // Token gerekiyor



// Sağlık testi
app.get('/', (req, res) => {
    res.send('API Çalışıyor!');
});

// DB bağlantısı
sequelize.sync({ alter: true })
    .then(() => {
        console.log('✅ Veritabanı ve tablolar senkronize edildi.');
        app.listen(PORT, () => {
            console.log(`🚀 Sunucu çalışıyor: http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Veritabanı bağlantı hatası:', err);
    });
