#!/bin/bash

#========================================
# 国际化智能短信平台 - 火山引擎一键部署脚本
#========================================

set -e

echo "=========================================="
echo "  短信平台 - 火山引擎部署脚本"
echo "=========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}请使用root用户运行此脚本${NC}"
    exit 1
fi

echo -e "${GREEN}[1/6] 更新系统...${NC}"
apt-get update && apt-get upgrade -y

echo -e "${GREEN}[2/6] 安装Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | bash
    systemctl start docker
    systemctl enable docker
else
    echo "Docker已安装"
fi

echo -e "${GREEN}[3/6] 安装Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null; then
    curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
else
    echo "Docker Compose已安装"
fi

echo -e "${GREEN}[4/6] 配置防火墙...${NC}"
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 5000/tcp
ufw -f enable

echo -e "${GREEN}[5/6] 拉取项目文件...${NC}"
cd /opt

# 如果目录存在则备份
if [ -d "/opt/sms-platform" ]; then
    echo "备份现有项目..."
    mv /opt/sms-platform /opt/sms-platform-backup-$(date +%Y%m%d)
fi

# 克隆项目（请替换为您的项目仓库地址）
echo "请将项目文件上传到 /opt/sms-platform 目录"
echo "或者配置Git仓库地址"

# 创建项目目录
mkdir -p /opt/sms-platform
cd /opt/sms-platform

echo -e "${GREEN}[6/6] 启动服务...${NC}"
# 如果有Dockerfile和docker-compose.yml
if [ -f "docker-compose.yml" ]; then
    docker-compose up -d
    echo -e "${GREEN}服务启动成功！${NC}"
else
    echo -e "${YELLOW}请先配置项目文件${NC}"
fi

# 显示服务状态
echo ""
echo "=========================================="
echo -e "${GREEN}部署完成！${NC}"
echo "=========================================="
echo ""
echo "服务地址: http://你的服务器IP:5000"
echo ""
echo "常用命令:"
echo "  查看日志: docker-compose logs -f"
echo "  停止服务: docker-compose down"
echo "  重启服务: docker-compose restart"
echo ""
echo "请确保:"
echo "  1. 在火山引擎控制台开放端口5000"
echo "  2. 配置域名（如需要）"
echo ""
