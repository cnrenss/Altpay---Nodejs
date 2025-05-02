const express = require('express');
const sequelize = require('./config/db');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User'); // MODELLER
const authRoutes = require('./routes/authRoutes'); // ROUTES


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);


app.get('/', (req, res) => {
    res.send('API Çalışıyor!');
});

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
