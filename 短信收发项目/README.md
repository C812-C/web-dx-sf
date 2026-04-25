# 国际化智能短信收发平台

🌍 International Smart SMS Management Platform

## 项目简介

这是一个功能完整的国际化智能短信收发平台，支持：

- 📱 在线发送短信
- ⏰ 定时发送
- 💬 短信回复管理
- 📊 批量发送
- 🌍 多国短信接口对接
- 🔄 短信内容翻译
- 👥 用户权限管理
- 💳 交易管理

## 技术栈

- **后端**: Node.js + Express
- **数据库**: PostgreSQL + Sequelize
- **前端**: HTML + CSS + JavaScript
- **部署**: Docker

## 快速开始

### 1. 克隆项目

```bash
git clone <your-repository-url>
cd 短信收发项目
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sms_platform
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
```

### 4. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

### 5. Docker部署

```bash
docker-compose up -d
```

## 默认账号

- 管理员邮箱: admin@example.com
- 管理员密码: admin123

## 功能模块

| 模块 | 说明 |
|------|------|
| 📊 控制台 | 数据统计概览 |
| 💬 短信聊天 | 聚合类聊天界面 |
| 📊 批量发送 | 一键群发短信 |
| 📋 发送记录 | 查看发送历史 |
| 🌐 国家接口 | 配置多国短信API |
| 🔄 翻译功能 | 短信内容翻译 |
| 💳 交易管理 | 充值消费记录 |
| ⚙️ 系统管理 | 用户管理 |
| 🔐 权限设置 | 角色权限配置 |

## 部署到GitHub

### 方法一：命令行部署

```bash
# 1. 初始化Git仓库
git init

# 2. 添加所有文件
git add .

# 3. 提交代码
git commit -m "Initial commit"

# 4. 创建GitHub仓库后，添加远程地址
git remote add origin https://github.com/yourusername/sms-platform.git

# 5. 推送到GitHub
git push -u origin main
```

### 方法二：GitHub Desktop

1. 下载 [GitHub Desktop](https://desktop.github.com/)
2. 登录GitHub账号
3. 选择 "Add Existing Repository"
4. 选择项目文件夹
5. 点击 "Publish repository"

### 方法三：VS Code

1. 在VS Code中打开项目
2. 点击左侧Git图标
3. 输入提交信息
4. 点击 ✓ 提交
5. 点击 "Sync" 同步到GitHub

## 目录结构

```
短信收发项目/
├── server/                 # 后端代码
│   ├── config/            # 配置文件
│   ├── middleware/        # 中间件
│   ├── models/            # 数据模型
│   ├── routes/            # 路由
│   ├── services/          # 业务逻辑
│   └── utils/             # 工具函数
├── client/                # 前端代码
├── test/                  # 测试文件
├── .env                   # 环境变量
├── Dockerfile             # Docker配置
├── docker-compose.yml     # 容器编排
├── DEPLOY.md             # 部署文档
├── preview.html           # 在线演示页面
└── package.json          # 项目配置
```

## API文档

详见 [DEPLOY.md](./DEPLOY.md)

## License

MIT
