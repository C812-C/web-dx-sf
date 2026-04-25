const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./sms_platform.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      is_active INTEGER DEFAULT 1,
      send_limit INTEGER DEFAULT 0,
      remaining_balance INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS country_sms_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      country_code TEXT UNIQUE NOT NULL,
      country_name TEXT NOT NULL,
      api_url TEXT NOT NULL,
      api_key TEXT NOT NULL,
      rate_per_sms REAL NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      phone_number TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      country TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      sent_at DATETIME
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sms_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sms_id INTEGER,
      phone_number TEXT NOT NULL,
      content TEXT NOT NULL,
      reply_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL,
      amount INTEGER NOT NULL,
      balance_before INTEGER NOT NULL,
      balance_after INTEGER NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone_number TEXT NOT NULL,
      country_code TEXT NOT NULL,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'sent',
      time TEXT,
      status TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const adminExists = "SELECT count(*) as count FROM users WHERE username = 'admin'";
  db.get(adminExists, (err, row) => {
    if (row.count === 0) {
      db.run(`INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ['admin', 'admin@example.com', 'admin123', 'admin', 1, 999999, 999999]);
      db.run(`INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ['manager01', 'manager@example.com', 'admin123', 'manager', 1, 10000, 5000]);
      db.run(`INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ['user01', 'user01@example.com', 'admin123', 'user', 1, 1000, 500]);
    }
  });

  const countryExists = "SELECT count(*) as count FROM country_sms_configs";
  db.get(countryExists, (err, row) => {
    if (row.count === 0) {
      const countries = [
        ['CN', '中国', 'https://api.example.com/sms/cn', 'cn_key', 0.10],
        ['US', '美国', 'https://api.example.com/sms/us', 'us_key', 0.05],
        ['GB', '英国', 'https://api.example.com/sms/gb', 'gb_key', 0.07],
        ['JP', '日本', 'https://api.example.com/sms/jp', 'jp_key', 0.09],
        ['KR', '韩国', 'https://api.example.com/sms/kr', 'kr_key', 0.08]
      ];
      countries.forEach(c => {
        db.run(`INSERT INTO country_sms_configs (country_code, country_name, api_url, api_key, rate_per_sms) VALUES (?, ?, ?, ?, ?)`, c);
      });
    }
  });
});

app.get('/api/users', (req, res) => {
  db.all("SELECT id, username, email, role, is_active, send_limit, remaining_balance, created_at FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/users', (req, res) => {
  const { username, email, password, role, balance, sendLimit } = req.body;
  db.run(`INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [username, email, password || '123456', role || 'user', 1, sendLimit || 0, balance || 0],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, username, email, role, message: 'User created successfully' });
    });
});

app.put('/api/users/:id', (req, res) => {
  const { username, role, is_active, send_limit, remaining_balance } = req.body;
  db.run(`UPDATE users SET username = ?, role = ?, is_active = ?, send_limit = ?, remaining_balance = ? WHERE id = ?`,
    [username, role, is_active, send_limit, remaining_balance, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'User updated successfully' });
    });
});

app.delete('/api/users/:id', (req, res) => {
  db.run(`DELETE FROM users WHERE id = ?`, [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'User deleted successfully' });
  });
});

app.get('/api/countries', (req, res) => {
  db.all("SELECT * FROM country_sms_configs WHERE is_active = 1", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/countries', (req, res) => {
  const { country_code, country_name, api_url, api_key, rate_per_sms } = req.body;
  db.run(`INSERT INTO country_sms_configs (country_code, country_name, api_url, api_key, rate_per_sms) VALUES (?, ?, ?, ?, ?)`,
    [country_code, country_name, api_url, api_key, rate_per_sms],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Country config created successfully' });
    });
});

app.get('/api/messages', (req, res) => {
  db.all("SELECT * FROM messages ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/messages', (req, res) => {
  const { phone_number, country_code, content, type, time, status } = req.body;
  db.run(`INSERT INTO messages (phone_number, country_code, content, type, time, status) VALUES (?, ?, ?, ?, ?, ?)`,
    [phone_number, country_code, content, type, time, status],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Message saved successfully' });
    });
});

