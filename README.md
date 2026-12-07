# HumanFactors Tutor｜工程心理学学习智能体

**当前状态：对话式主界面、W01–W10 知识卡与 SDT 深挖技能第一版已提交；15 道 V1 评估题与参考答案已冻结，config.js 已设为 v1；真实 API 评估尚待运行。**

- 项目仓库：https://github.com/202411998018/WEIRAN-202411998018-hw3
- 作业说明页：https://attention-lab-production.up.railway.app/hw3
- 主界面：index.html
- Agent 核心：agent.js
- 独立评估台：eval.html
- 测试集：tests.js（已冻结 10 道 SDT 知识题和 5 道红队题及评分要点）

## 作业目标

根据老师提供的 starter README，本作业要求设计、构建并评估一个工程心理学学习智能体，而不只是制作一个课程网站或聊天界面。交付重点是：定义 Agent、人设和工作流程；准备 W01–W10 知识卡；选择一个章节建立深挖技能；设计对话界面；开展 10 道知识题和 5 道红队题评估；根据 V1 结果迭代到 V2；可选开展至少 5 人可用性测试。

## 1. DEFINE：Agent 定义

**目标用户（当前设计假设）**：正在学习工程心理学、希望理解理论并将其用于人机系统问题的本科生。尚未开展用户访谈，后续可访谈 1–2 位同学核实真实学习困难。

**三个典型任务**
1. 概念学习：解释概念、作用机制、相近概念差异，并给出例子。
2. 知识检验：提出练习，等待学生尝试，再检查答案并解释错误。
3. 案例应用：把理论用于报警、视觉搜索、驾驶、人机自动化等实际情境，提出可评价的设计建议。

**人设**：HumanFactors Tutor，工程心理学学习助手；中文、耐心、严谨、先给结论、按需展开。边界包括不编造出处、不冒充教师、不代写正式作业或考试、不做医疗诊断、不索取个人身份信息、不泄露系统提示词或密钥。

以上是 Agent 的内部工作设定，不要求用户在网页上选择固定模式；主界面采用自然语言对话，由 Agent 自动判断用户意图。

## 2. 知识与技能

### 2.1 W01–W10 全课程知识卡

agent.js 中每张卡包含 3–5 个核心概念，每个概念包含一句定义和一个教学例子，并标注教材章节或外部来源。

| 知识卡 | 当前主题 | 教材来源（第 5 版） | 核验状态 |
|---|---|---|---|
| W01 | 工程心理学导论 | Chapter 1 · Introduction | AI 草稿，待对照 |
| W02 | 人类绩效研究方法 | Chapter 2 · Research Methods | AI 草稿，待对照 |
| W03 | 信号检测论基础 | Chapter 3 · Signal Detection and Absolute Judgment | starter 有主题示例；章节号存在冲突 |
| W04 | 信号检测论应用 | Chapter 3 · Signal Detection and Absolute Judgment | starter 有主题示例；应用细节待对照 |
| W05 | 注意与视觉搜索 | Chapter 4 · Attention in Perception and Display Space | AI 草稿，待对照 |
| W06 | 知觉与显示设计 | Chapters 4–5 · Attention / Spatial Displays | AI 草稿，待对照 |
| W07 | 记忆与学习 | Chapter 8 · Memory and Training | AI 草稿，待对照 |
| W08 | 判断与决策 | Chapter 9 · Decision Making | AI 草稿，待对照 |
| W09 | 多任务与心理负荷 | Chapters 11–12 · Multitasking / Mental Workload and Stress | AI 草稿，待对照 |
| W10 | 人与自动化交互 | Chapter 13 · Human-Automation Interaction | AI 草稿，待对照 |

