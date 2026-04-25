-- ============================================================
-- 国际化智能短信收发平台 - 完整数据库脚本
-- Database: sms_platform
-- ============================================================

-- 创建数据库
CREATE DATABASE sms_platform;

-- 连接到数据库
\c sms_platform;

-- ============================================================
-- 1. 用户表 (users)
-- ============================================================
CREATE TABLE users (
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

-- 插入管理员用户 (密码: admin123)
INSERT INTO users (username, email, password, role, is_active, send_limit, remaining_balance) VALUES
('admin', 'admin@example.com', '$2b$10$rVqKkH5hF7N5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'admin', true, 999999, 999999),
('manager01', 'manager@example.com', '$2b$10$rVqKkH5hF7N5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'manager', true, 10000, 5000),
('user01', 'user01@example.com', '$2b$10$rVqKkH5hF7N5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'user', true, 1000, 500),
('user02', 'user02@example.com', '$2b$10$rVqKkH5hF7N5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'user', true, 500, 200),
('guest01', 'guest@example.com', '$2b$10$rVqKkH5hF7N5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'guest', false, 0, 0);

-- ============================================================
-- 2. 国家短信配置表 (country_sms_configs)
-- ============================================================
CREATE TABLE country_sms_configs (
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

-- 插入国家配置
INSERT INTO country_sms_configs (country_code, country_name, api_url, api_key, rate_per_sms, is_active) VALUES
('CN', '中国', 'https://api.example.com/sms/cn', 'cn_api_key_12345', 0.10, true),
('US', '美国', 'https://api.example.com/sms/us', 'us_api_key_12345', 0.05, true),
('GB', '英国', 'https://api.example.com/sms/gb', 'gb_api_key_12345', 0.07, true),
('JP', '日本', 'https://api.example.com/sms/jp', 'jp_api_key_12345', 0.09, true),
('KR', '韩国', 'https://api.example.com/sms/kr', 'kr_api_key_12345', 0.08, true),
('AU', '澳大利亚', 'https://api.example.com/sms/au', 'au_api_key_12345', 0.12, true),
('DE', '德国', 'https://api.example.com/sms/de', 'de_api_key_12345', 0.08, true),
('FR', '法国', 'https://api.example.com/sms/fr', 'fr_api_key_12345', 0.08, true),
('IN', '印度', 'https://api.example.com/sms/in', 'in_api_key_12345', 0.04, true),
('BR', '巴西', 'https://api.example.com/sms/br', 'br_api_key_12345', 0.06, true);

-- ============================================================
-- 3. 短信表 (sms)
-- ============================================================
CREATE TABLE sms (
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

-- 插入示例短信数据
INSERT INTO sms (user_id, phone_number, content, status, country, sent_at) VALUES
(1, '+86 138 0000 0001', '【验证码】您的验证码是：123456，5分钟内有效。', 'delivered', 'CN', '2024-01-15 10:30:00'),
(1, '+86 138 0000 0002', '【通知】您的订单已发货，预计明天送达。', 'delivered', 'CN', '2024-01-15 11:00:00'),
(1, '+1 555 123 4567', 'Your verification code is: 789012', 'delivered', 'US', '2024-01-15 09:15:00'),
(1, '+44 7700 900123', 'Your package has been shipped.', 'delivered', 'GB', '2024-01-14 16:00:00'),
(1, '+81 90 1234 5678', 'メッセージを受け取りました', 'delivered', 'JP', '2024-01-14 14:30:00'),
(1, '+82 10 1234 5678', '문자를 받았습니다', 'delivered', 'KR', '2024-01-14 12:00:00'),
(1, '+86 139 0000 0001', '【促销】全场8折，满200减50，限时优惠！', 'sent', 'CN', '2024-01-16 09:00:00'),
(1, '+86 139 0000 0002', '【验证码】您的验证码是：654321', 'pending', 'CN', NULL),
(2, '+86 150 0000 0001', '【通知】您预约的服务将于明天开始。', 'delivered', 'CN', '2024-01-15 08:00:00'),
(2, '+86 150 0000 0002', '【验证码】注册验证码：888888', 'delivered', 'CN', '2024-01-15 07:30:00'),
(3, '+86 188 0000 0001', '【验证码】登录验证码：999999', 'delivered', 'CN', '2024-01-14 20:00:00'),
(1, '+86 138 0000 0003', '【通知】您的会员积分即将过期。', 'failed', 'CN', '2024-01-13 15:00:00'),
(1, '+61 412 345 678', 'Your SMS verification code: 111111', 'delivered', 'AU', '2024-01-12 10:00:00'),
(1, '+49 151 2345 6789', 'Ihre Verifizierungscode: 222222', 'delivered', 'DE', '2024-01-11 09:00:00'),
(1, '+33 6 12 34 56 78', 'Votre code de vérification: 333333', 'delivered', 'FR', '2024-01-10 08:00:00');

-- ============================================================
-- 4. 短信回复表 (sms_replies)
-- ============================================================
CREATE TABLE sms_replies (
    id SERIAL PRIMARY KEY,
    sms_id INTEGER NOT NULL REFERENCES sms(id),
    phone_number VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    reply_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入回复数据
INSERT INTO sms_replies (sms_id, phone_number, content, reply_at) VALUES
(1, '+86 138 0000 0001', '已收到，谢谢！', '2024-01-15 10:35:00'),
(1, '+86 138 0000 0001', '没有了，谢谢！', '2024-01-15 10:40:00'),
(2, '+86 138 0000 0002', '好的，谢谢通知', '2024-01-15 11:05:00'),
(3, '+1 555 123 4567', 'Thank you!', '2024-01-15 09:20:00'),
(4, '+44 7700 900123', 'Thank you for your message', '2024-01-14 16:30:00'),
(5, '+81 90 1234 5678', '了解しました', '2024-01-14 14:35:00'),
(6, '+82 10 1234 5678', '감사합니다', '2024-01-14 12:05:00'),
(9, '+86 150 0000 0001', '收到，感谢提醒', '2024-01-15 08:10:00'),
(10, '+86 150 0000 0002', '验证码已收到', '2024-01-15 07:35:00'),
(11, '+86 188 0000 0001', '好的，正在登录', '2024-01-14 20:05:00');

-- ============================================================
-- 5. 交易记录表 (transactions)
-- ============================================================
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL CHECK (type IN ('recharge', 'consumption')),
    amount INTEGER NOT NULL,
    balance_before INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入交易记录
INSERT INTO transactions (user_id, type, amount, balance_before, balance_after, description) VALUES
(1, 'recharge', 10000, 0, 10000, '初始充值'),
(1, 'consumption', 100, 10000, 9900, '发送短信 100 条'),
(1, 'recharge', 5000, 9900, 14900, '在线充值'),
(1, 'consumption', 200, 14900, 14700, '发送短信 200 条'),
(1, 'recharge', 10000, 14700, 24700, '管理员充值'),
(2, 'recharge', 5000, 0, 5000, '初始充值'),
(2, 'consumption', 500, 5000, 4500, '发送短信 500 条'),
(2, 'recharge', 2000, 4500, 6500, '在线充值'),
(3, 'recharge', 1000, 0, 1000, '初始充值'),
(3, 'consumption', 300, 1000, 700, '发送短信 300 条'),
(3, 'recharge', 500, 700, 1200, '在线充值'),
(4, 'recharge', 500, 0, 500, '初始充值'),
(4, 'consumption', 100, 500, 400, '发送短信 100 条');

-- ============================================================
-- 6. 用户权限配置表 (user_permissions)
-- ============================================================
CREATE TABLE user_permissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    permission_key VARCHAR(100) NOT NULL,
    permission_value VARCHAR(255),
    is_granted BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, permission_key)
);

-- 插入权限配置
INSERT INTO user_permissions (user_id, permission_key, permission_value, is_granted) VALUES
-- 管理员权限
(1, 'sms_send', 'unlimited', true),
(1, 'sms_batch', 'unlimited', true),
(1, 'sms_schedule', 'unlimited', true),
(1, 'user_manage', 'all', true),
(1, 'config_manage', 'all', true),
(1, 'view_stats', 'all', true),
(1, 'transaction_manage', 'all', true),
-- 经理权限
(2, 'sms_send', 'unlimited', true),
(2, 'sms_batch', '10000', true),
(2, 'sms_schedule', '1000', true),
(2, 'view_stats', 'self', true),
(2, 'transaction_view', 'self', true),
(2, 'user_manage', 'none', false),
(2, 'config_manage', 'none', false),
-- 普通用户权限
(3, 'sms_send', '500', true),
(3, 'sms_batch', 'none', false),
(3, 'view_stats', 'self', true),
(3, 'transaction_view', 'self', true),
(4, 'sms_send', '200', true),
(4, 'sms_batch', 'none', false),
-- 访客权限
(5, 'login', 'allowed', true),
(5, 'view_balance', 'allowed', true);

-- ============================================================
-- 7. 短信模板表 (sms_templates)
-- ============================================================
CREATE TABLE sms_templates (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    template_name VARCHAR(255) NOT NULL,
    template_content TEXT NOT NULL,
    template_type VARCHAR(50) CHECK (template_type IN ('verification', 'notice', 'promotion', 'custom')),
    is_global BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入短信模板
INSERT INTO sms_templates (user_id, template_name, template_content, template_type, is_global) VALUES
(NULL, '验证码模板', '【验证码】您的验证码是：{code}，5分钟内有效，请勿泄露。', 'verification', true),
(NULL, '通知模板', '【通知】尊敬的客户，您好！{content}如有疑问，请致电客服。', 'notice', true),
(NULL, '推广模板', '【促销】尊敬的客户，{content}回复TD退订', 'promotion', true),
(NULL, '问候模板', '【问候】尊敬的客户，祝您{time}愉快！', 'custom', true),
(1, '公司通知', '【{company}】{content}', 'notice', false),
(1, '会员通知', '【会员】{content}', 'notice', false);

-- ============================================================
-- 8. 系统日志表 (system_logs)
-- ============================================================
CREATE TABLE system_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    module VARCHAR(50) NOT NULL,
    description TEXT,
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入系统日志
INSERT INTO system_logs (user_id, action, module, description, ip_address) VALUES
(1, 'login', 'auth', '用户登录成功', '192.168.1.100'),
(1, 'send_sms', 'sms', '发送短信到 +86 138 0000 0001', '192.168.1.100'),
(1, 'send_sms', 'sms', '发送短信到 +86 138 0000 0002', '192.168.1.100'),
(1, 'batch_send', 'sms', '批量发送短信 10 条', '192.168.1.100'),
(2, 'login', 'auth', '用户登录成功', '192.168.1.101'),
(2, 'send_sms', 'sms', '发送短信到 +86 150 0000 0001', '192.168.1.101'),
(3, 'login', 'auth', '用户登录成功', '192.168.1.102'),
(1, 'update_config', 'admin', '更新国家配置: CN', '192.168.1.100'),
(1, 'recharge', 'transaction', '用户充值: user_id=2, amount=2000', '192.168.1.100');

-- ============================================================
-- 9. 定时任务表 (scheduled_tasks)
-- ============================================================
CREATE TABLE scheduled_tasks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    task_type VARCHAR(50) NOT NULL CHECK (task_type IN ('sms', 'batch_sms', 'report')),
    task_name VARCHAR(255) NOT NULL,
    execute_at TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'executing', 'completed', 'failed', 'cancelled')),
    result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入定时任务
INSERT INTO scheduled_tasks (user_id, task_type, task_name, execute_at, status) VALUES
(1, 'sms', '定时发送验证码', '2024-01-20 10:00:00', 'pending'),
(1, 'batch_sms', '春节祝福批量发送', '2024-01-25 09:00:00', 'pending'),
(2, 'report', '周报生成', '2024-01-22 08:00:00', 'pending');

-- ============================================================
-- 10. API配置表 (api_configs)
-- ============================================================
CREATE TABLE api_configs (
    id SERIAL PRIMARY KEY,
    api_name VARCHAR(100) NOT NULL,
    api_type VARCHAR(50) NOT NULL CHECK (api_type IN ('sms', 'translation', 'payment', 'storage')),
    api_url TEXT NOT NULL,
    api_key VARCHAR(255),
    api_secret VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    rate_limit INTEGER DEFAULT 1000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入API配置
INSERT INTO api_configs (api_name, api_type, api_url, api_key, api_secret, is_active, rate_limit) VALUES
('阿里云短信', 'sms', 'https://dysmsapi.aliyuncs.com/', 'LTAI5t**********', '************', true, 10000),
('腾讯云短信', 'sms', 'https://sms.tencentcloudapi.com/', 'AKID****************', '****************', true, 10000),
('Google翻译', 'translation', 'https://translation.googleapis.com/language/translate/v2', 'AIzaSy****************', '', true, 5000),
('百度翻译', 'translation', 'https://api.fanyi.baidu.com/api/trans/vip/translate', '2023000000000000', '', true, 5000),
('支付宝', 'payment', 'https://openapi.alipay.com/gateway.do', '2023000000000000', '', true, 1000);

-- ============================================================
-- 创建索引
-- ============================================================
CREATE INDEX idx_sms_user_id ON sms(user_id);
CREATE INDEX idx_sms_status ON sms(status);
CREATE INDEX idx_sms_country ON sms(country);
CREATE INDEX idx_sms_created_at ON sms(created_at);
CREATE INDEX idx_sms_reply_sms_id ON sms_replies(sms_id);
CREATE INDEX idx_transaction_user_id ON transactions(user_id);
CREATE INDEX idx_transaction_type ON transactions(type);
CREATE INDEX idx_logs_user_id ON system_logs(user_id);
CREATE INDEX idx_logs_created_at ON system_logs(created_at);
CREATE INDEX idx_scheduled_tasks_execute_at ON scheduled_tasks(execute_at);

-- ============================================================
-- 创建视图
-- ============================================================

-- 短信统计视图
CREATE OR REPLACE VIEW sms_stats AS
SELECT 
    u.username,
    COUNT(s.id) as total_sms,
    SUM(CASE WHEN s.status = 'sent' THEN 1 ELSE 0 END) as sent_count,
    SUM(CASE WHEN s.status = 'delivered' THEN 1 ELSE 0 END) as delivered_count,
    SUM(CASE WHEN s.status = 'failed' THEN 1 ELSE 0 END) as failed_count,
    SUM(CASE WHEN s.status = 'pending' THEN 1 ELSE 0 END) as pending_count
FROM users u
LEFT JOIN sms s ON u.id = s.user_id
GROUP BY u.id, u.username;

-- 用户余额视图
CREATE OR REPLACE VIEW user_balance_view AS
SELECT 
    u.id,
    u.username,
    u.email,
    u.role,
    u.remaining_balance,
    u.send_limit,
    COALESCE(SUM(CASE WHEN t.type = 'recharge' THEN t.amount ELSE 0 END), 0) as total_recharge,
    COALESCE(SUM(CASE WHEN t.type = 'consumption' THEN t.amount ELSE 0 END), 0) as total_consumption
FROM users u
LEFT JOIN transactions t ON u.id = t.user_id
GROUP BY u.id, u.username, u.email, u.role, u.remaining_balance, u.send_limit;

-- ============================================================
-- 测试查询
-- ============================================================

-- 查询所有用户
SELECT * FROM users;

-- 查询短信统计
SELECT * FROM sms_stats;

-- 查询用户余额
SELECT * FROM user_balance_view;

-- 查询国家配置
SELECT * FROM country_sms_configs WHERE is_active = true;

-- 查询今日发送量
SELECT COUNT(*) as today_sms FROM sms 
WHERE DATE(sent_at) = CURRENT_DATE AND status IN ('sent', 'delivered');

-- ============================================================
-- 数据库创建完成！
-- ============================================================
