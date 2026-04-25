const jwt = require('jsonwebtoken');
const { User } = require('../models');

// 验证JWT令牌
exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// 验证管理员权限
exports.verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// 验证用户是否有发送短信的权限
exports.verifySmsPermission = (req, res, next) => {
  if (req.user.remainingBalance <= 0) {
    return res.status(403).json({ error: 'Insufficient balance' });
  }
  next();
};