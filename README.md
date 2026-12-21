# flyingcx — Personal Research, Deep Project Dossiers & Progress Hub

一个遵循 **Apple 官网级极简设计语言**（Apple Newsroom / MacBook Pro / Apple Developer 风格）打造的多视图纯静态个人科研主页与全量项目进度中枢。现已全面升级为 **V2 多页面深度专页架构**：内置 **20 个真实项目** 的独立全屏深度档案（`#/project/:id`）、**20 / 20 已绑定真实 `@754717731` GitHub 仓库**（9 Public + 11 Private，0 空链接）、演进与搁置项目重启中枢（`#/roadmap`）、全量 GitHub 仓库总览目录（`#/repos`）、`⌘K` Spotlight 全局快搜，以及供所有 Agent 一键调用的零依赖同步引擎 `scripts/sync_project.mjs`。

线上访问：**[https://754717731.github.io/](https://754717731.github.io/)**

---

## 核心特性（V2 升级版）

- **四大视图 Hash SPA 路由（零后端 / 零 404）**：
  - `#/` **总览首页**：首屏宣言、Executive Telemetry 实时统计仪表盘、12 栏非对称 Apple Bento 旗舰聚焦区与全量项目进度矩阵；
  - `#/project/:id` **独立全屏 Apple 项目深度专页**：为全部 20 个项目分别呈现粘性子导航（概览 · 问题背景 · 系统架构 · 实验数据 · 代码解剖 · 演进与重启）、真实 GitHub 仓库直达按钮、指标大字报、痛点与核心破局、架构流水线图与核心模块拆解、定量实验对比表格、代码目录解剖图谱、阶段演进时间轴与带一键复制命令的重启作战卡；
  - `#/roadmap` **演进路线与搁置重启中枢**：按距离收口最近排序聚焦搁置待拾起与进行中项目，集中展示当前停点诊断、优先入口文件与重启核对清单；
  - `#/repos` **全量 GitHub 仓库目录**：统一汇总 `@754717731` 名下全部 20 个项目仓库与 2 个关联补充仓库，支持 Public / Private 筛选、一键直达与克隆命令复制。
- **`⌘K` / `Ctrl+K` 全局 Spotlight 快搜**：随时模糊检索 20 个项目标题、领域、技术栈、核心指标、代码路径与深度档案内容，键盘上下选择直达独立专页。
- **20 / 20 真实 GitHub 仓库绑定与隐私合规**：
  - 全部 20 个项目已脱敏同步至 [`https://github.com/754717731`](https://github.com/754717731)（9 个 `Public` 通用工具与已完成项目 + 11 个 `Private` 在研课题与未发表论文），同时包含 2 个关联补充仓库（`wsp-brainmap-phase2-sync`、`iccn2027-a100-sync`）；详见 [docs/github_sync_report.md](./docs/github_sync_report.md)。
  - 完整数据校验门禁确保 0 密钥、0 私钥、0 学号、0 本地盘符泄露、0 空仓库链接与 20/20 深度档案全覆盖。
- **Apple 官网级亮暗双主题**：浅色（`#F5F5F7` + `#FFFFFF`）与深色钛金属（`#000000` + `#151517`）平滑切换，毛玻璃粘性导航、微边框、克制动效与等宽数字排版（`tabular-nums`）。

---

## 项目架构

```text
personal_website/
├── .github/workflows/deploy-pages.yml   # GitHub Pages 官方 Actions 自动构建发布
├── public/
│   ├── _redirects                       # Cloudflare Pages SPA 回退配置
│   └── favicon.svg
├── scripts/
│   ├── manage_projects.mjs              # 统计 / 搁置队列 / Schema 与隐私全量审计 CLI
│   └── sync_project.mjs                 # 供所有 Agent 调用的零依赖项目同步与自动发布 CLI
├── src/
│   ├── data/
│   │   ├── site_data.json               # 20 个项目元数据与真实 @754717731 GitHub 仓库绑定
│   │   ├── deep_dossiers.json           # 20 个项目全维技术深度档案（架构/实验/目录/重启手册）
│   │   └── repo_links_manifest.json     # 20/20 GitHub 仓库实测核验清单
│   ├── types/portfolio.ts               # 严格 TypeScript 数据契约（含 Raw & Normalized Dossier）
│   ├── hooks/useHashRoute.ts            # Hash 路由解析与页面切换状态
│   ├── lib/
│   │   ├── loadSiteData.ts              # 融合 site_data + deep_dossiers + repo_links_manifest
│   │   └── clipboard.ts                 # 剪贴板一键复制封装
│   └── components/
│       ├── Navbar.tsx                   # 毛玻璃导航栏（总览 / 路线图 / 仓库库 / ⌘K / 亮暗切换）
│       ├── HeroSection.tsx              # 首屏宣言 + Executive Telemetry 指标胶囊
│       ├── BentoShowcase.tsx            # 12 栏非对称 Apple Bento 旗舰聚焦区
│       ├── ProjectMatrix.tsx            # 全量项目矩阵（直达独立深度专页）
│       ├── ProjectDetailPage.tsx        # 独立全屏 Apple 项目深度专页 (#/project/:id)
│       ├── RoadmapPage.tsx              # 演进与搁置项目重启中枢 (#/roadmap)
│       ├── ReposPage.tsx                # 20/20 GitHub 仓库总览目录 (#/repos)
│       ├── SpotlightSearch.tsx          # ⌘K / Ctrl+K 全局快搜面板
│       ├── ProjectSheet.tsx             # 轻量快览抽屉（支持一键跳入完整专页）
│       └── ProgressBar.tsx / ProgressRing.tsx / StatusBadge.tsx / Footer.tsx
├── docs/
│   ├── github_sync_report.md            # 20/20 GitHub 仓库脱敏同步与 ls-remote 实测报告
│   ├── oss_selection_and_hosting.md     # MIT 开源选型与免费托管深度手册
│   ├── project_audit_summary.md         # 20 个真实项目盘点与脱敏审计记录
│   └── screenshots/                     # Orca 内置浏览器多视图高清验收截图
├── vite.config.ts                       # base: './' 全相对路径兼容（零 404）
└── vercel.json                          # Vercel 零配置静态托管支持
```

---

## Agent 标准一键同步引擎（`scripts/sync_project.mjs`）

每当新建个人项目，或完成阶段性实验推进、状态变更（进行中 / 搁置 / 里程碑 / 已完成 / 归档）时，所有 Agent 或开发者均可直接调用零依赖 CLI `scripts/sync_project.mjs` 同步项目元数据与深度档案，并在通过 Schema + 隐私硬门禁后自动推送上线：

### 1. 快速增量更新项目进度、里程碑与仓库地址

```powershell
$env:NPM_CONFIG_CACHE='D:\Temp\pw_npm_cache'
$env:XDG_CACHE_HOME='D:\Temp\pw_xdg_cache'
$env:TMP='D:\Temp\pw_tmp'
$env:TEMP='D:\Temp\pw_tmp'
$env:PYTHONDONTWRITEBYTECODE='1'

node scripts/sync_project.mjs `
  --id wsp-brain-map `
  --progress 80 `
  --status active `
  --repo https://github.com/754717731/wsp-brain-map `
  --visibility private `
  --add-milestone "Exp1 控制变量网格完成" `
  --set-current-milestone "Exp2–Exp3 联立零空间验证" `
  --next "补齐跨架构矩阵与高功效盲测" `
  --dry-run
```

确认 `--dry-run` 校验无误后，将 `--dry-run` 替换为 `--push`，即可自动提交 `src/data/` 并使用账户级 SSH 密钥推送至 `origin master`，触发 GitHub Actions 自动刷新 `https://754717731.github.io/`。

### 2. 通过 JSON 补丁文件批量更新项目与深度专页档案

```powershell
node scripts/sync_project.mjs --upsert-file D:\Temp\pw_tmp\project_patch.json --push
```

> `--upsert-file` 同时支持单个项目补丁 `{ id, ..., deepDossier: {...} }`、`{ project, deepDossier }` 或批量 `{ projects: [...], dossiers: {...} }`；自动同步 `src/data/site_data.json`、`data/site_data.json` 与 `src/data/deep_dossiers.json`，并自动刷新 `profile.snapshotDate` 与 `updatedAt`。

### 3. 全量数据统计与合规审计命令

```powershell
npm run projects:validate  # 校验 20/20 非空 GitHub 链接、20/20 深度档案与 0 隐私违规
npm run projects:stats     # 查看全量项目分布、Public/Private 仓库数与深度档案覆盖率
npm run projects:paused    # 查看搁置项目重启队列（按距离完成从近到远排序）
npm run typecheck          # TypeScript 严格类型检查
npm run build              # 生产构建至 dist/
```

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
npm run typecheck # TypeScript 严格类型校验
npm run build     # 生产构建至 dist/
npm run preview   # 本地预览生产静态包
```

### 线上自动发布（GitHub Pages）

推送至 `origin master`（`git@github.com:754717731/754717731.github.io.git`）后，[`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) 自动执行 `npm ci && npm run build` 并将 `dist/` 发布至 **[https://754717731.github.io/](https://754717731.github.io/)**（约 40–60 秒生效）。

更多开源选型依据与多平台部署细节，请查阅 [docs/oss_selection_and_hosting.md](./docs/oss_selection_and_hosting.md)。

---

## 开源协议与致谢

本项目基于 [MIT License](./LICENSE) 开源，核心视觉与组件模式致谢以下 MIT 开源项目：

- [Ladvace/astro-bento-portfolio](https://github.com/Ladvace/astro-bento-portfolio)
- [itsyujay/apple-style-portfolio](https://github.com/itsyujay/apple-style-portfolio)
- [realstoman/react-tailwindcss-portfolio](https://github.com/realstoman/react-tailwindcss-portfolio)
- [Gothsec/dark-minimal](https://github.com/Gothsec/dark-minimal)
