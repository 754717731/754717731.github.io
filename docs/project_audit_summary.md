# 本地项目盘点与脱敏审计

> 审计日期：2026-12-21。范围为用户指定的 D:\ 与 E:\ 项目目录；外部项目仅做只读扫描，所有输出均写入当前网站工作区。敏感配置、缓存、模型权重和个人材料未被复制。

## 公开展示范围

共收录 **20 个项目**，按四大领域组织：前沿 AI 科研 7 个、计算机视觉与遥感 4 个、多智能体基础设施 4 个、全栈应用与硬件 5 个。项目状态统计：active 3、milestone 3、completed 6、paused 5、archived 3。

### 前沿 AI 科研

- **WSP Brain Map** — active，约 70%；一期 20 位独立盲态子代理完成，二期控制变量网格消融与联立零空间推进中。核心公开指标：L1–L4、12–75 ppm、0.6B→4B。
- **DuanYun** — active，约 80%；基于 Minions/MinionS 的端云协同安全与带宽感知抽检防御，目标 ICCN 2027 / IEEE INFOCOM Workshop。
- **WSP-Sec Forensics** — milestone，约 90%；零反传耐量化、无基座静态取证与演示台阶段收官，CPU 约 7.4s、AUROC 1.000、0% FPR。
- **UniSeal / Mental Seals** — milestone，约 90%；三代思想钢印、正交共存、热卸载与物理门控擦除实验收官。
- **DynGuard & FP32 Trajectory Rescue** — milestone，100%；训练动力学早期预判与 BF16 抢救阶段完成，待扩规模复核。
- **PyroDash / Residual-LoRA RSI** — paused，约 55%；F/R/P 离线消融完成，在线持续自进化闭环暂停。
- **Astra Detector Surgery & WSP Survey** — active，约 65%；视觉检测器权重修复实验与 WSP 综述并行维护。

### 计算机视觉与遥感

- **H-DEIM / SAR-Ship-DEIM** — paused，约 85%；手稿 v16，HRSID/SSDD/SRDD 实验完成，暂停于跨数据集定稿投稿前。
- **SAR-GUI** — completed，100%；训练权重、单图/批处理推理和桌面 GUI 已集成。
- **HLSIF-Net** — archived，100%；滑坡遥感高低语义融合检测网络归档。
- **DH-GAN / Mural Inpainting** — archived，100%；壁画修复与 MRI 去噪 GAN 资料归档。

### 多智能体基础设施与开发者工具

- **AI Token Monitor for Orca** — completed，100%；v2.0.0 公开发布，仓库见下表。
- **Jiaojie** — completed，100%；Codex + Claude Code 零上下文交接 Skill 与本地编排器，仓库见下表。
- **TraeBoard & Idea Hub** — paused，约 65%；PowerShell 原生 HTTP 泳道看板与本地灵感中枢原型。
- **CampusLAN & Browser Productivity Utilities** — completed，100%；CampusLAN 工作流与浏览器扩展，其中 CampusLAN 仓库公开。

### 全栈应用、通信仿真与嵌入式硬件

- **Youji Footprint** — paused，约 90%；地图网站、微信小程序、CloudBase 适配与 Zine 海报生成已完成，待正式发布。
- **NTN-B27** — paused，约 50%；Docker/WSL 复现手册与六套预设完成，WSL2 环境回归待修复。
- **KLNN NPU Operators** — completed，100%；NPU 矩阵/注意力算子与工具链资料完成。
- **ACELAB Zynq FPGA/DMA** — completed，100%；Vivado/Vitis DMA 工程验证完成。
- **Wu-Bot Choreography Studio** — archived，100%；机器人比赛动作库与桌面编舞发布版归档。

## 已检测到的真实 GitHub 仓库

| 项目 | 真实仓库 |
| --- | --- |
| AI Token Monitor for Orca | https://github.com/zosea231/ai-token-monitor |
| Jiaojie | https://github.com/zosea231/jiaojie |
| CampusLAN | https://github.com/zosea231/agy-TUNoff-CampusLAN |
| 旧版个人网站（只读参考） | https://github.com/754717731/student-profile |

其余收录项目的根目录未检测到公开 GitHub remote，已在 JSON 中标记 `repoVisibility: "local-ready"` 并提供规范的建议仓库名；没有把非 GitHub remote 或含凭据的 remote 文本写入输出。

## 证据与方法

- 只读查看了指定项目的 README、阶段报告、最新文档、目录结构、Git remote、版本/发布信息和关键工程产物存在性。
- 对 WSP Brain Map、DuanYun、WSP-Sec Forensics、Mental Seals、DynGuard、PyroDash、Astra/WSP Survey、DEIM 等项目使用了阶段报告中的公开指标；对存在审计边界的结论保留“阶段/待复核”描述，不把计划写成已完成事实。
- 目录扫描统计（只读）：D:\ 约 13,067 个目录、E:\ 约 66,425 个目录；扫描跳过缓存、构建产物、依赖目录、重解析点和隐私命名目录。该统计仅用于审计覆盖说明，不代表收录全部目录。

## 明确过滤与脱敏

明确排除所有外包接单、商业变现、破解、聊天恢复以及个人隐私材料目录；这些目录仅作为过滤规则参与只读扫描，不写入网站数据。同步过滤 API key、token、密码、服务器地址/端口、个人账号标识、学号、身份/资助/档案材料、微信/QQ 私密路径、缓存与模型权重文件名。

输出文件仅保留公开作品集所需的项目摘要、阶段、指标、技术栈、里程碑、下一步和仓库映射；本地工作区提示使用脱敏路径代号，便于后续一键修改。