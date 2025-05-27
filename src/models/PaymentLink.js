const {DataTypes} = require("sequelize");
module.exports = (sequelize, DataTypes) => {
    const PaymentLink = sequelize.define('PaymentLink', {
        userId: {
            type: DataTypes.INTEGER,
            references: {
                model: 'users',
                key: 'id'
            },
        },
        customerName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        customerPhone:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        amount: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
        },
        status: {
            type: DataTypes.ENUM('aktif', 'pasif', 'tamamlandi'),
            defaultValue: 'aktif',
        },
        uuid: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
        paymentCase:{
            type:DataTypes.ENUM('waiting','success','failed'),
            defaultValue:'waiting',
        },
        cardNumber: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    });

    return PaymentLink;
};
