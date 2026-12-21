# GitHub 开源苹果风个人网站选型改造与免费免服务器上线手册

本文档记录本项目的 GitHub 开源模板调研结论、Apple Bento 底座改造说明，以及**零域名购买、零服务器租赁、零绑卡**的 100% 免费静态上线完整操作指南。

---

## 一、GitHub 开源项目调研与选型结论

通过 GitHub REST API 与源码实测，共筛选对比 4 个高颜值、**MIT 开源协议**友好的极简 / Bento Grid / Apple 风格个人作品集仓库：

| 仓库名称 | GitHub 链接 | Stars（调研时） | 协议 | 原生技术栈 | 核心亮点与借鉴点 | 局限性 |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **Ladvace/astro-bento-portfolio** | https://github.com/Ladvace/astro-bento-portfolio | 404 | MIT | Astro + Tailwind | GitHub 上星标最高的极简 Bento Grid 作品集；非对称 `colSpan` / `rowSpan` 卡片编排、微动效与克制的视觉节奏 | 偏深色复古像素/游戏风，默认不含中文项目进度矩阵与状态筛选 |
| **realstoman/react-tailwindcss-portfolio** | https://github.com/realstoman/react-tailwindcss-portfolio | 283 | MIT | React + Tailwind + Framer Motion | 成熟的 React 项目分类筛选、关键词搜索、明暗主题切换与详情页交互结构 | 视觉偏传统卡片列表，缺乏 Apple 质感与 Bento 聚焦区 |
| **Gothsec/dark-minimal** | https://github.com/Gothsec/dark-minimal | 280 | MIT | Astro + React + TS + Tailwind | Figma 精修的极简深色表面层次与高对比灰阶排版 | 内容区偏静态简历，缺少进度可视化和详情抽屉 |
| **itsyujay/apple-style-portfolio** | https://github.com/itsyujay/apple-style-portfolio | 36 | MIT | Astro + React + Tailwind + Three.js | 直接致敬 Apple 官网设计规范：`#F5F5F7` / `#1D1D1F` / `#6E6E73` / `#86868B` 灰阶色板、`SF Pro Display` 字体栈与 Apple Blue 强调色 | 依赖 Three.js 首屏较重，未内置 Bento 布局与项目进度时间轴 |

### 最终底座架构方案（融合改造）

本工程以 **`Ladvace/astro-bento-portfolio`** 的非对称 Bento Grid 布局架构与 **`itsyujay/apple-style-portfolio`** 的 Apple 官网级色彩排版规范为核心灵感，结合 **`realstoman/react-tailwindcss-portfolio`** 的交互筛选能力，重构为一套**轻量、极速、纯静态输出**的现代前端底座：

- **技术栈**：`Vite 6` + `React 19` + `TypeScript 5.8` + `Tailwind CSS 3.4` + `Framer Motion 12` + `Lucide Icons`
- **零 404 路径兼容**：`vite.config.ts` 强制配置 `base: './'`，所有 JS/CSS/SVG 资源均采用相对路径，无论部署在根域名（`https://flyingcx.github.io/`）、子路径（`https://flyingcx.github.io/<repo>/`）还是本地静态预览，均 100% 零 404。
- **核心 Apple 级设计改造点**：
  1. **材质与双色模式**：浅色模式 `#F5F5F7` 画布 + `#FFFFFF` Bento 卡片（`1px solid rgba(0,0,0,0.06)` + 多层柔和阴影）；深色模式 `#000000` 画布 + `#1D1D1F` 卡片；粘性毛玻璃顶栏（`backdrop-filter: saturate(180%) blur(20px)`）；首屏内联脚本防闪烁主题初始化。
  2. **排版与留白**：`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "PingFang SC", sans-serif`，`tracking-tight` 标题负字距与 `tabular-nums` 等宽数字。
  3. **核心业务组件骨架**：
     - `src/components/Navbar.tsx`：毛玻璃顶栏 + 亮暗主题切换 + GitHub 直达。
     - `src/components/HeroSection.tsx`：个人宣言区 + 在线状态胶囊 + 全量汇总指标条（在册项目 / 进行中 / 阶段完成 / 综合进度）。
     - `src/components/BentoShowcase.tsx`：非对称 Bento Grid 旗舰项目聚焦区 + 领域分布统计 Bento 卡。
     - `src/components/ProjectMatrix.tsx`：全量项目进度矩阵（支持领域分类标签、4 种状态 `进行中 / 阶段完成 / 搁置 / 归档` 分段筛选、关键词即时搜索 + `/` 快捷键、优先级/进度/更新时间排序、进度条可视化）。
     - `src/components/ProjectSheet.tsx`：macOS / iOS 风格毛玻璃 Sheet 详情抽屉（支持 `ESC` 与遮罩关闭，展示进度时间轴、核心指标卡、当前卡点、下一步计划、技术栈与 GitHub 仓库直达按钮）。
  4. **标准数据契约**：`src/types/portfolio.ts` 与 `src/data/site_data.json` 完整解耦，后续只需替换 `src/data/site_data.json` 即可零改动上线真实全量项目数据。

