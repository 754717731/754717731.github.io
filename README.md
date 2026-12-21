# flyingcx — Apple Bento Personal Website & Progress Hub

基于 MIT 开源社区精选的 Bento Grid 与 Apple 极简设计语言重构而成的**纯静态个人主页与全量项目进度矩阵**。

## 核心特性

- **Apple 官网级设计语言**：`#F5F5F7` / `#FFFFFF` 浅色与 `#000000` / `#1D1D1F` 深色双模式无缝切换、毛玻璃粘性导航栏、极细边框与柔和多层阴影、`SF Pro` / `PingFang SC` 字体层级与 Framer Motion 弹簧动效。
- **Bento Grid 旗舰聚焦区**：非对称 Bento 卡片直观呈现核心旗舰项目指标、进度条与个人研究/工程领域分布。
- **全量项目进度矩阵**：支持按领域标签、生命周期状态（`进行中 / 阶段完成 / 搁置 / 归档`）筛选、关键词实时搜索（`/` 快捷聚焦）与多维排序。
- **Apple Sheet 详情抽屉**：点击任意项目卡片弹出毛玻璃详情 Sheet，完整展示进度时间轴、核心指标、当前卡点、下一步计划与 GitHub 仓库直达链接。
- **免域名、免服务器全自动免费部署**：`base: './'` 全相对路径兼容，内置 GitHub Pages Actions 工作流、Cloudflare Pages `_redirects` 与 `vercel.json`。

## 快速开始

```bash
npm install
npm run dev
npm run build
```

详细的开源选型调研、改造说明与 100% 免费上线指南，请参阅 [docs/oss_selection_and_hosting.md](./docs/oss_selection_and_hosting.md)。

## 开源协议与致谢

本项目采用 [MIT License](./LICENSE)，核心设计灵感与组件模式致谢以下 MIT 开源项目：

- [Ladvace/astro-bento-portfolio](https://github.com/Ladvace/astro-bento-portfolio)
- [itsyujay/apple-style-portfolio](https://github.com/itsyujay/apple-style-portfolio)
- [realstoman/react-tailwindcss-portfolio](https://github.com/realstoman/react-tailwindcss-portfolio)
- [Gothsec/dark-minimal](https://github.com/Gothsec/dark-minimal)