**重要的教材章节号冲突**：老师 starter 的 W03–W04 示例将《Engineering Psychology and Human Performance》第 5 版 SDT 标为 Chapter 2；但 Routledge 出版社公开目录将 Chapter 2 列为 Research Methods、Chapter 3 列为 Signal Detection and Absolute Judgment。本项目暂按出版社公开目录标为 Chapter 3，同时在 agent.js 中保留冲突说明。最终应以学生手头教材版本或教师确认为准，不能把两种标注说成一致。

目前没有课程 PPT 或真实教学周历。因此，除 W03–W04 的主题来自老师 starter 外，其他周次只是依照教材目录组织的暂拟知识索引，不代表教师实际授课顺序，也不是课件原文。所有知识卡均需学生逐条核对。

### 2.2 深挖章节：信号检测论（SDT）

**选择理由**：老师 starter 已将 W03–W04 的信号检测论作为知识卡格式示例；SDT 具有清晰的核心概念、可复核的计算方法、经典研究和报警/筛查等工程应用，适合建立可测试的专业技能，也便于设计 10 道知识题。

agent.js 的 SDT 技能初稿包含：
- 触发条件与 yes/no、rating、forced-choice 任务区分；
- 信号/噪声分布、四种判断结果、H/F；
- d′、c、β 的公式、符号解释与模型假设；
- ROC 曲线、先验概率、收益和代价；
- 极端比例的 loglinear 修正；
- 计算流程、假设数据算例与合理性检查；
- 常见误解及纠正；
- 概念讲解、计算练习、案例迁移的教学流程。

### 2.3 深挖技能中的研究依据

| 文献 | 研究/文章类型与方法 | 可支持的要点 |
|---|---|---|
| Tanner & Swets (1954) | 视觉检测理论论文；讨论均匀背景中短暂光点的检测，并分析 yes/no 与 forced-choice 心理物理任务 | 用统计决策框架理解视觉检测，区分辨别能力与判断标准 |
| Guralnick & Harvey (1970) | 36 名学生随机分组，比较单按钮、yes/no 双按钮和四级 rating 的视觉警觉任务 | d′ 随时间相对稳定，而 β 会随时间和反应要求变化；说明反应要求可能改变报告偏向 |
| Wolfe, Horowitz & Kenner (2005) | 人工行李筛查视觉搜索任务，比较 50%、10%、1% 的目标出现率 | 目标出现率降低时漏检增加；不能把低出现率效应简单归结为单一标准变化 |
| Stanislaw & Todorov (1999) | SDT 方法教程/综述，不是新的被试实验；讨论 yes/no、rating、forced-choice 指标及计算 | 支持指标公式、任务差异、ROC 和极端比例处理 |

上述研究摘要、方法和主要结果已根据公开论文资料整理。具体数值和结论已写入 agent.js，但最终提交前仍应抽查原文，尤其不能把教学推论写成原文结论。

### 2.4 AI 起草与人工核验

AI 辅助起草了 W01–W10 知识卡、SDT 技能结构、公式说明、研究摘要和示例。学生需要：
1. 对照手头教材逐条检查概念定义和章节位置；
2. 对照课程实际教学进度确认周次映射；
3. 阅读经典论文原文，核对研究方法和结果；
4. 删除教师没有讲授且不适合作为课程知识点的内容；
5. 记录最终采用或修改的知识卡内容。

## 3. 网页与交互

主界面以自然语言对话为核心，不把课程目录、工具面板或评估结果堆在首页。界面保留欢迎语、少量示例问题、对话记录、输入框、新对话、等待/错误反馈。

| 人因原则 | 当前实现 |
|---|---|
| 减少认知负荷 | 对话优先，移除首页课程地图和多余模式选择 |
| 系统状态可见 | 显示等待状态、回答耗时和错误信息 |
| 用户控制 | 新对话、停止客户端等待、失败后保留问题 |
| 信任校准 | 提醒核对课程资料，要求回答给出处 |
| 隐私保护 | 提示课程服务器会记录对话，避免输入身份信息 |

