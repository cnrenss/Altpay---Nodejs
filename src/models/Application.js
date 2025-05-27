module.exports = (sequelize, DataTypes) => {
    const Application = sequelize.define('Application', {
        vkn: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        companyName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        brandName: {
            type: DataTypes.STRING,
        },
        iban: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('none', 'pending', 'approved'),
            defaultValue: 'pending',
        },
        fileTax: DataTypes.STRING,
        fileSignature: DataTypes.STRING,
        fileActivity: DataTypes.STRING,
        fileTaxType: DataTypes.STRING,
        fileSignatureType: DataTypes.STRING,
        fileActivityType: DataTypes.STRING,
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    });

    return Application;
};