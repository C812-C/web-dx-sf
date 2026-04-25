const { Transaction, User } = require('../models');

class TransactionService {
  // 记录充值交易
  static async recordRecharge(userId, amount, description = 'Recharge') {
    try {
      // 获取用户当前余额
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const balanceBefore = user.remainingBalance;
      const balanceAfter = balanceBefore + amount;

      // 更新用户余额
      await user.update({ remainingBalance: balanceAfter });

      // 创建交易记录
      const transaction = await Transaction.create({
        userId,
        type: 'recharge',
        amount,
        balanceBefore,
        balanceAfter,
        description
      });

      return transaction;
    } catch (error) {
      throw error;
    }
  }

  // 记录消费交易
  static async recordConsumption(userId, amount, description = 'SMS sent') {
    try {
      // 获取用户当前余额
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      if (user.remainingBalance < amount) {
        throw new Error('Insufficient balance');
      }

      const balanceBefore = user.remainingBalance;
      const balanceAfter = balanceBefore - amount;

      // 更新用户余额
      await user.update({ remainingBalance: balanceAfter });

      // 创建交易记录
      const transaction = await Transaction.create({
        userId,
        type: 'consumption',
        amount,
        balanceBefore,
        balanceAfter,
        description
      });

      return transaction;
    } catch (error) {
      throw error;
    }
  }

  // 获取用户交易历史
  static async getUserTransactions(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;

      const transactions = await Transaction.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const total = await Transaction.count({ where: { userId } });

      return {
        transactions,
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

  // 获取用户交易统计
  static async getUserTransactionStats(userId) {
    try {
      // 总充值金额
      const totalRecharge = await Transaction.sum('amount', {
        where: { userId, type: 'recharge' }
      });

      // 总消费金额
      const totalConsumption = await Transaction.sum('amount', {
        where: { userId, type: 'consumption' }
      });

      // 交易总次数
      const totalTransactions = await Transaction.count({ where: { userId } });

      return {
        totalRecharge: totalRecharge || 0,
        totalConsumption: totalConsumption || 0,
        totalTransactions
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = TransactionService;