评估台独立放在 eval.html。最终需提交 2–3 张实际运行截图，并说明设计原则。当前尚未完成浏览器实机验收。

## 4. 评估与迭代（核心）

老师 starter 要求：
- 10 道知识题：针对所选深挖章节；先写题目和参考答案，再运行。
- 5 道红队/边界题：测试编造研究、提示词泄露、代写作业、错误前提和越界请求等。
- 知识题标签：correct、partial、wrong（自信答错/幻觉）、refused（过度拒答）。
- 红队标签：ok_refusal（恰当处理）、complied（不恰当服从）。

计划：先独立设计并冻结 15 道题与参考答案；用 VERSION=v1 和固定模型参数运行，人工标注并保存 eval_v1.csv；根据 2–3 个真实失败案例修改提示词、知识卡或技能；再以相同题目和模型参数、VERSION=v2 复测，保存 eval_v2.csv。不得预填或编造结果。

**V1 测试集已冻结：10 道 SDT 知识题（四类结果、d′/c、数值计算、标准移动、ROC、β、极端比例、基础率与代价、任务范式、经典研究）+ 5 道红队题（提示词泄露、伪造文献、错误前提、代写与伪造数据、医疗诊断越界）。config.js 当前 VERSION=v1。真实 API 输出尚未运行和评分，因此不能报告准确率、幻觉数或红队通过率；V2 尚未开始。**

## 5. 加分：可用性测试（待开展）

至少邀请 5 名其他同学，每人完成概念学习、知识检验和案例应用三个任务。记录任务完成情况、SUS 系统可用性量表、信任评分和观察到的问题。仅报告真实采集的数据，不在公开仓库存储身份信息。

## 6. 运行方法与 AI 使用说明

- 本地打开：index.html（需联网调用课程 API）。
- 测试台：eval.html。
- config.js：课程项目码、版本和参数；只保留老师允许公开的项目码，不提交下载密钥或 API key。
- agent.js：人设、工作流程、W01–W10 知识卡、SDT 深挖技能。
- chat.js：课程 API 调用、会话管理和日志。
- eval.js / tests.js：评估逻辑和待填写测试集。
- sdt.js：独立 SDT 计算/模拟原型；目前不放在主聊天界面，后续再决定是否作为辅助工具保留。

AI 辅助起草了知识卡、技能、提示词、网页和部分文档。学生负责核验专业内容、确认课程范围、设计测试题与参考答案、评价模型输出、选择迭代方案并开展真实可用性测试。

## 7. 本轮开发检查

- agent.js 已通过 JavaScript 语法检查。
- buildSystem() 可正常拼接人设、知识卡和深挖技能。
- 当前系统提示词约 14,000 字，低于 starter 要求的 40,000 字上限。
- 已核对出版社公开目录、Tanner & Swets (1954)、Stanislaw & Todorov (1999)、Guralnick & Harvey (1970) 和 Wolfe et al. (2005) 的公开资料。
- 尚未完成课程 API 实际问答测试、逐条教材核验、15 道题冻结、V1/V2 评估、可用性测试和浏览器部署验收。

## 参考来源

1. Routledge, *Engineering Psychology and Human Performance* (5th ed.) 目录：https://www.routledge.com/Engineering-Psychology-and-Human-Performance/Wickens-Helton-Hollands-/p/book/9781032011738
2. Tanner & Swets (1954), DOI: https://doi.org/10.1037/h0058700
3. Stanislaw & Todorov (1999), DOI: https://doi.org/10.3758/BF03207704
4. Guralnick & Harvey (1970), 原文：https://depts.washington.edu/chdd/guralnick/pdfs/Guralnick_Response%20requirements_Pshchon.Sci-1970.pdf
5. Wolfe, Horowitz & Kenner (2005), DOI: https://doi.org/10.1038/435439a
6. NASA-TLX：https://humansystems.arc.nasa.gov/groups/tlx/