---

## 二、免域名、免服务器 100% 免费上线方案

无需购买个人域名、无需租用云服务器、无需绑定信用卡，以下三种方案可**同时绑定同一个 GitHub 仓库**使用，全自动同步更新。

### 方案 A（主力推荐）：GitHub Pages（官方永久免费 + 自动 HTTPS）

- **免费域名**：
  - 仓库命名为 `flyingcx.github.io` → 永久访问地址：`https://flyingcx.github.io/`
  - 仓库命名为 `personal-website` → 永久访问地址：`https://flyingcx.github.io/personal-website/`
- **已就绪自动化流水线**：[.github/workflows/deploy-pages.yml](../.github/workflows/deploy-pages.yml)
  - 监听 `main` / `master` 分支推送与手动 `workflow_dispatch`。
  - 自动执行 `npm ci` → `npm run build` → 写入 `dist/.nojekyll` 与 `dist/404.html` → 调用官方 `actions/upload-pages-artifact@v3` 与 `actions/deploy-pages@v4` 发布。

#### 3 步上线操作指南
1. **推送代码到 GitHub**：在 GitHub 新建公开仓库（推荐直接命名为 `flyingcx.github.io` 或 `personal-website`），将本仓库推送至 `main` 或 `master` 分支：
   ```powershell
   git remote add origin https://github.com/flyingcx/flyingcx.github.io.git
   git push -u origin master
   ```
2. **开启 GitHub Actions 部署源**（仅需配置一次）：
   - 打开仓库页面 → 点击顶部 **Settings** → 左侧栏 **Pages**。
   - 在 **Build and deployment → Source** 下拉框中，选择 **GitHub Actions**（不要选 Deploy from a branch）。
3. **触发并查看上线地址**：
   - 切到仓库顶部 **Actions** 标签页，等待 `Deploy Static Site to GitHub Pages` 工作流变绿（约 40–60 秒），页面会直接显示可点击的 HTTPS 访问链接。
   - 以后每次修改 `src/data/site_data.json` 并 `git push`，网站会在 1 分钟内自动更新。

---

### 方案 B（国内直连高速备选）：Cloudflare Pages（免费 `*.pages.dev`）

如果希望国内访问速度更稳、同时保留全球边缘节点加速，推荐额外绑定 **Cloudflare Pages**（完全免费、无限静态流量、无需绑卡）：

- **已就绪兼容文件**：[public/_redirects](../public/_redirects)（配置 SPA 回退规则 `/* /index.html 200`）。

#### 1 分钟零成本上线步骤
1. 访问 https://dash.cloudflare.com/ 注册或登录免费账号。
2. 左侧菜单进入 **Workers & Pages** → **Create** → 选择 **Pages** → **Connect to Git**。
3. 授权并选择你的 GitHub 仓库（与 GitHub Pages 同一仓库）。
4. 填写构建参数（共 2 项）：
   - **Framework preset**：`Vite`（或 `None`）
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
5. 点击 **Save and Deploy**，约 1 分钟后即可获得永久免费 HTTPS 域名 `https://<project-name>.pages.dev`。

---

### 方案 C（另一零配置备选）：Vercel（免费 `*.vercel.app`）

- **已就绪兼容文件**：[vercel.json](../vercel.json)。

#### 1 分钟上线步骤
1. 访问 https://vercel.com/new 使用 GitHub 账号一键登录。
2. 点击 **Import** 选择本仓库。
3. Vercel 会自动识别 Vite 与 `vercel.json`（构建命令 `npm run build`，输出目录 `dist`），直接点击 **Deploy** 即可获得 `https://<project-name>.vercel.app`。

---

## 三、本地开发、构建与下一阶段数据接入

### 1. 本地运行（Windows 零 C 盘缓存示例）
```powershell
$env:NPM_CONFIG_CACHE='D:\Temp\pw_npm_cache'
$env:XDG_CACHE_HOME='D:\Temp\pw_xdg_cache'
$env:TMP='D:\Temp\pw_tmp'
$env:TEMP='D:\Temp\pw_tmp'
$env:TMPDIR='D:\Temp\pw_tmp'

npm install
npm run dev      # 本地开发热更新预览
npm run build    # TypeScript 严格校验 + 生产静态打包至 dist/
npm run preview  # 本地模拟生产静态站点预览
```

### 2. 无缝接入真实全量项目数据
- 数据结构定义见 [src/types/portfolio.ts](../src/types/portfolio.ts)。
- 数据加载与规范化入口见 [src/lib/loadSiteData.ts](../src/lib/loadSiteData.ts)（兼容英文枚举 `active / milestone_done / paused / archived` 与中文状态 `进行中 / 阶段完成 / 搁置 / 归档`）。
- 下一阶段只需用真实扫描生成的 JSON 覆盖 [src/data/site_data.json](../src/data/site_data.json)，执行 `npm run build` 即可直接发布。
