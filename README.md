# CloudLectureNotes

云讲义与在线教学平台前端，基于 Vue 3 + TypeScript + Vite 构建，面向学生、教师与管理员提供讲义阅读与批注、课程与作业管理、论坛互动、即时消息与学习数据统计等能力。

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Element Plus](https://img.shields.io/badge/Element%20Plus-2.x-409eff)
![License](https://img.shields.io/badge/License-MIT-green)

## 界面预览

> 以下界面由本地 Vite 前端实际运行截取，接口使用演示数据。

| 登录页 | 教师端课程管理 |
|---|---|
| ![登录页](docs/screenshots/login.png) | ![教师端课程管理](docs/screenshots/courses.png) |

## 功能特性

- **认证与权限**：登录 / 注册、角色路由守卫（学生 / 教师 / 管理员）、Token 持久化与请求拦截
- **讲义学习**：讲义列表、在线阅读、批注与在线编辑器、分享、收藏与浏览历史
- **作业与成绩**：作业提交与管理、成绩管理
- **教学管理**：课程管理、班级管理、学生名单、公告与 FAQ 智能问答
- **互动交流**：论坛、好友与关注、私信通知、WebSocket 实时消息（SockJS + STOMP）
- **学习分析**：学习数据看板与图表统计（ECharts）
- **后台管理**：用户管理、角色权限、FAQ 与内容管理

## 技术栈

| 类别 | 技术 |
|---|---|
| 框架 | Vue 3.5、TypeScript 5.9、Vite 7 |
| 路由与状态 | Vue Router 4、Pinia 3 |
| UI 与可视化 | Element Plus、lucide-vue-next、ECharts |
| 网络与通信 | Axios、js-cookie、SockJS、@stomp/stompjs |
| 文档处理 | marked（Markdown）、mammoth（Word）、pdfjs-dist / vue-pdf-embed（PDF） |
| 工程化 | ESLint 9、vue-tsc、npm |

## 目录结构

```text
src/
├── api/          按业务域拆分的接口模块（认证、讲义、作业、课程、论坛、消息等）
├── assets/       静态资源与样式
├── components/   通用组件
├── layout/       教师端 / 学生端 / 管理端布局
├── router/       路由与角色守卫
├── stores/       Pinia 状态管理
├── types/        TypeScript 类型定义
├── utils/        请求封装、Token 管理、加载状态等工具
└── views/        页面：auth、dashboard、lectures、homework、courses、
                  forum、messages、contacts、profile、data、admin 等
```

## 快速开始

环境要求：Node.js `^20.19.0 || >=22.12.0`。

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env

# 启动开发服务器（默认 http://localhost:5173）
npm run dev
```

## 环境变量

| 变量 | 说明 | 示例 |
|---|---|---|
| `VITE_API_URL` | API 基础地址 | `/api` |
| `VITE_WS_URL` | WebSocket 地址（SockJS） | `http://localhost:8080/api/ws` |
| `VITE_CORS_ORIGINS` | 允许的前端来源 | `http://localhost:5173,http://localhost:3000` |
| `VITE_APP_ENV` | 应用环境 | `development` |

## 构建与检查

```bash
npm run build        # 类型检查 + 生产构建
npm run preview      # 预览构建产物
npm run type-check   # 仅执行 vue-tsc 类型检查
npm run lint         # ESLint 检查并自动修复
```

## 相关仓库

- 后端（脱敏可运行版）：[www318/CloudLecturePlatform](https://github.com/www318/CloudLecturePlatform)

## 许可证

本项目基于 [MIT License](LICENSE) 开源。仓库已完成脱敏，不包含真实环境配置或业务数据。
