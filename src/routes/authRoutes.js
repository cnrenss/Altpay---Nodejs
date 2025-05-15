const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

// Kullanıcı kayıt
router.post('/register', authController.register);

// Kullanıcı giriş
router.post('/login', authController.login);

// Kullanıcıyı getirme
router.get('/profile', verifyToken, authController.getProfile);

// Şifre Güncelleme
router.patch('/update-password', verifyToken, authController.updatePassword);

module.exports = router;
