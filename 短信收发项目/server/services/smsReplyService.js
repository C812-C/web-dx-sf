const { SmsReply, Sms, User } = require('../models');

class SmsReplyService {
  // 接收短信回复
  static async receiveReply(smsId, phoneNumber, content) {
    try {
      // 验证短信是否存在
      const sms = await Sms.findByPk(smsId);
      if (!sms) {
        throw new Error('SMS not found');
      }

      // 创建回复记录
      const reply = await SmsReply.create({
        smsId,
        phoneNumber,
        content
      });

      // 这里可以添加通知逻辑，例如发送邮件或推送通知给用户
      // await this.notifyUser(sms.userId, reply);

      return reply;
    } catch (error) {
      throw error;
    }
  }

  // 获取短信的回复列表
  static async getRepliesBySmsId(smsId) {
    try {
      const replies = await SmsReply.findAll({
        where: { smsId },
        order: [['replyAt', 'DESC']]
      });
      return replies;
    } catch (error) {
      throw error;
    }
  }

  // 获取用户的所有回复
  static async getUserReplies(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;

      // 首先获取用户的所有短信ID
      const userSms = await Sms.findAll({
        where: { userId },
        attributes: ['id']
      });
      const smsIds = userSms.map(sms => sms.id);

      // 查询这些短信的回复
      const replies = await SmsReply.findAll({
        where: { smsId: smsIds },
        include: [{ model: Sms, attributes: ['phoneNumber', 'content'] }],
        order: [['replyAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const total = await SmsReply.count({ where: { smsId: smsIds } });

      return {
        replies,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  // 通知用户有新回复（示例方法）
  static async notifyUser(userId, reply) {
    try {
      const user = await User.findByPk(userId);
      if (user) {
        // 这里可以实现邮件通知或其他通知方式
        console.log(`Notifying user ${user.email} about new reply`);
      }
    } catch (error) {
      console.error('Error notifying user:', error);
    }
  }
}

module.exports = SmsReplyService;