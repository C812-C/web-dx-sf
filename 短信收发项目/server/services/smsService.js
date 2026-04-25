const axios = require('axios');
const schedule = require('node-schedule');
const { Sms, User, CountrySmsConfig } = require('../models');

class SmsService {
  // 发送短信
  static async sendSms(userId, phoneNumber, content, country, scheduledAt = null) {
    try {
      // 检查用户余额
      const user = await User.findByPk(userId);
      if (user.remainingBalance <= 0) {
        throw new Error('Insufficient balance');
      }

      // 查找国家配置
      const countryConfig = await CountrySmsConfig.findOne({ where: { countryCode: country, isActive: true } });
      if (!countryConfig) {
        throw new Error('Country not supported');
      }

      // 创建短信记录
      const sms = await Sms.create({
        userId,
        phoneNumber,
        content,
        country,
        scheduledAt
      });

      // 如果是定时发送，设置定时任务
      if (scheduledAt) {
        const job = schedule.scheduleJob(scheduledAt, async () => {
          await this.processSms(sms.id, countryConfig);
        });
        return { message: 'Scheduled successfully', smsId: sms.id };
      }

      // 立即发送
      await this.processSms(sms.id, countryConfig);
      return { message: 'Sent successfully', smsId: sms.id };
    } catch (error) {
      throw error;
    }
  }

  // 处理短信发送
  static async processSms(smsId, countryConfig) {
    try {
      const sms = await Sms.findByPk(smsId);
      if (!sms) return;

      // 调用第三方API发送短信
      const response = await axios.post(countryConfig.apiUrl, {
        apiKey: countryConfig.apiKey,
        phoneNumber: sms.phoneNumber,
        content: sms.content
      });

      // 更新短信状态
      await sms.update({
        status: 'sent',
        sentAt: new Date()
      });

      // 扣除用户余额
      const user = await User.findByPk(sms.userId);
      await user.update({
        remainingBalance: user.remainingBalance - 1
      });

      return response.data;
    } catch (error) {
      // 更新为失败状态
      await Sms.update({ status: 'failed' }, { where: { id: smsId } });
      throw error;
    }
  }

  // 获取短信状态
  static async getSmsStatus(smsId) {
    try {
      const sms = await Sms.findByPk(smsId);
      if (!sms) {
        throw new Error('SMS not found');
      }
      return sms;
    } catch (error) {
      throw error;
    }
  }

  // 取消定时短信
  static async cancelScheduledSms(smsId) {
    try {
      const sms = await Sms.findByPk(smsId);
      if (!sms || sms.status !== 'pending') {
        throw new Error('SMS not found or cannot be cancelled');
      }

      // 取消定时任务（这里简化处理，实际需要存储jobId）
      await sms.update({ status: 'cancelled' });
      return { message: 'Cancelled successfully' };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = SmsService;