const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const { verifyToken } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// 获取个人信息
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'role', 'isActive', 'sendLimit', 'remainingBalance', 'createdAt']
    });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 更新个人信息
router.put('/profile', verifyToken, [
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Invalid email')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, email } = req.body;
    const user = await User.findByPk(req.user.id);

    // 检查用户名是否已被其他用户使用
    const existingUser = await User.findOne({ where: { username, id: { [Op.ne]: req.user.id } } });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // 检查邮箱是否已被其他用户使用
    const existingEmail = await User.findOne({ where: { email, id: { [Op.ne]: req.user.id } } });
    if (existingEmail) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    await user.update({ username, email });
    res.status(200).json({ message: 'Profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 修改密码
router.put('/change-password', verifyToken, [
  body('oldPassword').notEmpty().withMessage('Old password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    // 验证旧密码
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Old password is incorrect' });
    }

    // 哈希新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 获取账户余额
router.get('/balance', verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['remainingBalance', 'sendLimit']
    });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;