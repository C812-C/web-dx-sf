const express = require('express');
const { body, validationResult } = require('express-validator');
const { CountrySmsConfig } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// 获取所有国家配置
router.get('/', verifyToken, async (req, res) => {
  try {
    const configs = await CountrySmsConfig.findAll({ where: { isActive: true } });
    res.status(200).json(configs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 管理员获取所有配置（包括非活跃）
router.get('/all', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const configs = await CountrySmsConfig.findAll();
    res.status(200).json(configs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 添加国家配置
router.post('/add', verifyToken, verifyAdmin, [
  body('countryCode').notEmpty().withMessage('Country code is required'),
  body('countryName').notEmpty().withMessage('Country name is required'),
  body('apiUrl').notEmpty().withMessage('API URL is required'),
  body('apiKey').notEmpty().withMessage('API key is required'),
  body('ratePerSms').isNumeric().withMessage('Rate per SMS must be a number')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { countryCode, countryName, apiUrl, apiKey, ratePerSms } = req.body;

    // 检查国家代码是否已存在
    const existingConfig = await CountrySmsConfig.findOne({ where: { countryCode } });
    if (existingConfig) {
      return res.status(400).json({ error: 'Country code already exists' });
    }

    const config = await CountrySmsConfig.create({
      countryCode,
      countryName,
      apiUrl,
      apiKey,
      ratePerSms
    });

    res.status(201).json({ message: 'Country config added successfully', config });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 更新国家配置
router.put('/update/:id', verifyToken, verifyAdmin, [
  body('apiUrl').notEmpty().withMessage('API URL is required'),
  body('apiKey').notEmpty().withMessage('API key is required'),
  body('ratePerSms').isNumeric().withMessage('Rate per SMS must be a number')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const config = await CountrySmsConfig.findByPk(req.params.id);
    if (!config) {
      return res.status(404).json({ error: 'Country config not found' });
    }

    const { apiUrl, apiKey, ratePerSms, isActive } = req.body;
    await config.update({
      apiUrl,
      apiKey,
      ratePerSms,
      isActive: isActive !== undefined ? isActive : config.isActive
    });

    res.status(200).json({ message: 'Country config updated successfully', config });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 删除国家配置
router.delete('/delete/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const config = await CountrySmsConfig.findByPk(req.params.id);
    if (!config) {
      return res.status(404).json({ error: 'Country config not found' });
    }

    await config.destroy();
    res.status(200).json({ message: 'Country config deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;