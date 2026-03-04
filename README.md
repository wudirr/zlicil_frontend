# Zelin 智能云图库

一个基于 Vue 3 + Ant Design Vue 开发的智能云图库 SaaS 平台前端项目。

![Vue 3](https://img.shields.io/badge/Vue-3.5+-42b883?style=flat&logo=vue.js)
![Ant Design Vue](https://img.shields.io/badge/Ant%20Design%20Vue-4.2+-0170fe?style=flat)
![Vite](https://img.shields.io/badge/Vite-7.3+-646cff?style=flat&logo=vite)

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

## 相关链接

- [Vue 3 文档](https://vuejs.org/)
- [Ant Design Vue](https://antdv.com/)
- [Vite 构建工具](https://vitejs.dev/)
- [Live2D Widget](https://github.com/stevenjoezhang/live2d-widget)

## 许可证

仅供学习交流使用，模型资源来自互联网，请勿商用。

---

Made with ❤️ by Zelin Team
