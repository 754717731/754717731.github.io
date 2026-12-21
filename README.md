# flyingcx — Personal Research & Project Progress Hub

一个遵循 **Apple 官网级极简设计语言**（Apple Newsroom / MacBook Pro / Apple Developer 风格）打造的纯静态个人主页与全量项目进度管理面板，内置 **20 个真实项目**的进度追踪、旗舰 Bento 聚焦区、中止/搁置项目卡点重启视图，以及**零域名购买、零服务器租赁**的全自动免费部署流水线。

---

## 核心特性

- **Apple 官网级视觉与双色主题**：浅色模式（`#F5F5F7` 画布 + `#FFFFFF` 纯白卡片）与钛金属深色模式（`#000000` 纯黑画布 + `#151517` 卡片）无缝切换；毛玻璃粘性顶栏、克制微边框、柔和弥散阴影、`SF Pro` / `PingFang SC` 字体层级与等宽数字（`tabular-nums`）。
- **Executive Telemetry 全局进度仪表盘**：首屏一眼掌握项目总数（20）、进行中（3）、阶段收官/已完结（9）、搁置待重启（5）与已关联公开仓库（3 + 17 本地 Git 就绪），点击任意指标胶囊即可一键跳转并筛选对应项目。
- **Apple Bento Grid 旗舰聚焦区**：6 个代表性旗舰项目（WSP Brain Map、DuanYun、WSP-Sec Forensics、AI Token Monitor for Orca、H-DEIM、UniSeal）+ 交互式「四大领域版图」卡片，内置微缩 SVG 环形进度条与核心量化指标大字报。
- **全量项目进度矩阵与「搁置待拾起」追踪台**：
  - 支持 **4 大领域标签** + **Apple 分段控制器（`全部` / `进行中` / `搁置待拾起` / `阶段完成` / `历史归档`）** + **即时搜索（按 `/` 快速聚焦）** 组合过滤；
  - 专为「项目做着做着中止、忘记进行到哪一步」打造：搁置视图按**完成度从高到低**排序，并在每张卡片与详情抽屉直接高亮**已完成里程碑、停下的具体卡点与下一步重启入口**；
  - 公开仓库提供一键直达 GitHub，本地就绪项目优雅展示 `本地 Git 就绪 · 待推送` 并支持一键复制建议仓库地址。

---

## 项目架构

```text
personal_website/
├── .github/workflows/deploy-pages.yml   # GitHub Pages 官方 Actions 自动构建发布
├── public/
│   ├── _redirects                       # Cloudflare Pages SPA 回退配置
│   └── favicon.svg
├── scripts/
│   └── manage_projects.mjs              # 命令行统计 / 搁置队列查看 / JSON 校验与隐私审计
├── src/
│   ├── data/site_data.json              # 唯一核心数据源（编辑此文件即可更新全站）
│   ├── types/portfolio.ts               # 严格 TypeScript 数据契约
│   ├── lib/loadSiteData.ts              # 数据规范化与状态元信息
│   └── components/
│       ├── Navbar.tsx                   # 毛玻璃导航栏 + 搁置追踪直达 + 亮暗切换
│       ├── HeroSection.tsx              # 首屏宣言 + Executive Telemetry 5 指标胶囊
│       ├── BentoShowcase.tsx            # 12 栏非对称 Apple Bento 旗舰聚焦区
│       ├── ProjectMatrix.tsx            # 全量项目矩阵 + 搁置重启追踪台
│       ├── ProjectSheet.tsx             # Apple Sheet 详情抽屉（里程碑 ✓/●/○ + 一键复制）
│       ├── ProgressBar.tsx / ProgressRing.tsx / StatusBadge.tsx
│       └── Footer.tsx
├── docs/
│   ├── oss_selection_and_hosting.md     # MIT 开源选型与免费托管深度手册
│   ├── project_audit_summary.md         # 20 个真实项目盘点与脱敏审计记录
│   └── screenshots/                     # 真实浏览器多视图验收截图
├── vite.config.ts                       # base: './' 全相对路径兼容（零 404）
└── vercel.json                          # Vercel 零配置静态托管支持
```

