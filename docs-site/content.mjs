import { tools } from './calculator-pages.mjs';
import { articles } from './product-articles.mjs';
import packages from './package-versions.json' with { type: 'json' };
export { packages };

export const copy = {
  en: {
    language: 'en',
    labels: ['Home', 'Fundlix Agent', 'Try Fundlix', 'Roadmap', 'Articles', 'Fundlix Eval', 'Fundlix Suite', 'Fundlix Data', 'Developer documentation'],
    skip: 'Skip to content',
    nav: 'Product navigation',
    docs: 'Fundlix · Open-source product',
    switch: '简体中文',
    about: 'Open-source wealth workspace',
    github: 'GitHub',
    footer: 'Product site · not investment advice',
    techSite: 'Engineering articles',
    cta: ['Try the local demo without a key', 'Explore the workspace'],
    stage: ['Available', 'Pilot / optional mode', 'Planned'],
    pageTitles: [
      'Household wealth planning and investment research | Fundlix',
      'Verifiable wealth research workspace | Fundlix Agent',
      'Household cash calculator and fund examples | Fundlix',
      'Available features, pilots and future plans | Fundlix roadmap',
      'Engineering articles with exercises you can check | Fundlix',
      'Compare agent answers on the same financial questions | Fundlix Eval',
      'Check releases, handoffs and recovery records | Fundlix Suite',
      'Check fund NAV and reference rates by date and source | Fundlix Data'
    ],
    headings: [
      [
        'Your money. Clearer decisions.',
        'How long can your cash last if you stop saving? Try your own numbers, compare funds and explore retirement plans with checkable results.',
        'Investment research workspace'
      ],
      [
        'Evidence for wealth decisions.',
        'Inspect fund disclosures and a synthetic financial-report example, then explore cash buffer and retirement exercises. No account or API key is needed for the examples.',
        'Fundlix Agent · Wealth and life'
      ],
      [
        'Follow the numbers behind a decision.',
        'Calculate your own cash buffer in this browser, then compare fund and retirement examples. You need no account or model key. Local setup is optional.',
        'Try Fundlix'
      ],
      [
        'Build toward decisions you can revisit.',
        'Our direction: help people explain how their money, time and life choices fit together. Here is what exists, what is in pilot and what is planned.',
        'Fundlix vision and roadmap'
      ],
      [
        'Read how the machinery works.',
        'Selected engineering notes that explain the product behind the report. Full technical lessons stay on the separate engineering site.',
        'Fundlix reading list'
      ],
      [
        'Did your agent get better?',
        'Compare agents and models on the same financial questions. Keep failures visible and rescore original answers with new rubrics.',
        'Fundlix Eval: offline demo and real-run evaluation'
      ],
      [
        'Fundlix Suite',
        'Open-source tools for developers working with coding agents. Coordinate edits, check what shipped and investigate failures from saved records. No Fundlix installation required.',
        'Engineering with AI'
      ],
      [
        'Financial data you can trace.',
        'From fund NAV to reference rates, keep the date, unit and source together. Compare feeds and check what was disclosed by a given date.',
        'Fundlix Data · @fundlix/data'
      ]
    ],
    mascot: 'Xiaoling, the Fundlix mascot',
    demoLine: 'Try investing, retirement and household protection examples right in the browser. No key, account or personal data needed.',
    proofTitle: 'What you should be able to check',
    proof: [
      'Open a report from a completed run.',
      'Follow a citation to the source that supports the claim.',
      'Open the same report again without sending another request.'
    ],
    proofHint:
      'Completing a run, keeping evidence intact and drawing a sound investment conclusion are separate checks.',
    currentTitle: 'What you can do now',
    features: [
      [
        'Open the self-hosted workspace',
        'Explore a synthetic research task, inspect the selected source and reopen the saved report in your browser. The local workspace stores state in PostgreSQL.'
      ],
      [
        'Recompute a financial report',
        'Use the synthetic financial-report exercise to inspect the original PDF pages, trace calculation operands and verify the bundle offline.'
      ],
      [
        'Compare two ETF snapshots',
        'Run the published comparison example with prepared snapshots. Check overlapping holdings and distinguish unavailable data from zero. It is not a live market feed.'
      ],
      [
        'Try the terminal workflow',
        'Run a local document comparison and inspect the output, evidence manifest and run trace. The sample does not need a database or model key.'
      ]
    ],
    optionalTitle: 'Live research is a different setup',
    optional:
      'Use a separate local project, your own authorized provider and a deliberate budget. The offline trial does not access your broker, place trades, send mail or read someone else’s holdings. A GitHub release is not a hosted rollout.',
    evaluation: {
      demoTitle: 'Start with six cases, then try a ten-question batch',
      demoDetail:
        'Use an empty Node.js 22+ project. The standalone demo includes a pass, a failed criterion, a veto and three unscored cases. No Fundlix checkout or model key is needed.',
      batch: 'For the Fundlix integration, use a fresh output directory for ten synthetic CLI answers.',
      npm: 'View @fundlix/eval on npm',
      pilot: 'For a larger offline exercise, compare two candidate answers on 30 fictional finance tasks. The report prints as JSON.',
      sourceDemo: 'You can also run the same demo from source without installing dependencies.',
      results:
        'Open result.md for the criteria and verdicts, or result.json for machine-readable output, in the result directory printed by the command. These are synthetic answers. Even ten passes tell you nothing about whether an actual model ran or gave sound financial advice.',
      github: 'Open Fundlix Eval on GitHub',
      cases: 'Read the ten questions and rubrics',
      liveTitle: 'A real run is a different kind of evidence',
      steps: [
        'Before submitting, freeze the case, rubric version and exact question bytes. Run each case through your own authorized Fundlix CLI and keep the original run report private.',
        'Import the saved reports into Fundlix Eval. Missing, failed and pending answers stay unscored and remain in the denominator. Never infer model use or cost from the answer or score alone.',
        'Import external model judgments when rules alone are insufficient. Record human reviews separately and preserve disagreements alongside the original answer.'
      ],
      realGuide: 'See how to score saved CLI reports',
      unavailableTitle: 'Not offered on this site',
      unavailable:
        'This page does not run your model, accept uploads or present a live leaderboard. The released rule scorer does not call a model. The public source can import external judgments; the development branch also offers an optional semantic Judge workflow that requires existing host authorization and separate live qualification. This site does not host model judging or a human adjudication queue. The scoring rules check regressions, not investment suitability.',
      companionTitle: 'Build, run, and verify',
      companion:
        'Fundlix Data preserves sources. Fundlix turns research into reports, Eval checks saved answers, and Suite records how a change was verified.',
      product: 'Try Fundlix',
      suite: 'Explore Suite and its roadmap'
    },
    suite: {
      title: 'Fundlix Suite for developers',
      start: 'Try the local demo',
      scenarios: 'Four checks for a development team',
      demo: 'Check the evidence for one task',
      setup: 'From the repository root, run the commands below with Node.js 26.11.1–26.x. Each example reads local records. None connects to a server, deploys a build or retries a job.',
      snapshot: 'Sample release · fictional records',
      question: 'Did every service update?',
      states: ['Matches the build', 'Different revision', 'No receipt'],
      takeaway: 'Check the worker revision and ask for the scheduler receipt before confirming the rollout.',
      commands: [
        ['Who edits this file first?', 'Two writers both list src/store.mts. Agree who changes it first. The second writer can draft the export guide.', 'The sample calls the same comparison as the work command. Supply two declarations in a JSON array for your own check.'],
        ['Which build was deployed?', 'In the sample above, the web service matches the target, the worker runs a different revision and the scheduler has no receipt.', 'Look for match, different-revision and not-observed in the three service rows.'],
        ['Which jobs still need attention?', 'Three failed attempts belong to two production jobs. One passed a recheck. The other still needs a deployment.', 'Find report-42 under outstanding. Test jobs and unknown origins are counted separately.'],
        ['Is it safe to send the report again?', 'The saved report is readable, but delivery is uncertain. Check the outbox and the provider receipt before doing anything else.', 'The example returns retryAuthorized as false. It never sends the report.']
      ],
      inspect: 'Show command and expected result',
      input: 'View the example files',
      claims: 'Check contribution claims',
      wait: 'Measure review wait time',
      install: 'Install and initialize the pinned release',
      scores: 'Two Stage runs both scored 9/10. They used different commits. The release example separates them and shows where the artifact digest and production receipts are missing.',
      caseLink: 'Inspect both runs',
      detail:
        'Two agents edit the same file. A worker still runs an old build. A saved report has no delivery receipt. Suite helps you decide what to check next in each case.',
      requirements:
        'Run from the Suite source checkout with Node.js 26 (26.11.1 or newer). The example needs no keys or npm install. It checks evidence structure; it does not judge the quality of the change.',
      distribution:
        'Install the pinned CLI and choose the Skills your project needs. Review the plan before writing any files. No model key or Fundlix installation is needed. Building an offline source package is a separate, advanced path.',
      pass: 'An empty issues list means task 1.1 has a matching observation and local file. The flag structuralOnly is true. The content still needs a reviewer.',
      missing: 'What if the evidence disappears?',
      scratch: 'In a POSIX shell, copy only the change records into a fresh temporary directory. Leave check.txt in the original checkout.',
      failure: 'The expected exit code is 1. Look for task 1.1 in the diagnostic. The original files remain intact.',
      choose: 'Choose a module by question',
      groups: [
        ['What needs to change?', 'Clarify decisions, assign interface ownership and track the next step.', ['grilling', 'architecture', 'roadmap']],
        ['What supports the change?', 'Trace a task to its evidence, review the diff and record the decision.', ['spec-flow', 'code-review', 'history']],
        ['Who takes over?', 'Check the docs, assess remaining gaps and hand off the work.', ['docs-maintenance', 'maturity', 'workflow']]
      ],
      example: 'A real packaging failure',
      lesson: 'Fundlix had the Data Bridge in source, yet the Compose image omitted it. The fix checked the import inside the final image with the network disabled. This showed the package could load. A live provider and a production rollout each need separate evidence.',
      receipt: 'Read the Fundlix 1.4.4 release record',
      roadmap: 'Follow the Suite roadmap',
      next: 'The checkout includes the four commands above and nine independent modules. Two standalone examples cover contribution claims and time to first human review. Planned work includes comparing delays across releases and documenting use in two projects outside Fundlix.',
      board: 'View the roadmap and tasks',
      starter: 'Find a first issue',
      github: 'Open Fundlix Suite on GitHub',
      preview: 'Advanced: build an offline source package',
      explain: 'Read the engineering introduction',
      eval: 'Looking to score Agent answers? Go to Eval'
    },
    trialTitle: 'Choose a trial path',
    browser: [
      'Local workspace in a browser',
      'Use Docker Engine 28+ and Compose v2 with --wait support. This command builds locally from the source checkout and starts its own PostgreSQL; there is no hosted trial here.',
      'Only after the Docker command finishes successfully, paste the address below into a browser on the computer running Docker. It won’t open that workspace from your phone. Select a fee or tracking synthetic source, then ask a question. Use docker compose down to stop without deleting trial data.',
      'Full workspace setup'
    ],
    terminal: [
      'Compare two synthetic documents in your terminal',
      'Use npm with Node.js 24.24.0 or another supported version. Run the pinned package in an empty directory. The first install needs npm access; the demo itself needs no model key, database, or source build.',
      'Open the saved synthetic document-comparison report under runs/. Use the current CLI guide for other offline examples; this is not an answer to your own question.',
      'Historical npm installation evidence',
      'Have a trusted text-layer PDF? The separate local rehearsal checks the selected file and its manifest. It does not upload it, answer a question, or generate a report.',
      'Check one local PDF manifest',
      'For contributors: build and run from source',
      'Current Node.js and source requirements'
    ],
    verifyTitle: 'Verify a result',
    verify: [
      'In the workspace, open the source panel next to a cited result. On the CLI, find a supported conclusion in report.md.',
      'Inspect manifest.json and run.jsonl in the CLI output. For the financial-report exercise, open report.html and follow a citation to an original PDF page inside the bundle.',
      'Reopen the saved result rather than submitting the same research again.'
    ],
    bundle: 'Reproduce the financial-report exercise',
    recover: 'Verify a portable bundle',
    operateTitle: 'Deploy, upgrade or troubleshoot',
    operating: [
      'Already have PostgreSQL? Use an independent database and low-privilege login. Follow the local workspace guide; open the address printed by the process.',
      'For a real-model workspace, start with the dedicated live guide. Do not add --live to the synthetic command.',
      'If a step fails, report the version, command, and sanitized error. Do not include keys, account information, holdings or source files.'
    ],
    limitsTitle: 'What the trial does not do',
    limits:
      'The bundled example uses synthetic data. It does not place trades, access a hosted account or send mail. The result is for research and education, not investment advice.',
    roadmapTitle: 'What can I do, and what is still ahead?',
    roadmap: [
      [
        'Calculate with your own numbers',
        'Check how long your cash might last, compare fund examples and explore retirement scenarios in your browser. No account or model key; your calculator inputs are not uploaded.'
      ],
      [
        'Keep and revisit research reports',
        'Set up the wealth workspace on your own computer, select the original evidence and reopen the same saved report. Real research, reminders and mail require authorized data, model and service configuration.'
      ],
      [
        'Explore portable data and memory',
        'Fundlix Pass has a local synthetic-data preview of portable records and memories. An npm alpha preview is published; it is not a stable production vault or remote synchronization service. Do not use real personal data or credentials.'
      ],
      [
        'One long-term wealth and life plan',
        'Our direction is to connect household goals, retirement, savings and career choices, and carry reviewed preferences between assistants. This wider workflow is still planned; balances and transactions need their own evidence.'
      ]
    ],
    scenario: [
      'What if I pause saving for a year?',
      'Compare saving CNY 3,000 a month with pausing for the first year. Inspect the difference in the retirement shortfall month by month.'
    ],
    labLinks: ['Workspace roadmap', 'Wealth and life proposal', 'Memory import proposal'],
    readingTitle: 'Four chapters to start with',
    read: [
      [
        'From first question to reopening the report',
        'Follow a small research task from its input to the saved result. Start here if you want to know what you can open, cite and re-check.'
      ],
      [
        'How an Agent can evolve without moving everything at once',
        'See how the model, orchestration and tools stay replaceable. Includes the two-worker PostgreSQL handoff experiment with simulated sends.'
      ],
      [
        'When can two Agent runs be compared?',
        'Use comparable run pairs instead of treating an incomplete or differently configured run as a clean baseline.'
      ],
      [
        'The six-layer view: prompt to answer',
        'Map the system boundary from user intent and permissions to tools, publication and interface.'
      ]
    ],
    readingLink: 'Read chapter ↗'
  },
  zh: {
    language: 'zh-CN',
    labels: ['首页', 'Fundlix Agent', '立即体验', '路线图', '技术文章', 'Fundlix Eval', 'Fundlix Suite', 'Fundlix Data', '开发者文档'],
    skip: '跳到正文',
    nav: '产品导航',
    docs: 'Fundlix · 开源产品',
    switch: 'English',
    about: '开源财富管理工作台',
    github: 'GitHub',
    footer: '产品站 · 不提供投资建议',
    techSite: '技术文章站',
    cta: ['本机试用，不用密钥', '了解研究工作台'],
    stage: ['现在可用', '试点 / 可选配置', '规划中'],
    pageTitles: [
      '家庭财富规划与投资研究 | Fundlix',
      '可核对的财富研究工作台 | Fundlix Agent',
      '家庭备用金试算与基金核对示例 | Fundlix',
      '现在能做什么，哪些仍在试点？| Fundlix 路线图',
      '读工程文章，动手核对数据、评分和交付记录 | Fundlix',
      '同一批金融题，怎样比较 Agent 的回答？| Fundlix Eval',
      '用记录核对发版、交接和故障恢复 | Fundlix Suite',
      '查基金净值与参考汇率的日期、单位和出处 | Fundlix Data'
    ],
    headings: [
      [
        '家里的钱，能撑多久？',
        '填上手头的现金和每月收支，算算备用金够用几个月。还可以比较两只收益相同的基金，看看哪只跌得更深，或算算晚两年退休会差多少钱。',
        '投资研究工作台'
      ],
      [
        '基金管理费只有 0.15%，还要付什么钱？',
        '打开基金披露原文，看看管理费和托管费分别怎么算。也可以用虚构的财报练习看数字，或试算备用金和退休开支。看示例无需登录或配置密钥。',
        'Fundlix Agent · 财富与人生'
      ],
      [
        '选一个问题，看看怎么算。',
        '手边有每月收支，就能在浏览器里算算备用金。不想填数字？直接看基金和退休示例。无需安装、登录或配置模型密钥。',
        'Fundlix 立即体验'
      ],
      [
        '过一年，还能看懂当初的决定吗？',
        '当初为什么想晚两年退休？哪些数字变了，值得重新算一遍？这里列出了现在能用的功能、正在试用的功能和接下来的计划。',
        'Fundlix 愿景与路线'
      ],
      [
        '想知道底层怎么做？从这四篇开始。',
        '精选与产品最相关的工程文章，解释报告背后的实现。完整教程仍放在独立技术站。',
        'Fundlix 精选阅读'
      ],
      [
        '升级后，回答更好了吗？',
        '让不同的 Agent 和模型做同一套金融题，逐题看哪里答对、哪里出错。保留原始回答和评分依据，换了规则也能重新打分。',
        'Fundlix Eval：离线试跑与真实评测'
      ],
      [
        '两个人在改同一个文件，怎么办？',
        '用 Fundlix Suite 查谁正在改这个文件、交接时还缺什么。发版后能核对实际运行的版本，遇到故障也能查上次做到哪一步。无需安装 Fundlix。',
        'Fundlix Suite'
      ],
      [
        '这条净值，当天就能查到吗？',
        '净值日期和披露日期可能相差一天。用 Fundlix Data 对照两个来源，核对日期和单位。复盘时，只看当时已经披露的数据。',
        'Fundlix Data · @fundlix/data'
      ]
    ],
    mascot: 'Fundlix 吉祥物小翎',
    demoLine: '投资、退休和家庭保障，在浏览器里直接试。不用密钥、登录或上传个人资料。',
    proofTitle: '拿到报告，至少能做这三件事',
    proof: [
      '打开一次已完成的研究报告。',
      '沿一条引用点回支持这句结论的原文。',
      '再打开同一份报告，不发起第二次请求。'
    ],
    proofHint: '一次运行完成、证据完整、投资结论正确，需要分别核对。',
    currentTitle: '现在可以做什么',
    features: [
      [
        '打开自托管投研工作台',
        '用一份合成资料完成试用，在浏览器核对所选原文，重新打开原报告。本地工作台用 PostgreSQL 保存状态。'
      ],
      ['复算一份财报报告', '用合成财报样例核对 PDF 原页、计算操作数和可离线校验的报告包。'],
      [
        '比较两份 ETF 快照',
        '用准备好的固定快照尝试对比，核对持仓重叠，区分没有数据与数值为零。不是实时行情。'
      ],
      [
        '试试命令行工作流',
        '在本机对比两份文档，再看报告、证据清单和执行记录。合成示例不需要数据库和模型密钥。'
      ]
    ],
    optionalTitle: '接入真实模型，需要单独配置',
    optional:
      '用一个独立的本地项目、你有权使用的服务商和明确预算。离线试用不会连接券商、替你下单、发送邮件或读取别人的持仓。GitHub 发版与线上部署是两回事。',
    evaluation: {
      demoTitle: '先看六种结果，再试十题批次',
      demoDetail:
        '在空的 Node.js 22+ 项目中运行独立示例。六道合成题里，一题通过、一题未达标、一题触发否决，另外三题因执行失败、等待中或缺少答复而未评分。无需安装 Fundlix，也不用模型密钥。',
      batch: '再用十份合成的 CLI 答复体验 Fundlix 批次评测。每次运行都要换一个新的输出目录。',
      npm: '在 npm 查看 @fundlix/eval',
      pilot: '想看两组答复的差异，可以运行 30 道虚构金融任务的离线对照。命令会输出 JSON 报告。',
      sourceDemo: '也可以直接下载源码，免装依赖跑同一组样题。',
      results:
        '命令会打印结果目录。打开 result.md 看每题按什么规则得分，也可读 result.json 做对比。就算十题全过，也只说明这份合成样例过了规则，不能证明真实模型跑过或给出了可靠的理财判断。',
      github: '在 GitHub 查看 Fundlix Eval',
      cases: '查看十道样题与评分规则',
      liveTitle: '真测从保留原答开始',
      steps: [
        '发题前，先固定题目、评分规则版本和问题原文。经自己授权的 Fundlix CLI 逐题真跑，原始报告留在本机。',
        '把保存的报告交给 Fundlix Eval。缺失、失败、等待中的题仍留在总数里，标为未评分，不记 0 分。有没有实际调用、用了多少，都不能从答复或分数推算。',
        '规则无法判断的推理，可导入外部模型的评判。人工复核时独立记录理由，保留分歧和原答。'
      ],
      realGuide: '查看如何给已有 CLI 报告评分',
      unavailableTitle: '目前没有上线什么？',
      unavailable:
        '本站不代跑模型，不收报告上传，也没有实时排行榜。正式发行的规则评分器不调用模型。公开源码可独立导入外部评判；开发分支另有可选的语义评审流程（Judge），实际调用需要既有宿主授权，真实运行资格须独立验收。本站不提供托管模型判分或在线人工复核队列。规则用于发现回归，不判断投资建议是否适合某个人。',
      companionTitle: '从数据出处到工程验收',
      companion:
        'Fundlix Data 保留数据出处，Fundlix 生成研究报告，Eval 核对保存的回答，Suite 记录工程改动的规格和验证过程。',
      product: '去试用 Fundlix',
      suite: '了解研发套件'
    },
    suite: {
      title: '给开发者的 Fundlix Suite 研发套件',
      start: '本地试用',
      scenarios: '研发中常遇到的四个问题',
      demo: '先查一条已完成任务的证据',
      setup: '在 Suite 仓库根目录，用 Node.js 26.11.1–26.x 运行下列示例。命令只读本地记录，不会连接服务器、部署版本或重试任务。',
      snapshot: '发布核对 · 虚构样例',
      question: '发版后，三个服务都更新了吗？',
      states: ['与目标版本一致', '与目标版本不同', '缺少运行记录'],
      takeaway: '先核对 Worker 的版本，再补查定时服务的运行记录，才能判断这次发布是否完成。',
      commands: [
        ['谁先改这份代码？', '两个 Agent 都要改 src/store.mts。先约定由谁改共享文件，另一方可以先写导出文档。', '样例调用与 work 命令相同的比较逻辑。核对自己的任务时，把两份文件清单和负责人等信息放在同一个 JSON 数组里。'],
        ['实际运行的是哪一版？', '在页首样例里，网页服务已更新，后台进程还在用另一版，定时服务缺少记录。', '逐项查看 match、different-revision 和 not-observed，分别代表匹配、版本不同和未观察到。'],
        ['哪些工单还没解决？', '三次失败来自两张生产工单。一张已复核通过，另一张有了修复，仍在等部署。', '在 outstanding 里找到 report-42。测试工单和来源不明的记录分开统计。'],
        ['报告能再发一次吗？', '旧报告可以读回，但还不知道上次有没有发出去。先核对发件记录和服务商回执，避免重复投递。', '结果中的 retryAuthorized 为 false。示例不会发送报告。']
      ],
      inspect: '展开命令与预期结果',
      input: '查看样例文件',
      claims: '核对开源任务认领',
      wait: '计算首次人工评审等待时间',
      install: '按固定发行版本安装与初始化',
      scores: '这个版本的两次预发评测都是 9/10，对应的却是两次不同的提交。Suite 能区分两份记录，并指出公开材料中缺少的制品摘要和生产运行记录。',
      caseLink: '对照两次预发记录',
      detail:
        '两个 Agent 同时改一份代码，发版后有服务还在跑旧版本，报告已生成却查不到投递结果。遇到这些情况，可以用 Suite 核对已有记录，决定下一步该查什么。',
      requirements:
        '在 Suite 源码目录用 Node.js 26（至少 26.11.1）直接跑。不用密钥，不用 npm install。它检查证据结构是否齐全，不替评审人判断改动质量。',
      distribution:
        '安装固定版本的 CLI，选择项目需要的 Skill，确认方案后再写入文件。无需模型 Key 或安装 Fundlix。离线源码包另有进阶说明。',
      pass: 'issues 为空，说明任务 1.1 能对应到观察记录和本地文件。structuralOnly 为 true，证据的内容仍需人来判断。',
      missing: '如果证据文件缺失，会发生什么？',
      scratch: '在 POSIX 终端中，只复制变更记录到新的临时目录。原仓库里的 check.txt 保持原样。',
      failure: '预期退出码为 1。诊断会指出任务 1.1 缺少本地证据。原仓库不受影响。',
      choose: '从手上的问题选模块',
      groups: [
        ['这次改什么？', '把方案问清楚，确认接口归属，排出下一步。', ['grilling', 'architecture', 'roadmap']],
        ['凭什么说改好了？', '从任务找到证据，审查代码，留下决策理由。', ['spec-flow', 'code-review', 'history']],
        ['换人后怎么继续？', '核对文档、找出仍需补证的能力、交接未完成的工作。', ['docs-maintenance', 'maturity', 'workflow']]
      ],
      example: '一次真实的漏打包',
      lesson: 'Fundlix 源码里已有 Data Bridge，Compose 镜像却漏装了它。修复时，开发者在断网的成品容器里直接导入模块，确认它能加载。要证明数据源可用、生产环境已切换，还得分别取证。',
      receipt: '查看 Fundlix 1.4.4 发版记录',
      roadmap: 'Suite 接下来做什么？',
      next: '源码已包含四个检查命令、九个独立模块，还有认领核对和首次人工评审等待时间两个社区示例。接下来计划比较不同版本的等待和返工时间，并在 Fundlix 以外的两个项目中验证可复用性。',
      board: '查看路线图与任务',
      starter: '找一项新人任务',
      github: '在 GitHub 查看 Fundlix Suite',
      preview: '进阶：打包离线源码包',
      explain: '去技术站看完整介绍',
      eval: '想给 Agent 答案评分？去评测页'
    },
    trialTitle: '选一种试用方式',
    browser: [
      '在浏览器里打开工作台',
      '使用 Docker Engine 28 以上和支持 --wait 的 Compose v2。命令在源码目录本机构建、启动独立 PostgreSQL；这里并没有提供托管试用。',
      '等 Docker 命令成功结束，再把下面的地址粘贴到运行 Docker 的那台电脑的浏览器。手机打不开另一台电脑上的工作台。选择费用或跟踪表现的合成资料提问。用 docker compose down 停止试用并保留数据。',
      '工作台完整步骤'
    ],
    terminal: [
      '在终端比较两份合成文档',
      '准备 npm 和 Node.js 24.24.0（或其他受支持版本），在空目录运行固定版本。首次安装要访问 npm；演示无需模型密钥、数据库或源码构建。',
      '在 runs/ 下打开这份合成文档比较报告。更多离线示例见当前 CLI 指南；这不是对你自己的问题作答。',
      '历史 npm 安装验证',
      '有可信且带文字层的 PDF？单独做本地演练，只核对选中的文件和清单，不上传、不回答问题，也不生成报告。',
      '核对一份本地 PDF 的清单',
      '贡献者：从源码构建和运行',
      '当前 Node.js 和源码依赖要求'
    ],
    verifyTitle: '核对这次结果',
    verify: [
      '在工作台打开引用旁的来源面板；命令行则从运行目录打开 report.md，挑一句有引用的结论。',
      '用 manifest.json 和 run.jsonl 看证据和执行过程。财报样例可从 report.html 的引用打开随包 PDF 的原始页。',
      '再打开同一份已保存报告。只想重新阅读时，不必重新运行。'
    ],
    bundle: '复现财报样例',
    recover: '验证可携带的报告包',
    operateTitle: '部署、升级和排查',
    operating: [
      '机器上已有 PostgreSQL 时，用独立数据库与低权限账号。按本机工作台指南启动，在终端输出的地址打开。',
      '要接真实模型，请按专门的配置指南走；不要给合成演示命令直接加 --live。',
      '失败后可附版本、命令和脱敏错误报告问题，不要粘贴密钥、账户资料、实际持仓或原始材料。'
    ],
    limitsTitle: '试用不包括什么',
    limits:
      '自带例子用合成数据，不下单、不读线上账户、不发邮件。结果用于研究和学习，不是投资建议。',
    roadmapTitle: '现在能做什么？下一步做什么？',
    roadmap: [
      [
        '用自己的数字试算',
        '在浏览器试算现金能撑多久，看看基金对比和退休方案的示例。无需登录或模型密钥；计算器中的数字不会上传。'
      ],
      [
        '保存并回看研究报告',
        '在自己的电脑上运行财富工作台，选定原始资料，再回看同一份报告。真实研究、提醒和邮件需要配置有权使用的数据、模型和服务。'
      ],
      [
        '换个助手，带上自己的偏好',
        '你可以把“旅行时每天只安排两个地方”存进 Fundlix Pass。换到 DSH、Codex 或 OpenCode 后，在终端确认，再把这一条交给当前会话。Pass 不会远程同步聊天记录。独立 SDK 的 npm alpha 实验版仅限合成数据，请勿输入真实个人资料或凭据。'
      ],
      [
        '把长期财富规划和人生选择连起来',
        '愿景是联动家庭目标、退休、储蓄和职业选择，并让经过确认的偏好跟着你。完整流程仍在规划中；余额、交易和持仓需要独立核对。'
      ]
    ],
    scenario: [
      '如果我有一年不存钱呢？',
      '对比每月存入 3,000 元和首年暂停储蓄的两条路径，逐月核对退休缺口的差额。'
    ],
    labLinks: ['工作台路线', '财富与人生提案', '记忆迁移提案'],
    readingTitle: '先读四篇',
    read: [
      [
        '从第一次提问到重新打开',
        '沿一次小研究找到原答、证据和可回读结果。想知道产品所谓的“可核对”具体是什么，先看这篇。'
      ],
      [
        '让模型、Agent 和服务各自升级',
        '看模型、执行编排和工具为何可以分别替换，及如何用两个 Worker 与真实 PostgreSQL 验证交接。发送服务是模拟的。'
      ],
      [
        '什么样的两次 Agent 运行，可以放在一起比较？',
        '区分同条件对照和有缺失的运行，别把没跑完整的结果当成基线。'
      ],
      [
        '从提示词到答案：六层能力全景',
        '从意图、权限和运行时一直画到工具、发布与界面。适合想读实现的人，不是试用的前置课程。'
      ]
    ],
    readingLink: '去技术站读原文 ↗'
  }
};
copy.en.pageTitles.push('Versioned API and architecture documentation | Fundlix');
copy.zh.pageTitles.push('版本化 API 与架构文档 | Fundlix');
copy.en.headings.push(['Developer documentation', 'Find the published package APIs, exact architecture references and clearly labeled source previews for every Fundlix project.', 'Versioned developer reference']);
copy.zh.headings.push(['开发者文档', '查阅各 Fundlix 项目的已发行 API、确切架构文档与明确标识的源码预览。', '版本化开发者参考']);
copy.en.labels.push('Engineering center');copy.zh.labels.push('研发中心');
copy.en.pageTitles.push('Technology products | Fundlix');copy.zh.pageTitles.push('技术产品 | Fundlix');
copy.en.headings.push(['Technology products','Independent data, evaluation, engineering workflow, and deployment products for trustworthy agent engineering.','Engineering ecosystem']);
copy.zh.headings.push(['技术产品','为可信 Agent 工程提供独立的数据、评测、研发工作流与部署能力。','研发体系']);
export const slugs = ['', 'product/', 'try/', 'roadmap/', 'reading/', 'eval/', 'suite/', 'data/', 'developers/', 'engineering/'];
export const learnIndex = slugs.length;
slugs.push('learn/', ...articles.map(a => 'learn/' + a.slug + '/'));
export const toolIndex = slugs.length;
slugs.push('calculators/');
export const toolStart = slugs.length;
slugs.push(...tools.map(t => 'calculators/' + t.slug + '/'));
for (const [lang, c] of Object.entries(copy)) {
  const zh = lang === 'zh';
  const heading = zh
    ? ['产品文章', '从一笔投资、一段职业空档和一份账单出发，读懂 Fundlix 与 Pass 背后的知识。', 'Fundlix × Pass']
    : ['Product articles', 'Explore the ideas behind Fundlix and Pass through an investment, a career break and a statement.', 'Fundlix × Pass'];
  const entries = articles.map(a => {
    const [topic, title, description] = a[lang][0];
    return [title, description, topic];
  });
  const hub = zh
    ? ['在线理财计算器', '计算定投、复利、XIRR、亏损回本、基金费用与持仓重合度，估算备用金、退休缺口和财务自由目标。每个工具都有算例和使用指南。无需登录，输入只在浏览器中处理。', '家庭财务与基金']
    : ['Free financial calculators', 'Calculate XIRR, compound returns, monthly investments, recovery, fund costs and overlap, emergency savings, retirement needs and financial independence. No sign-in needed. Your inputs stay in your browser.', 'Household finances and funds'];
  const calculators = tools.map(t => [t[lang].title, t[lang].description, zh ? '在线试算' : 'Free calculator']);
  for (const row of [heading, ...entries, hub, ...calculators]) {
    c.labels.push(row[0]);
    c.pageTitles.push(row[0] + ' | Fundlix');
    c.headings.push(row);
  }
}
export const navOrder = [0, 1, learnIndex, toolIndex, ...tools.map((_, n) => toolStart + n), ...articles.map((_, n) => learnIndex + n + 1), 9, 8, 7, 5, 6, 2, 4, 3];
export const chapters = [
  'open-etf-agent-verify-and-reopen-research',
  'agent-independent-evolution-panorama',
  'agent-comparison-eligible-pairs',
  '017-prompt-to-answer-six-layer-panorama-v3'
];


