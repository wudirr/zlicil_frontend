# 团队影像中心

一个基于 Vue 3 + Ant Design Vue + Spring Boot 的智能云图库 SaaS 平台。

![Vue 3](https://img.shields.io/badge/Vue-3.5+-42b883?style=flat&logo=vue.js)
![Ant Design Vue](https://img.shields.io/badge/Ant%20Design%20Vue-4.2+-0170fe?style=flat)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-2.6-6DB33F?style=flat)
![Java](https://img.shields.io/badge/Java-11-007396?style=flat&logo=java)

## 特性

### 核心功能
- **图片管理** ─ 支持单图上传、批量抓取、图片编辑
- **空间管理** ─ 创建和管理个人/团队空间
- **以图搜图** ─ 智能相似图片搜索
- **AI 扩图** ─ AI 智能扩展图片
- **团队协作** ─ 成员角色管理（管理员/编辑/浏览者）

### UI/UX 特色
- **暗色主题** ─ 支持亮色/暗色主题切换
- **毛玻璃效果** ─ 现代玻璃拟态设计
- **流星雨动画** ─ 动态背景效果
- **Live2D 看板娘** ─ 交互式动态角色
- **响应式设计** ─ 适配桌面端和移动端

## 技术栈

- **框架**: Vue 3 (Composition API)
- **UI 组件库**: Ant Design Vue 4.x
- **状态管理**: Pinia
- **路由**: Vue Router 4.x
- **构建工具**: Vite 7.x
- **图表**: ECharts
- **动画**: @oku-ui/motion

## 项目预览

| 首页 | 空间详情 |
|------|----------|
| ![首页](./src/assets/zelin_frontend01.png) | ![空间详情](./src/assets/zelin_frontend02.png) |

| 图片详情 | 图片上传 |
|----------|----------|
| ![图片详情](./src/assets/zelin_frontend03.png) | ![图片上传](./src/assets/zelin_frontend04.png) |

| 以图搜图 | AI 扩图 |
|----------|----------|
| ![以图搜图](./src/assets/zelin_frontend05.png) | ![AI扩图](./src/assets/zelin_frontend06.png) |

| 团队协作 |
|----------|
| ![团队协作](./src/assets/zelin_frontend07.png) |

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 项目结构

```
src/
├── assets/             # 静态资源
├── components/        # Vue 组件
│   ├── ui/            # 自定义UI组件
│   └── *.vue          # 业务组件
├── common/             # 公共配置
├── layout/             # 布局组件
├── router/            # 路由配置
├── stores/             # Pinia 状态管理
└── views/              # 页面视图
```

---

## 后端项目 (Zelin Icil Backend)

### 技术栈

- **框架**: Spring Boot 2.6.13 + Java 11
- **数据库**: MySQL + MyBatis-Plus
- **缓存/会话**: Redis + Spring Session
- **权限认证**: Sa-Token (分布式登录)
- **对象存储**: 腾讯云 COS
- **分库分表**: ShardingSphere (支持动态分表)
- **高性能队列**: Disruptor
- **分布式锁**: Redisson
- **WebSocket**: 实时图片编辑协作
- **API文档**: Knife4j
- **其他**: Hutool、Caffeine、AOP

### 项目架构

```
src/main/java/com/qysoft/zelinicil/
├── controller/          # 控制层 (用户、图片、空间、分析)
├── service/           # 业务层 (接口 + 实现)
├── mapper/            # 数据访问层
├── model/
│   ├── entity/        # 实体类
│   └── vo/            # 视图对象
├── manager/           # 管理层 (文件上传、COS、分片算法)
├── websocket/         # WebSocket 实时协作
├── disruptor/         # Disruptor 高性能队列
├── auth/              # 权限认证 (Sa-Token)
├── aop/               # AOP 切面
├── common/            # 公共组件 (配置、枚举、常量)
├── api/               # 第三方 API (以图搜图)
└── util/              # 工具类
```

### 架构图

| 系统架构 |
|----------|
| ![系统架构](./src/assets/zlicil架构图.png) |

### 核心功能

- **图片管理** - 单图上传、批量抓取、图片编辑
- **空间管理** - 个人/团队空间、空间等级
- **以图搜图** - 相似图片搜索、颜色相似度计算
- **团队协作** - 成员角色权限管理 (管理员/编辑/浏览者)
- **数据分析** - 使用统计、排行、空间使用量分析

### 后端快速开始

#### 环境要求

- JDK 11+
- Maven 3.6+
- MySQL 8.0+
- Redis 6.0+

#### 配置数据库

```sql
-- 创建数据库
CREATE DATABASE zelin_icil DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- 执行建表脚本
source sql/create_tabel.sql
```

#### 配置修改

修改 `src/main/resources/application.yml` 中的数据库和 Redis 配置：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/zelin_icil
    username: root
    password: your_password
  redis:
    host: localhost
    port: 6379
    password: your_password
```

#### 启动项目

```bash
# 打包项目
mvn clean package -DskipTests

# 运行项目
mvn spring-boot:run

# 或直接运行 jar
java -jar target/zelin-icil-backend-0.0.1-SNAPSHOT.jar
```

服务启动后，访问：
- 接口文档: http://localhost:9091/api/doc.html
- API 根路径: http://localhost:9091/api

---

## 相关链接

- [Vue 3 文档](https://vuejs.org/)
- [Ant Design Vue](https://antdv.com/)
- [Vite 构建工具](https://vitejs.dev/)
- [Live2D Widget](https://github.com/stevenjoezhang/live2d-widget)
- [Spring Boot 文档](https://spring.io/projects/spring-boot)
- [MyBatis-Plus](https://baomidou.com/)
- [Sa-Token 权限认证](https://sa-token.cc/)
- [腾讯云 COS](https://cloud.tencent.com/product/cos)

## 许可证

仅供学习交流使用，模型资源来自互联网，请勿商用。

---

Made with ❤️ by Zelin Team
