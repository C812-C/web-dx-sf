const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CountrySmsConfig = sequelize.define('CountrySmsConfig', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  countryCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  countryName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  apiUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  apiKey: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ratePerSms: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  tableName: 'country_sms_configs'
});

module.exports = CountrySmsConfig;