const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Sms = require('./Sms');

const SmsReply = sequelize.define('SmsReply', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  smsId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Sms,
      key: 'id'
    }
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  replyAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  tableName: 'sms_replies'
});

// 关联关系
SmsReply.belongsTo(Sms, { foreignKey: 'smsId' });
Sms.hasMany(SmsReply, { foreignKey: 'smsId' });

module.exports = SmsReply;