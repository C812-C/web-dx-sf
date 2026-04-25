const express = require('express');
const { body, validationResult } = require('express-validator');
const TranslationService = require('../services/translationService');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// 翻译文本
router.post('/translate', verifyToken, [
  body('text').notEmpty().withMessage('Text is required'),
  body('targetLanguage').notEmpty().withMessage('Target language is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { text, targetLanguage, sourceLanguage } = req.body;
    const translatedText = await TranslationService.translateText(text, targetLanguage, sourceLanguage);
    res.status(200).json({ translatedText });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 批量翻译
router.post('/translate-batch', verifyToken, [
  body('texts').isArray().withMessage('Texts must be an array'),
  body('targetLanguage').notEmpty().withMessage('Target language is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { texts, targetLanguage, sourceLanguage } = req.body;
    const translations = await TranslationService.translateBatch(texts, targetLanguage, sourceLanguage);
    res.status(200).json({ translations });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 检测语言
router.post('/detect', verifyToken, [
  body('text').notEmpty().withMessage('Text is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { text } = req.body;
    const language = await TranslationService.detectLanguage(text);
    res.status(200).json({ language });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;