---

## 一行更新项目进度与仓库链接

全站所有项目内容均由 [`src/data/site_data.json`](./src/data/site_data.json) 驱动，无需改动任何前端代码：

1. 打开 `src/data/site_data.json`，找到对应项目条目，直接修改 `progress`（`0–100`）、`status`（`active` / `paused` / `milestone` / `completed` / `archived`）、`milestones`、`nextStepOrBlocker` 或将 `repoUrl` 从 `null` 改为公开 GitHub 链接（同时将 `repoVisibility` 设为 `"public"`）。
2. 使用内置命令行工具实时查看统计与运行隐私/Schema 校验：

```bash
npm run projects:stats     # 查看全量项目分布、均值进度与旗舰列表
npm run projects:paused    # 查看搁置项目重启队列（按距离完成从近到远排序）
npm run projects:validate  # 校验 JSON Schema 并扫描密钥/路径/敏感词
```

---

## 3 步免费免域名、免服务器上线

本项目已在 `vite.config.ts` 中配置 `base: './'`，静态产物 `dist/` 同时零改动兼容 **GitHub Pages**、**Cloudflare Pages** 与 **Vercel**。

### 方式一：GitHub Pages（主力推荐，永久免费 + 自动 HTTPS）

1. **在 GitHub 创建公开仓库**（推荐使用 `flyingcx.github.io` 直接获得根域名 `https://flyingcx.github.io/`，或命名为 `personal-website` 获得 `https://flyingcx.github.io/personal-website/`）。
2. **关联远程仓库并推送 `master` 分支**：
   ```powershell
   git remote add origin https://github.com/flyingcx/flyingcx.github.io.git
   git push -u origin master
   ```
3. **一次性开启 GitHub Actions 部署源**：
   - 进入仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
   - 切至顶部 **Actions** 页签，等待 `Deploy Static Site to GitHub Pages` 工作流变绿（约 40–60 秒）即可访问线上地址；此后每次修改 `src/data/site_data.json` 并 `git push` 均自动更新。

### 方式二：Cloudflare Pages（国内直连高速备选，免费 `*.pages.dev`）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**。
2. 选择本 GitHub 仓库，填写两项构建配置：
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
3. 点击 **Save and Deploy**，约 1 分钟即可获得永久免费 HTTPS 地址（已内置 `public/_redirects` 支持 SPA 回退）。

---

## 本地开发与构建（Windows 零 C 盘缓存）

```powershell
$env:NPM_CONFIG_CACHE='D:\Temp\pw_npm_cache'
$env:XDG_CACHE_HOME='D:\Temp\pw_xdg_cache'
$env:TMP='D:\Temp\pw_tmp'
$env:TEMP='D:\Temp\pw_tmp'
$env:TMPDIR='D:\Temp\pw_tmp'
$env:PYTHONDONTWRITEBYTECODE='1'

npm ci
npm run dev       # 启动本地热更新开发服务器
npm run build     # TypeScript 严格校验 + 生产构建至 dist/
npm run preview   # 本地预览生产静态包
```

更多开源选型依据与多平台部署细节，请查阅 [docs/oss_selection_and_hosting.md](./docs/oss_selection_and_hosting.md)。

---

## 开源协议与致谢

本项目基于 [MIT License](./LICENSE) 开源，核心视觉与组件模式致谢以下 MIT 开源项目：

- [Ladvace/astro-bento-portfolio](https://github.com/Ladvace/astro-bento-portfolio)
- [itsyujay/apple-style-portfolio](https://github.com/itsyujay/apple-style-portfolio)
- [realstoman/react-tailwindcss-portfolio](https://github.com/realstoman/react-tailwindcss-portfolio)
- [Gothsec/dark-minimal](https://github.com/Gothsec/dark-minimal)
