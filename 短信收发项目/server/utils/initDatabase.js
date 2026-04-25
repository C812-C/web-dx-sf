const sequelize = require('../config/database');
const { User, Sms, SmsReply, CountrySmsConfig, Transaction } = require('../models');

// 初始化数据库表结构
const initDatabase = async () => {
  try {
    // 自动创建表结构
    await sequelize.sync({ alter: true });
    console.log('Database tables created successfully');

    // 初始化默认国家配置
    await initDefaultCountryConfigs();

    // 初始化默认管理员用户
    await initDefaultAdmin();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// 初始化默认国家配置
const initDefaultCountryConfigs = async () => {
  const defaultCountries = [
    { countryCode: 'CN', countryName: 'China', apiUrl: 'https://api.example.com/sms/cn', apiKey: 'cn_api_key', ratePerSms: 0.1 },
    { countryCode: 'US', countryName: 'United States', apiUrl: 'https://api.example.com/sms/us', apiKey: 'us_api_key', ratePerSms: 0.05 },
    { countryCode: 'GB', countryName: 'United Kingdom', apiUrl: 'https://api.example.com/sms/gb', apiKey: 'gb_api_key', ratePerSms: 0.07 },
    { countryCode: 'JP', countryName: 'Japan', apiUrl: 'https://api.example.com/sms/jp', apiKey: 'jp_api_key', ratePerSms: 0.09 },
    { countryCode: 'KR', countryName: 'South Korea', apiUrl: 'https://api.example.com/sms/kr', apiKey: 'kr_api_key', ratePerSms: 0.08 }
  ];

  for (const country of defaultCountries) {
    const existingConfig = await CountrySmsConfig.findOne({ where: { countryCode: country.countryCode } });
    if (!existingConfig) {
      await CountrySmsConfig.create(country);
      console.log(`Created default country config for ${country.countryName}`);
    }
  }
};

// 初始化默认管理员用户
const initDefaultAdmin = async () => {
  const adminEmail = 'admin@example.com';
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      username: 'admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      sendLimit: 999999,
      remainingBalance: 999999
    });
    console.log('Created default admin user');
  }
};

module.exports = initDatabase;