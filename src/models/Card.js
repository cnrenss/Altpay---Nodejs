module.exports = (sequelize, DataTypes) => {
    const Card = sequelize.define('Card', {
        cardNumber: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        expiryDate: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        cvv: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    });

    return Card;
};