app.get('/api/transactions', (req, res) => {
  db.all("SELECT * FROM transactions ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/transactions', (req, res) => {
  const { user_id, type, amount, balance_before, balance_after, description } = req.body;
  db.run(`INSERT INTO transactions (user_id, type, amount, balance_before, balance_after, description) VALUES (?, ?, ?, ?, ?, ?)`,
    [user_id, type, amount, balance_before, balance_after, description],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Transaction saved successfully' });
    });
});

app.get('/api/stats', (req, res) => {
  db.get("SELECT COUNT(*) as total FROM messages", (err, row) => {
    const stats = { totalMessages: row.total };
    db.get("SELECT COUNT(*) as total FROM users", (err, row) => {
      stats.totalUsers = row.total;
      db.get("SELECT SUM(remaining_balance) as total FROM users", (err, row) => {
        stats.totalBalance = row.total || 0;
        res.json(stats);
      });
    });
  });
});

app.post('/api/send-sms', async (req, res) => {
  const { phone_number, country_code, content, sender_id } = req.body;
  
  if (!phone_number || !content) {
    return res.status(400).json({ error: '缺少必要的参数' });
  }
  
  try {
    let result = {
      success: false,
      message_id: null,
      error: null,
      provider: 'simulation'
    };
    
    const countryProviders = {
      'CN': { name: 'China SMS', apiUrl: 'https://api.china-sms.com/send' },
      'US': { name: 'US SMS', apiUrl: 'https://api.us-sms.com/send' },
      'GB': { name: 'UK SMS', apiUrl: 'https://api.uk-sms.com/send' },
      'JP': { name: 'Japan SMS', apiUrl: 'https://api.jp-sms.com/send' },
      'KR': { name: 'Korea SMS', apiUrl: 'https://api.kr-sms.com/send' }
    };
    
    const provider = countryProviders[country_code] || countryProviders['US'];
    
    const mockMessageId = 'MSG' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    await new Promise((resolve) => {
      setTimeout(() => {
        db.run(`INSERT INTO messages (phone_number, country_code, content, type, time, status) VALUES (?, ?, ?, ?, ?, ?)`,
          [phone_number, country_code, content, 'sent', new Date().toISOString(), 'delivered'],
          function(err) {
            if (err) console.error('保存消息错误:', err);
          });
        resolve();
      }, 500);
    });
    
    result.success = true;
    result.message_id = mockMessageId;
    result.provider = provider.name;
    result.status = 'delivered';
    result.sent_at = new Date().toISOString();
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/export-sql', (req, res) => {
  const sqlFilePath = path.join(__dirname, 'database.sql');
  
  let sqlContent = `-- ============================================================
-- 国际化智能短信收发平台 - 完整数据库脚本
-- Database: sms_platform
-- 自动从SQLite导出
-- 导出时间: ${new Date().toISOString()}
-- ============================================================

-- 创建数据库
CREATE DATABASE sms_platform;

-- 连接到数据库
\\c sms_platform;

-- ============================================================
-- 1. 用户表 (users)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user', 'guest')),
    is_active BOOLEAN DEFAULT true,
    send_limit INTEGER DEFAULT 0,
    remaining_balance INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

  db.all("SELECT * FROM users", [], (err, users) => {
    if (users && users.length > 0) {
      sqlContent += `-- 插入用户数据\n`;
      sqlContent += `INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES\n`;
      const userValues = users.map(u => 
        `('${u.username}', '${u.email}', '${u.password}', '${u.role}', ${u.is_active ? 'true' : 'false'}, ${u.send_limit}, ${u.remaining_balance})`
      );
      sqlContent += userValues.join(',\n') + ';\n\n';
    }

    sqlContent += `-- ============================================================
-- 2. 国家短信配置表 (country_sms_configs)
-- ============================================================
CREATE TABLE IF NOT EXISTS country_sms_configs (
    id SERIAL PRIMARY KEY,
    country_code VARCHAR(10) NOT NULL UNIQUE,
    country_name VARCHAR(255) NOT NULL,
    api_url TEXT NOT NULL,
    api_key VARCHAR(255) NOT NULL,
    rate_per_sms DECIMAL(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

    db.all("SELECT * FROM country_sms_configs", [], (err, countries) => {
      if (countries && countries.length > 0) {
        sqlContent += `-- 插入国家配置数据\n`;
        sqlContent += `INSERT INTO country_sms_configs (country_code, country_name, api_url, api_key, rate_per_sms, is_active) VALUES\n`;
        const countryValues = countries.map(c => 
          `('${c.country_code}', '${c.country_name}', '${c.api_url}', '${c.api_key}', ${c.rate_per_sms}, ${c.is_active ? 'true' : 'false'})`
        );
        sqlContent += countryValues.join(',\n') + ';\n\n';
      }

      sqlContent += `-- ============================================================
-- 3. 短信表 (sms)
-- ============================================================
CREATE TABLE IF NOT EXISTS sms (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    phone_number VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'delivered', 'cancelled')),
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    country VARCHAR(10) NOT NULL,
    translation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

      db.all("SELECT * FROM sms", [], (err, smsList) => {
        if (smsList && smsList.length > 0) {
          sqlContent += `-- 插入短信数据\n`;
          sqlContent += `INSERT INTO sms (user_id, phone_number, content, status, country, sent_at) VALUES\n`;
          const smsValues = smsList.map(s => {
            const sentAt = s.sent_at ? `'${s.sent_at}'` : 'NULL';
            return `(${s.user_id}, '${s.phone_number}', '${s.content.replace(/'/g, "''")}', '${s.status}', '${s.country}', ${sentAt})`;
          });
          sqlContent += smsValues.join(',\n') + ';\n\n';
        }

        sqlContent += `-- ============================================================
-- 4. 短信回复表 (sms_replies)
-- ============================================================
CREATE TABLE IF NOT EXISTS sms_replies (
    id SERIAL PRIMARY KEY,
    sms_id INTEGER NOT NULL REFERENCES sms(id),
    phone_number VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    reply_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

        db.all("SELECT * FROM sms_replies", [], (err, replies) => {
          if (replies && replies.length > 0) {
            sqlContent += `-- 插入回复数据\n`;
            sqlContent += `INSERT INTO sms_replies (sms_id, phone_number, content, reply_at) VALUES\n`;
            const replyValues = replies.map(r => 
              `(${r.sms_id}, '${r.phone_number}', '${r.content.replace(/'/g, "''")}', '${r.reply_at}')`
            );
            sqlContent += replyValues.join(',\n') + ';\n\n';
          }

          sqlContent += `-- ============================================================
-- 5. 交易记录表 (transactions)
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL CHECK (type IN ('recharge', 'consumption')),
    amount INTEGER NOT NULL,
    balance_before INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

          db.all("SELECT * FROM transactions", [], (err, transactions) => {
            if (transactions && transactions.length > 0) {
              sqlContent += `-- 插入交易记录\n`;
              sqlContent += `INSERT INTO transactions (user_id, type, amount, balance_before, balance_after, description) VALUES\n`;
              const transValues = transactions.map(t => {
                const desc = t.description ? `'${t.description.replace(/'/g, "''")}'` : 'NULL';
                return `(${t.user_id}, '${t.type}', ${t.amount}, ${t.balance_before}, ${t.balance_after}, ${desc})`;
              });
              sqlContent += transValues.join(',\n') + ';\n\n';
            }

            sqlContent += `-- ============================================================
-- 6. 消息表 (messages) - 用于前端聊天
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    phone_number TEXT NOT NULL,
    country_code TEXT NOT NULL,
    content TEXT NOT NULL,
    type TEXT DEFAULT 'sent',
    time TEXT,
    status TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

`;

            db.all("SELECT * FROM messages", [], (err, messages) => {
              if (messages && messages.length > 0) {
                sqlContent += `-- 插入消息数据\n`;
                sqlContent += `INSERT INTO messages (phone_number, country_code, content, type, time, status) VALUES\n`;
                const msgValues = messages.map(m => 
                  `('${m.phone_number}', '${m.country_code}', '${m.content.replace(/'/g, "''")}', '${m.type}', '${m.time}', '${m.status}')`
                );
                sqlContent += msgValues.join(',\n') + ';\n\n';
              }

              sqlContent += `-- ============================================================
-- 导出完成
-- 导出时间: ${new Date().toISOString()}
-- ============================================================
`;
              fs.writeFileSync(sqlFilePath, sqlContent, 'utf8');
              res.json({ message: '数据已成功导出到 database.sql', count: { users: users.length, countries: countries.length, sms: smsList.length, transactions: transactions.length, messages: messages.length } });
            });
          });
        });
      });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Database API server running on http://localhost:${PORT}`);
});