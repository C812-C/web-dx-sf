const express = require('express');
const { body, validationResult } = require('express-validator');
const { User, Sms, SmsReply, CountrySmsConfig } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const { Op, Sequelize } = require('sequelize');

const router = express.Router();

// 获取所有用户
router.get('/users', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const users = await User.findAll({
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const total = await User.count();

    res.status(200).json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 更新用户状态
router.put('/users/:id/status', verifyToken, verifyAdmin, [
  body('isActive').isBoolean().withMessage('isActive must be a boolean')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update({ isActive: req.body.isActive });
    res.status(200).json({ message: 'User status updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 更新用户发送限制和余额
router.put('/users/:id/limits', verifyToken, verifyAdmin, [
  body('sendLimit').isInt({ min: 0 }).withMessage('sendLimit must be a non-negative integer'),
  body('remainingBalance').isInt({ min: 0 }).withMessage('remainingBalance must be a non-negative integer')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { sendLimit, remainingBalance } = req.body;
    await user.update({ sendLimit, remainingBalance });
    res.status(200).json({ message: 'User limits updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 获取系统统计数据
router.get('/stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    // 总用户数
    const totalUsers = await User.count();
    // 活跃用户数
    const activeUsers = await User.count({ where: { isActive: true } });
    // 总短信数
    const totalSms = await Sms.count();
    // 已发送短信数
    const sentSms = await Sms.count({ where: { status: 'sent' } });
    // 总回复数
    const totalReplies = await SmsReply.count();
    // 支持的国家数
    const totalCountries = await CountrySmsConfig.count({ where: { isActive: true } });

    res.status(200).json({
      totalUsers,
      activeUsers,
      totalSms,
      sentSms,
      totalReplies,
      totalCountries
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 获取短信发送统计
router.get('/sms-stats', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};

    if (startDate) {
      where.createdAt = { ...where.createdAt, [Op.gte]: new Date(startDate) };
    }
    if (endDate) {
      where.createdAt = { ...where.createdAt, [Op.lte]: new Date(endDate) };
    }

    // 按状态统计
    const statusStats = await Sms.findAll({
      attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      where,
      group: ['status']
    });

    // 按国家统计
    const countryStats = await Sms.findAll({
      attributes: ['country', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      where,
      group: ['country']
    });

    res.status(200).json({
      statusStats,
      countryStats
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;