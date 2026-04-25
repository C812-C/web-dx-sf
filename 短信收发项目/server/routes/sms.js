const express = require('express');
const { body, validationResult } = require('express-validator');
const SmsService = require('../services/smsService');
const SmsReplyService = require('../services/smsReplyService');
const { verifyToken, verifySmsPermission } = require('../middleware/auth');
const { Sms } = require('../models');

const router = express.Router();

// 发送短信
router.post('/send', verifyToken, verifySmsPermission, [
  body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  body('content').notEmpty().withMessage('Content is required'),
  body('country').notEmpty().withMessage('Country is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { phoneNumber, content, country, scheduledAt } = req.body;
    const result = await SmsService.sendSms(req.user.id, phoneNumber, content, country, scheduledAt);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取短信状态
router.get('/status/:id', verifyToken, async (req, res) => {
  try {
    const sms = await SmsService.getSmsStatus(req.params.id);
    // 验证短信属于当前用户
    if (sms.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.status(200).json(sms);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 取消定时短信
router.post('/cancel/:id', verifyToken, async (req, res) => {
  try {
    const sms = await Sms.findByPk(req.params.id);
    // 验证短信属于当前用户
    if (sms.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    const result = await SmsService.cancelScheduledSms(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取用户的短信列表
router.get('/history', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const smsList = await Sms.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const total = await Sms.count({ where: { userId: req.user.id } });

    res.status(200).json({
      smsList,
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

// 获取短信的回复列表
router.get('/:id/replies', verifyToken, async (req, res) => {
  try {
    const sms = await Sms.findByPk(req.params.id);
    // 验证短信属于当前用户
    if (sms.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    const replies = await SmsReplyService.getRepliesBySmsId(req.params.id);
    res.status(200).json(replies);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 获取用户的所有回复
router.get('/replies/all', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await SmsReplyService.getUserReplies(req.user.id, page, limit);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 接收短信回复（第三方API回调）
router.post('/reply', async (req, res) => {
  try {
    const { smsId, phoneNumber, content } = req.body;
    const reply = await SmsReplyService.receiveReply(smsId, phoneNumber, content);
    res.status(200).json({ message: 'Reply received', reply });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;