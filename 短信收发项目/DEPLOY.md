# 国际化智能短信收发平台 - 服务器部署指南

## 📋 目录
1. [环境要求](#环境要求)
2. [本地部署](#本地部署)
3. [Docker部署](#docker部署)
4. [生产环境部署](#生产环境部署)
5. [配置说明](#配置说明)
6. [API接口文档](#api接口文档)
7. [常见问题](#常见问题)

---

## 🖥️ 环境要求

### 基础环境
- **Node.js**: v14.x 或更高版本
- **PostgreSQL**: v13.x 或更高版本
- **npm**: v6.x 或更高版本

### 可选环境（Docker部署）
- **Docker**: v20.x 或更高版本
- **Docker Compose**: v2.x 或更高版本

---

## 🚀 本地部署

### 步骤1：克隆项目并安装依赖

```bash
# 克隆项目（如果使用Git）
git clone <repository-url>
cd 短信收发项目

# 安装Node.js依赖
npm install
```

### 步骤2：配置环境变量

编辑 `.env` 文件：

```env
# 服务器配置
PORT=5000

# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sms_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT配置
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=24h

# SMS API配置
SMS_API_KEY=your_sms_api_key
SMS_API_URL=https://api.example.com/sms

# 翻译API配置
TRANSLATION_API_KEY=your_translation_api_key
```

### 步骤3：创建数据库

```bash
# 连接到PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE sms_platform;

# 退出
\q
```

### 步骤4：启动应用

```bash
# 启动开发服务器（热重载）
npm run dev

# 或启动生产服务器
npm start
```

应用将在 `http://localhost:5000` 启动。

### 步骤5：访问默认管理员账号

- **邮箱**: admin@example.com
- **密码**: admin123

---

## 🐳 Docker部署

### 方式一：使用Docker Compose（推荐）

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

### 方式二：手动构建

```bash
# 构建Docker镜像
docker build -t sms-platform .

# 运行容器
docker run -d \
  --name sms-platform \
  -p 5000:5000 \
  -e DB_HOST=your_db_host \
  -e DB_PORT=5432 \
  -e DB_NAME=sms_platform \
  -e DB_USER=postgres \
  -e DB_PASSWORD=your_password \
  -e JWT_SECRET=your_jwt_secret \
  sms-platform
```

### Docker Compose 命令

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 重新构建
docker-compose build --no-cache

# 查看日志
docker-compose logs -f

# 进入数据库容器
docker-compose exec db psql -U postgres
```

---

## ☁️ 生产环境部署

### 方式一：使用PM2（Node.js生产环境管理器）

```bash
# 全局安装PM2
npm install -g pm2

# 启动应用
pm2 start server.js --name sms-platform

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status

# 查看日志
pm2 logs sms-platform
```

### 方式二：使用Nginx反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态文件（如果有前端）
    location /static {
        alias /path/to/static/files;
    }
}
```

### 方式三：使用Systemd（Linux服务器）

创建服务文件 `/etc/systemd/system/sms-platform.service`:

```ini
[Unit]
Description=SMS Platform
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/sms-platform
ExecStart=/usr/bin/node /var/www/sms-platform/server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

然后运行：

```bash
# 重新加载systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start sms-platform

# 设置开机自启
sudo systemctl enable sms-platform

# 查看状态
sudo systemctl status sms-platform
```

---

## ⚙️ 配置说明

### 环境变量

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| PORT | 服务器端口 | 5000 |
| DB_HOST | 数据库主机 | localhost |
| DB_PORT | 数据库端口 | 5432 |
| DB_NAME | 数据库名称 | sms_platform |
| DB_USER | 数据库用户名 | postgres |
| DB_PASSWORD | 数据库密码 | - |
| JWT_SECRET | JWT密钥 | - |
| JWT_EXPIRES_IN | JWT过期时间 | 24h |
| SMS_API_KEY | 短信API密钥 | - |
| SMS_API_URL | 短信API地址 | - |
| TRANSLATION_API_KEY | 翻译API密钥 | - |

### 支持的国家

平台默认支持以下国家的短信接口：
- 🇨🇳 中国 (CN)
- 🇺🇸 美国 (US)
- 🇬🇧 英国 (GB)
- 🇯🇵 日本 (JP)
- 🇰🇷 韩国 (KR)

管理员可以通过后台添加更多国家配置。

---

## 📚 API接口文档

### 认证接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户信息 |

### 短信接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/sms/send | 发送短信 |
| GET | /api/sms/status/:id | 获取短信状态 |
| GET | /api/sms/history | 获取发送历史 |
| POST | /api/sms/cancel/:id | 取消定时短信 |
| GET | /api/sms/:id/replies | 获取回复列表 |

### 用户接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/user/profile | 获取个人信息 |
| PUT | /api/user/profile | 更新个人信息 |
| PUT | /api/user/change-password | 修改密码 |
| GET | /api/user/balance | 获取账户余额 |

### 交易接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/transaction/recharge | 充值（管理员） |
| GET | /api/transaction/history | 获取交易历史 |
| GET | /api/transaction/stats | 获取交易统计 |

### 管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/admin/users | 获取所有用户 |
| PUT | /api/admin/users/:id/status | 更新用户状态 |
| PUT | /api/admin/users/:id/limits | 设置用户限额 |
| GET | /api/admin/stats | 获取系统统计 |
| GET | /api/admin/sms-stats | 获取短信统计 |

### 国家配置接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/country-config | 获取可用国家 |
| POST | /api/country-config/add | 添加国家配置（管理员） |
| PUT | /api/country-config/update/:id | 更新配置（管理员） |
| DELETE | /api/country-config/delete/:id | 删除配置（管理员） |

### 翻译接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/translation/translate | 翻译文本 |
| POST | /api/translation/translate-batch | 批量翻译 |
| POST | /api/translation/detect | 检测语言 |

---

## ❓ 常见问题

### 1. 数据库连接失败

**问题**: 连接PostgreSQL时出现错误

**解决方案**:
```bash
# 检查PostgreSQL是否运行
sudo systemctl status postgresql

# 检查端口是否开放
telnet localhost 5432

# 确认数据库配置正确
# 检查.env文件中的DB_HOST, DB_PORT, DB_USER, DB_PASSWORD
```

### 2. 端口被占用

**问题**: 启动时提示端口5000已被占用

**解决方案**:
```bash
# 查找占用端口的进程
netstat -ano | findstr :5000

# 杀掉占用进程
taskkill /PID <进程ID> /F

# 或使用其他端口
PORT=3000 npm start
```

### 3. JWT令牌过期

**问题**: 登录后很快需要重新登录

**解决方案**:
- 在 `.env` 中调整 `JWT_EXPIRES_IN` 值
- 例如: `JWT_EXPIRES_IN=7d` (7天)

### 4. 短信发送失败

**问题**: 短信发送失败

**解决方案**:
1. 检查账户余额是否充足
2. 检查目标国家是否已配置
3. 检查短信API配置是否正确
4. 查看服务器日志获取详细错误信息

### 5. Docker容器无法启动

**问题**: Docker容器启动失败

**解决方案**:
```bash
# 查看容器日志
docker-compose logs

# 检查端口是否冲突
docker-compose ps

# 重新构建
docker-compose build --no-cache
docker-compose up -d
```

---

## 📞 技术支持

如有问题，请检查：
1. 服务器日志（错误信息）
2. 数据库连接状态
3. 环境变量配置
4. 网络连通性

---

## 📄 许可证

MIT License - 请勿用于非法用途
