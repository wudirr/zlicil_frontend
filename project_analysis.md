# zelin-icil-frontend 项目分析文档

## 项目概述
这是一个基于Vue 3的智能云图库前端项目，提供图片管理、空间管理、数据分析等功能。

## 技术栈
- Vue 3 (Composition API)
- Vite (构建工具)
- Ant Design Vue (UI组件库)
- Pinia (状态管理)
- Vue Router (路由管理)
- Axios (HTTP客户端)
- ECharts (数据可视化)
- Vue Cropper (图片裁剪)
- Vue3 Colorpicker (颜色选择)

## 项目结构
```
src/
├── access/          # 权限控制模块
├── assets/          # 静态资源
├── common/          # 公共工具和配置
├── components/      # 业务组件
├── layout/          # 布局组件
├── router/          # 路由配置
├── stores/          # 状态管理
└── views/           # 页面视图
```

## 核心模块分析

### 1. 权限控制模块 (access/)
- checkAccess.js: 权限检查逻辑
- index.js: 权限控制入口

### 2. 公共工具模块 (common/)
- myAxios.js: Axios封装
- request.js: 请求方法封装
- routes.js: 路由配置
- 各种枚举定义

### 3. 业务组件模块 (components/)
- 图片管理相关组件
- 空间管理相关组件
- 用户管理相关组件
- 数据分析组件

## 权限体系
- NO_LOGIN: 未登录
- IS_COMMON: 普通用户
- IS_ADMIN: 管理员
- BAN: 被封禁

## 空间类型
- PRIVATE: 私有空间
- TEAM: 团队空间

## 空间级别
- COMMON: 普通版
- PROCESSIONAL: 专业版
- FLAGSHIP: 旗舰版

## 空间权限
- SPACE_USER_MANAGE: 空间成员管理
- PICTURE_VIEW: 图片查看
- PICTURE_UPLOAD: 图片上传
- PICTURE_DELETE: 图片删除
- PICTURE_EDIT: 图片编辑