export const matrix = {
  en: {
    title: 'The Fundlix ecosystem',
    relation: 'Fundlix includes Data by default. Data, Eval and Suite can each be used independently.',
    roles: [
      ['Look up a number', '@fundlix/data returns the date, unit and source. Try its offline ETF example: the unit NAV and closing price are different fields.', 'Try the Data example'],
      ['Research a question', 'Use the workspace to follow a citation, or try @fundlix/cli in a terminal. The CLI demo needs no key; live model research uses your own credentials.', 'Explore the research tools'],
      ['Check an answer', 'Give @fundlix/eval a saved answer and a rubric. Its sample shows which checks passed, failed or were not scored; it does not call a model.', 'Read an example score'],
      ['Review a software change', '@fundlix/suite checks development evidence: for example, did the worker and the web app both update? It does not grade investment research.', 'Try the Suite checks']
    ],
    package: packages.data + ' on npm',
    github: 'View the source',
    npm: 'View @fundlix/data on npm',
    custom: 'Use your own data',
    customHint: 'Export a sample, then replace the observations with a local JSON array. Each row keeps its own source. Omit --source to use the original sample again.',
    install: 'Install Fundlix Data from npm',
    installHint: 'Use Node.js 24.24.0 and npm in an empty project. The package has no runtime dependencies. Once installed, the ETF example runs offline.',
    offline: 'The example reports a unit NAV of 1.2345 and a separate closing price of 1.3200 for the same ETF and day. The default query selects NAV. Neither number is a live quote.',
    live: 'Check a real observation without a key',
    liveHint: 'From the consumer directory, ask the Bank of Canada for CAD per US dollar. Then compare USD per euro through two channels that publish the same ECB reference rate.',
    example: 'Reference observations · 16 Dec 2026',
    note: 'These dated observations were checked on 19 Dec 2026. The two European channels share one fixing. Missing dates stay missing.',
    funds: 'Which fund number do you need?',
    types: [
      ['Unit NAV', 'Match the fund, share class, currency and valuation day. With personal HiThink access you can query a month of values. An undated snapshot cannot establish a valuation date.'],
      ['Exchange close', 'The existing Fundlix Wind tool reads unadjusted closes for listed funds. It requires your own entitlement. A close cannot fill a gap in NAV.'],
      ['Disclosed holdings', 'Check the reporting period and publication date. A top holdings list is partial. A historical view excludes disclosures that were late or could not be dated.']
    ],
    guide: 'Provider setup and usage',
    status: 'How was the NAV checked?',
    progress: 'Fundlix installs Data by default as an optional dependency. Check the host lockfile for its version. In the Fundlix checkout, run npm run data for the offline example. In one authorized comparison, the HiThink unit NAV for share class 110020 A on 18 Dec 2026 matched the manager’s disclosure to four decimals. This check covered one date and no model answer.',
    comparison: 'See the dated comparison',
    roadmap: 'Track the data roadmap',
    receipt: 'Read the historical v1.3.0 installation checks'
  },
  zh: {
    title: 'Fundlix 产品矩阵',
    relation: 'Fundlix 默认集成 Data。数据、评测和研发工具都可以独立使用。',
    roles: [
      ['我想查一个数', '用 @fundlix/data 查数值、日期、单位和出处。离线 ETF 样例会把单位净值与场内收盘价分开列。', '试数据样例'],
      ['我想研究一个问题', '在工作台沿报告引用核对原文，也可在终端使用 @fundlix/cli。CLI 演示不用 Key，真实模型研究用自己的凭据。', '看研究入口'],
      ['我想核对回答', '把保存的回答和评分规则交给 @fundlix/eval。样例会区分通过、失败和未评分，不会重新调用模型。', '看一份评分结果'],
      ['我想检查工程改动', '用 @fundlix/suite 核对开发记录，例如网页和后台任务是否都已升级。它不负责给投研回答打分。', '试研发检查']
    ],
    package: packages.data + ' 已在 npm 发布',
    github: '查看独立仓库',
    npm: '在 npm 查看 @fundlix/data',
    custom: '换成自己的数据',
    customHint: '先导出样例。将自己的记录按 observations 的格式保存为本地 JSON 数组，每条保留出处。去掉 --source 即可恢复样例。',
    install: '从 npm 安装 Fundlix Data',
    installHint: '在空目录中使用 Node.js 24.24.0 和 npm。数据包没有运行时依赖。安装后，无需联网或密钥就能运行 ETF 样例。',
    offline: '同一只 ETF、同一天，样例里的单位净值是 1.2345，场内收盘价是 1.3200。默认查询返回单位净值。两个数都来自合成样例。',
    live: '免 Key 核对一条真实数据',
    liveHint: '在刚建好的目录里，先查加拿大央行公布的美元兑加元参考汇率。第二条命令会从欧洲央行和德国联邦银行分别查询同一笔欧元参考汇率。',
    example: '历史参考汇率 · 2026 年 12 月 16 日',
    note: '这些数值核对于 2026 年 12 月 19 日。两个欧洲渠道采用同一份欧洲央行定盘数据。遇到缺失日期，程序会保留缺值。',
    funds: '查基金时，该用哪个数字？',
    types: [
      ['场外单位净值', '先对齐基金代码、份额、币种和净值日。持有同花顺授权可查近一个月的记录。没有日期的快照只能提示更新。'],
      ['场内收盘价', 'Fundlix 现有的 Wind 工具可按本人授权读取场内基金未复权收盘价。遇到净值缺失，保留缺值。'],
      ['披露持仓', '先看报告期，再看披露日。重仓名单只覆盖部分持仓。历史复盘会排除当时尚未披露或披露日期不明的记录。']
    ],
    guide: '查看数据源配置与用法',
    status: '基金净值怎样核对？',
    progress: 'Fundlix 默认安装 Data 这个可选依赖，随应用安装的版本以锁文件为准。在 Fundlix 源码目录运行 npm run data 可试用离线样例。一次获授权的核对显示，110020 A 类在 2026 年 12 月 18 日的单位净值，同花顺与基金管理人披露值保留四位小数后一致。此次仅核对一个份额、一个日期，未评测模型回答。',
    comparison: '查看这次净值核对记录',
    roadmap: '跟踪数据层路线图',
    receipt: '查看 v1.3.0 历史安装验证步骤'
  }
};
