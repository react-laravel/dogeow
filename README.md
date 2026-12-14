# 技术栈

## 前端

- React + [Next.js](https://nextjs.org) 15
- [shadcn](https://ui.shadcn.com/)（UI） + Tailwind CSS
- Zustand（状态管理） + Immer（辅助）
- Zod（字段验证）
- react-hook-form（表单填写）
- (Lucide)[https://lucide.dev/]（图标）
- Canvas / Three.js
- SWR
- React DnD（拖放）
- Sentry (错误跟踪)
- Husky + lint-staged (Git钩子)
- GitHub Actions(自动化流程)

## 后端

大致使用：

- [Laravel](https://laravel.com/) + [Reverb](https://laravel.com/docs/12.x/reverb)（WebSocket）

其他请查看仓库，地址 https://github.com/react-laravel/dogeow-api

## 编写本代码时的规范

- 保存时自动格式化代码（Prettier）+ 提交代码时 ESLint 检查 + 推送时 TypeScript 检查
- 不 "AnyScript"、不 「// eslint-disable-next-line @typescript-eslint/no-explicit-any」注释。

> 这是目标（部分代码可能还没有改正）

## 构建与分析

```bash
npm ci                  # 安装锁定依赖
npm run build           # 生产构建 (next build)
npm run analyze         # 生成 bundle 分析报告 (next experimental-analyze)
```

## 部署

推送到 `main` 后由 GitHub Actions 自动构建并发布前端；手动触发工作流默认只做校验、不发布。
服务器地址、SSH 凭据和构建用的环境变量都放在仓库 Secrets 中，不写进代码仓库。
