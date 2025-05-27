// Kullanıcı ve başvuru hakkında ilişkiyi tanımlamak için oluşturuldu.

const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

const User = require('./User');
const Application = require('./Application')(sequelize, DataTypes);

// İlişkileri burada tanımla
User.hasOne(Application, { foreignKey: 'userId' });
Application.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
    sequelize,
    User,
    Application
};