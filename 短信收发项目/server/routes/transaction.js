const express = require('express');
const { body, validationResult } = require('express-validator');
const TransactionService = require('../services/transactionService');
const { Transaction } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// 充值（管理员操作）
router.post('/recharge', verifyToken, verifyAdmin, [
  body('userId').isInt().withMessage('User ID must be an integer'),
  body('amount').isInt({ min: 1 }).withMessage('Amount must be a positive integer')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { userId, amount, description } = req.body;
    const transaction = await TransactionService.recordRecharge(userId, amount, description);
    res.status(201).json({ message: 'Recharge successful', transaction });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取用户交易历史
router.get('/history', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await TransactionService.getUserTransactions(req.user.id, page, limit);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 获取用户交易统计
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const stats = await TransactionService.getUserTransactionStats(req.user.id);
    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 管理员获取所有用户的交易记录
router.get('/admin/all', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;
    const where = userId ? { userId } : {};

    const transactions = await Transaction.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit
    });

    const total = await Transaction.count({ where });

    res.status(200).json({
      transactions,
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

module.exports = router;