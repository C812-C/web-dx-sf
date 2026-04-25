const axios = require('axios');

class TranslationService {
  // 翻译短信内容
  static async translateText(text, targetLanguage, sourceLanguage = 'auto') {
    try {
      // 这里使用示例API，实际项目中需要替换为真实的翻译API
      const response = await axios.post('https://api.example.com/translate', {
        apiKey: process.env.TRANSLATION_API_KEY,
        text,
        target: targetLanguage,
        source: sourceLanguage
      });

      return response.data.translatedText;
    } catch (error) {
      console.error('Translation error:', error);
      throw new Error('Translation failed');
    }
  }

  // 批量翻译
  static async translateBatch(texts, targetLanguage, sourceLanguage = 'auto') {
    try {
      const translations = await Promise.all(
        texts.map(text => this.translateText(text, targetLanguage, sourceLanguage))
      );
      return translations;
    } catch (error) {
      throw error;
    }
  }

  // 检测语言
  static async detectLanguage(text) {
    try {
      // 这里使用示例API，实际项目中需要替换为真实的语言检测API
      const response = await axios.post('https://api.example.com/detect', {
        apiKey: process.env.TRANSLATION_API_KEY,
        text
      });

      return response.data.language;
    } catch (error) {
      console.error('Language detection error:', error);
      throw new Error('Language detection failed');
    }
  }
}

module.exports = TranslationService;