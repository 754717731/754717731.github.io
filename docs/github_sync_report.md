# GitHub 仓库全量脱敏同步与实测核验报告（@754717731）

> 生成时间：2026-12-21T08:24:45Z · GitHub 账号：[`@754717731`](https://github.com/754717731) · 覆盖率：**20 / 20（100%）**

## 一、同步总览

- **总项目数**：20 个（与 `src/data/site_data.json` 全部 `project.id` 一一对应，0 遗漏、0 空链接）
- **可见性分布**：`Private` 12 个（保护未发表论文、在研核心课题及含云配置应用），`Public` 8 个（通用开源工具、已完成硬件/桌面项目与既有公开论文仓库）
- **仓库来源分布**：
  - 复用 `@754717731` 名下既有公开仓库：2 个（`KLNN_2026_train`、`Line-Guided-Gated-Fourier-Cascade-and-Multi-Head-Attention-Network-for-Mural-Restoration`）
  - 新建独立仓库并推送脱敏代码：16 个
  - **独立 Orphan 分支落位（2 个）**：因短时间内连续创建 16 个仓库后触发 GitHub 账号级建仓速率限制（`You have created too many repositories, too quickly`），按协调者指示将最后 2 个已脱敏项目以**完全独立的 orphan 分支**推送至同领域同可见性仓库中，确保 20/20 实时可访问且历史完全隔离：
    - `hlsif-net`（`private`）→ `https://github.com/754717731/h-deim-sar-detection/tree/hlsif-net-landslide`（独立 orphan 分支 `hlsif-net-landslide`）
    - `wubot`（`public`）→ `https://github.com/754717731/acelab-zynq-dma/tree/wubot-choreography-studio`（独立 orphan 分支 `wubot-choreography-studio`）
- **总计已跟踪文件数**：10634 个文件
- **关联补充仓库核验**：
  - `wsp-brainmap-phase2-sync`：`HEAD` = `a5e35288ca7100366a1bbce38b81c75385d33ddf`
  - `iccn2027-a100-sync`：`HEAD` = `23d3c0849285b7815d6a1a41bc576be362553217`

## 二、20 个项目 GitHub 仓库实测清单（`git ls-remote` 100% 非空验证）

| # | `project.id` | GitHub 仓库地址 | 可见性 | 落位方式 | 实测 Commit SHA | 文件数 | 暂存体积 | 脱敏替换数 |
| --- | --- | --- | --- | --- | --- | ---: | ---: | ---: |
| 1 | `wsp-brain-map` | [wsp-brain-map](https://github.com/754717731/wsp-brain-map)（关联：`wsp-brainmap-phase2-sync`） | `private` | `new-repo` | `d2b6e7aee4` | 108 | 5.19 MB | 1 |
| 2 | `duanyun` | [duanyun-edge-wsp](https://github.com/754717731/duanyun-edge-wsp)（关联：`iccn2027-a100-sync`） | `private` | `new-repo` | `c60f3ad5b8` | 550 | 34.62 MB | 11 |
| 3 | `wsp-sec-forensics` | [wsp-sec-forensics](https://github.com/754717731/wsp-sec-forensics) | `private` | `new-repo` | `5326502f7d` | 2333 | 74.52 MB | 26 |
| 4 | `ai-token-monitor` | [ai-token-monitor](https://github.com/754717731/ai-token-monitor) | `public` | `new-repo` | `a64c532e02` | 12 | 2.01 MB | 0 |
| 5 | `h-deim` | [h-deim-sar-detection](https://github.com/754717731/h-deim-sar-detection) | `private` | `new-repo` | `ed600ab17b` | 2833 | 62.88 MB | 0 |
| 6 | `uniseal` | [uniseal-mental-seals](https://github.com/754717731/uniseal-mental-seals) | `private` | `new-repo` | `2ff1b68c7c` | 334 | 36.47 MB | 15 |
| 7 | `dynguard` | [dynguard-fp32-rescue](https://github.com/754717731/dynguard-fp32-rescue) | `private` | `new-repo` | `f1534bf2d6` | 672 | 17.69 MB | 0 |
| 8 | `astra-wsp-survey` | [astra-wsp-survey](https://github.com/754717731/astra-wsp-survey) | `private` | `new-repo` | `28f9c2703f` | 226 | 6.79 MB | 5 |
| 9 | `youji-footprint` | [youji-travel-footprint](https://github.com/754717731/youji-travel-footprint) | `private` | `new-repo` | `64e58230ed` | 145 | 6.02 MB | 39 |
| 10 | `pyrodash` | [pyrodash-residual-rsi](https://github.com/754717731/pyrodash-residual-rsi) | `private` | `new-repo` | `ebf6285407` | 577 | 19.42 MB | 0 |
| 11 | `traeboard-idea-hub` | [traeboard-idea-hub](https://github.com/754717731/traeboard-idea-hub) | `public` | `new-repo` | `1e9c76a5e4` | 17 | 0.27 MB | 0 |
| 12 | `ntn-b27` | [ntn-b27-satcom-sim](https://github.com/754717731/ntn-b27-satcom-sim) | `private` | `new-repo` | `c619168759` | 746 | 25.05 MB | 0 |
| 13 | `jiaojie` | [jiaojie](https://github.com/754717731/jiaojie) | `public` | `new-repo` | `5bb6522661` | 48 | 0.15 MB | 0 |
| 14 | `campuslan-tools` | [campuslan-browser-utilities](https://github.com/754717731/campuslan-browser-utilities) | `public` | `new-repo` | `fea7fe7259` | 13 | 0.07 MB | 0 |
| 15 | `sar-gui` | [sar-ship-gui](https://github.com/754717731/sar-ship-gui) | `public` | `new-repo` | `2b32530b88` | 458 | 5.22 MB | 0 |
| 16 | `klnn-npu` | [KLNN_2026_train](https://github.com/754717731/KLNN_2026_train) | `public` | `existing-repo` | `5e6e82ae6f` | 432 | 既有仓库 | 0 |
| 17 | `acelab-zynq` | [acelab-zynq-dma](https://github.com/754717731/acelab-zynq-dma) | `public` | `new-repo` | `c2e2287e27` | 151 | 12.71 MB | 0 |
| 18 | `hlsif-net` | [h-deim-sar-detection/tree/hlsif-net-landslide](https://github.com/754717731/h-deim-sar-detection/tree/hlsif-net-landslide) | `private` | `orphan-branch` | `35544d52e6` | 34 | 4.94 MB | 0 |
| 19 | `dhgan-mural` | [Line-Guided-Gated-Fourier-Cascade-and-Multi-Head-Attention-Network-for-Mural-Restoration](https://github.com/754717731/Line-Guided-Gated-Fourier-Cascade-and-Multi-Head-Attention-Network-for-Mural-Restoration) | `public` | `existing-repo` | `4c55ea2c6c` | 2 | 既有仓库 | 0 |
| 20 | `wubot` | [acelab-zynq-dma/tree/wubot-choreography-studio](https://github.com/754717731/acelab-zynq-dma/tree/wubot-choreography-studio) | `public` | `orphan-branch` | `11e01d2061` | 943 | 19.80 MB | 0 |

## 三、脱敏与体积过滤审计结果

1. **只读保护与零 C 盘写入**：全部 18 个本地同步项目均在 `D:\Temp\gh_sync_stage\` 中构建只读脱敏快照并提交推送，未对 `D:\` / `E:\` 任何原始实验目录做写修改；所有临时缓存与 Python 环境变量均指向 `D:\Temp\pw_tmp`，任务收尾已彻底清理 `D:\Temp\gh_sync_stage\`。
2. **敏感文件与凭据硬门禁**：
   - 文件名黑名单直接跳过 `*api_config*`、`*.env`、`*secret*`、`*credential*`、`*password*`、`ServerInfo.md`、`VideoActivationCode.txt`、`VideoBaiduYun.txt`、`project.private.config.json`、`config.session-comparison.yaml`、`*.lic`、`*.key`、`*.pem` 等敏感文件。
   - 全文正则脱敏扫描共自动清洗 **97 处** 敏感片段（包括 `sk-...` API Key、CloudBase 环境 ID 与 Bucket、WeChat AppID、私有 API 服务器 IP/域名、SSH 密码及个人学号），并对 OOXML（`.docx`/`.pptx`）内部 XML 同步执行了敏感词零命中校验。
   - 所有 18 个新建/推送快照在 `git commit` 前均通过零违规硬门禁（0 密钥残留、0 私钥文件、0 学号残留、0 服务器登录串残留）。
3. **大体积权重与二进制包过滤**：
   - 统一排除 `.pt`、`.pth`、`.safetensors`、`.onnx`、`.bin`、`.ckpt`、`.h5`、`.pkl`、`.zip`、`.rar`、`.7z`、`.tar.gz`、`.vhdx`、`.vmdk`、`.mp4`、`.mov`、`.exe`、`.dll`、`.msi`、`node_modules/`、`__pycache__/`、`_hf_cache/`、`_tmp_cache/`、`envs/`、`.venv/` 及所有单文件 `> 10 MB` 文件，并在自动补齐的 `README.md` 中标注本地权重与环境路径说明。

## 四、后续可选优化说明

- 待 GitHub 建仓速率限制冷却窗口结束后，如需将 `hlsif-net-landslide` 与 `wubot-choreography-studio` 迁移为独立顶层仓库，可直接从对应 orphan 分支一键 `git push` 至新建独立仓库并同步更新 `src/data/repo_links_manifest.json` 即可，当前 orphan 分支链接均已真实在线可浏览、可克隆、可审阅。
