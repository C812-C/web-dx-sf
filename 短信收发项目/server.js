const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 导入路由
const authRoutes = require('./server/routes/auth');
const smsRoutes = require('./server/routes/sms');
const adminRoutes = require('./server/routes/admin');
const userRoutes = require('./server/routes/user');
const countryConfigRoutes = require('./server/routes/countryConfig');
const translationRoutes = require('./server/routes/translation');
const transactionRoutes = require('./server/routes/transaction');

// 使用路由
app.use('/api/auth', authRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/country-config', countryConfigRoutes);
app.use('/api/translation', translationRoutes);
app.use('/api/transaction', transactionRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const initDatabase = require('./server/utils/initDatabase');

const PORT = process.env.PORT || 5000;

// 初始化数据库并启动服务器
async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();