import { headerUtilities } from './header-utilities.mjs';
import { renderDeveloperCenter, validateContracts, developerProducts, developerRoutes, developerPath } from './developer-center.mjs';
import {renderEngineeringCenter} from './engineering-center.mjs';
import { updateNote } from './product-updates.mjs';
import { shareMetadata } from './share-metadata.mjs';
import { householdRoute, householdTrial } from './household-trial.mjs';
import { readingPilot } from './reading-pilot.mjs';
import { reportReceipt } from './report-example.mjs';
import { proof } from './proof.mjs';
import { titleBreak, welcome, scenarios, directory, experiment, casebook } from './showcase.mjs';
import assert from 'node:assert/strict';
import { retirementExample } from './retirement.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { articles } from './product-articles.mjs';
import { walkthroughs } from './calculator-lessons.mjs';
import { tools, calculatorMarkup } from './calculator-pages.mjs';
import { toolIndex, toolStart, learnIndex, chapters, copy, matrix, navOrder, packages, slugs } from './content.mjs';
import { checkedIvvDisclosure, feePercentage, ivvEvidenceId, ivvRoute } from './ivv-disclosure.mjs';
import { cases, csi300Fees, examples, feeRoute, indexSources, samplePathMetrics, trialRoute } from './trial-cases.mjs';

const root = fileURLToPath(new URL('public/', import.meta.url));
const canonical = 'https://hpoenixf.com/fundlix/';
const repository = 'https://github.com/hpoenixf/fundlix';
const evalRepository = 'https://github.com/hpoenixf/fundlix-eval';
const devopsRepository = 'https://github.com/hpoenixf/fundlix-devops';
const suiteRepository = 'https://github.com/hpoenixf/fundlix-suite';
const blob = repository + '/blob/main/';
const articleSite = 'https://hpoenixf.com/fundlix-article/';
const check = process.argv[2] === '--check';
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[c]
  );
const text = esc;
const link = (href, label, cls = '') =>
  '<a href="' +
  esc(href) +
  '"' +
  (cls ? ' class="' + esc(cls) + '"' : '') +
  '>' +
  text(label) +
  '</a>';
const para = (s) => '<p>' + text(s) + '</p>';
const cols = (cards, three = false) =>
  '<div class="cards' + (three ? ' three' : '') + '">' + cards.join('') + '</div>';
const heading = (s) => '<h2>' + text(s) + '</h2>';
const section = (s, body, id = '') =>
  '<section class="section"' +
  (id ? ' id="' + esc(id) + '"' : '') +
  '>' +
  heading(s) +
  body +
  '</section>';
const tag = (s, type = '') =>
  '<span class="tag' + (type ? ' ' + esc(type) : '') + '">' + text(s) + '</span>';
const card = (title, detail, tail = '', badge = '') =>
  '<article class="card">' +
  badge +
  '<h3>' +
  text(title) +
  '</h3>' +
  para(detail) +
  tail +
  '</article>';
const list = (items, cls = '') =>
  '<ol' +
  (cls ? ' class="' + cls + '"' : '') +
  '>' +
  items.map((v) => '<li><span>' + text(v) + '</span></li>').join('') +
  '</ol>';
const code = (s) => '<pre><code>' + text(s) + '</code></pre>';
const highlighted = (label, title, detail) =>
  '<aside class="highlight"><div class="eyebrow">' +
  text(label) +
  '</div>' +
  (title ? '<h3>' + text(title) + '</h3>' : '') +
  para(detail) +
  '</aside>';
const path = (lang, i) => (lang === 'zh' ? 'zh-CN/' : '') + slugs[i];
const url = (lang, i) => canonical + path(lang, i);
const parentPrefix = (lang, i) => '../'.repeat(Number(lang === 'zh') + slugs[i].split('/').length - 1);
const local = (lang, i, destLang, dest) => parentPrefix(lang, i) + path(destLang, dest) || './';
const guide = (filename) => blob + filename;
const tech = (lang, slug) =>
  articleSite + (lang === 'en' ? 'en/' : '') + (slug ? 'articles/' + slug : 'fundlix');
const localeCode = (lang) => copy[lang].language;
const overviewName = 'overview.txt';
const passRepository = 'https://github.com/hpoenixf/fundlix-pass';
const passUrl = lang => 'https://fundlix.net/pass/' + (lang === 'zh' ? '' : 'en/');
const passAlpha = validateContracts().products.pass.previewPackage.version;
const passSummary = lang => lang === 'zh'
  ? '喜欢简短的回答？把“先给结论，再解释原因”存在本机。用 DSH、Codex 或 OpenCode 插件时，你可以在终端确认，只把这一条分享给选中的会话。通用资料工具的 npm 实验预览已发布（'+passAlpha+'），仅限合成数据，支持手工选取记忆并导出简报；非稳定生产版。'
  : 'Share one local memory with a DSH, Codex or OpenCode session you choose. Public npm alpha preview '+passAlpha+' is synthetic-only, with manually selected memory briefings; not a stable production release.';
const passCard = lang => section('Fundlix Pass',
  para(passSummary(lang)) + '<p class="actions">' + link(passUrl(lang), lang === 'zh' ? '查看 Pass 官网 →' : 'Explore the Pass website →', 'button') + '</p>', 'product-pass');
const indexName = 'llms.txt';
const overviewLabel = (lang) => (lang === 'zh' ? '阅读纯文本产品说明' : 'Read the plain-text product overview');

function overview(lang) {
  const c = copy[lang];
  return [
    'Fundlix · ' + c.headings[0][0],
    '',
    c.headings[0][1],
    '',
    c.proofTitle,
    ...c.proof.map((step) => '- ' + step),
    '',
    c.demoLine,
    c.limits,
    (lang === 'zh' ? '家庭现金试算 · 输入不上传' : 'Household cash calculator · inputs stay in the browser') + ' ' + url(lang, 2) + '#' + householdRoute,
    c.scenario[0] + ' ' + url(lang, 2) + '#retirement',
    ...cases[lang].map(([id, title]) => title + ' ' + url(lang, 2) + '#' + id),
    '',
    matrix[lang].title,
    matrix[lang].relation,
    'Fundlix Pass · ' + passSummary(lang) + ' ' + passUrl(lang),
    (lang==='zh'?'技术产品':'Technology products') + ': ' + url(lang,9),
    (lang==='zh'?'开发者文档':'Developer docs') + ': ' + url(lang,8),    '',
    ...navOrder.map((i) => c.labels[i] + ': ' + url(lang, i)),
    c.github + ': ' + repository,
    ''
  ].join('\n');
}

function trialTable(caption, headers, rows) {
  return '<table class="filing-table"><caption>' + text(caption) + '</caption><thead><tr>' +
    headers.map((v) => '<th scope="col">' + text(v) + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.map(([label, ...cells]) => '<tr><th scope="row">' + text(label) + '</th>' +
      cells.map((v) => '<td>' + text(v) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table>';
}

function browserTrials(lang) {
  const isZh = lang === 'zh';
  const questions = cases[lang];
  const bounds = examples.dates.join(' → ');
  const fee = csi300Fees;
  const metric = (key) => examples.paths.map((path) => Math.round(samplePathMetrics(path)[key] * 100) + '%');
  const pathRows = examples.paths[0].map((_, i) => [
    isZh ? (i === 0 ? '起点' : '第 ' + i + ' 年末') : (i === 0 ? 'Start' : 'Year ' + i + ' end'),
    ...examples.paths.map((path) => path[i])
  ]);
  const render = [
    para(isZh
      ? '合成样例：同一段时间、人民币、都算上分红再投资。模拟基金涨了 3%，模拟基准涨了 8%，基金落后 5 个百分点：3% − 8% = −5 个百分点。'
      : 'Synthetic example: same dates, in CNY, with dividends reinvested in both figures. The mock fund gained 3%, the mock benchmark gained 8%, and the fund lagged by 5 percentage points: 3% − 8% = −5 pp.') +
    trialTable(
      (isZh ? '两条合成总收益序列 · ' : 'Two synthetic total-return series · ') + bounds,
      isZh ? ['样例角色', '起点', '终点'] : ['Role in exercise', 'Start', 'End'],
      [[isZh ? '模拟基金（Beta）' : 'Mock fund (Beta)', 200, 206], [isZh ? '模拟基准（Alpha）' : 'Mock benchmark (Alpha)', 100, 108]]
    ) +
    para(isZh
      ? '第一步看日期、币种、是否计入分红，以及指数是不是合同约定的基准。如果对不上，先别做减法。口径相同仍有差距，再检查费用、持仓偏离、现金和调仓。这个样例只有期初期末数，不能断定是哪一项造成的。'
      : 'Check dates, currency, dividend treatment and whether the index is the fund’s stated benchmark. If those differ, don’t subtract the returns yet. Once aligned, review fees, holdings, cash and rebalancing. Endpoints alone do not establish the cause.') +
    '<p>' + link(guide('docs/etf-snapshot-comparison.md'), isZh ? '看原始样例文件和复算步骤 →' : 'See the fixture and reproduce the calculation →') + '</p>',

    para(isZh
      ? '比较沪深300（000300）和科创50（000688），先按同一日期区间、频率和分红口径取序列，再统一从 100 开始。下面两条曲线只用来演示算法，是合成数据，不是两个指数的历史走势。'
      : 'For a fair comparison of CSI 300 (000300) and STAR 50 (000688), align dates, frequency and dividend treatment, then rebase both to 100. The paths below are invented to explain the calculation, not historical levels of either index.') +
    trialTable(
      isZh ? '三年合成路径 · 年末检查点' : 'Synthetic three-year paths · year-end checkpoints',
      isZh ? ['时间', '情景 A', '情景 B'] : ['Time', 'Path A', 'Path B'],
      [...pathRows,
        [isZh ? '累计收益' : 'Total return', ...metric('total')],
        [isZh ? '样本内最大回撤' : 'Max drawdown in sample', ...metric('drawdown')]]
    ) +
    para(isZh
      ? '两条路径最后都涨 20%，A 从 110 跌到 99、回撤 10%，B 从 125 跌到 100、回撤 20%。四个检查点会漏掉年内峰谷，不能当成日频回测，也不能用于预测。'
      : 'Both end 20% higher. A falls 10% from 110 to 99; B falls 20% from 125 to 100. Four checkpoints can miss intra-year peaks and troughs, so this is neither a daily backtest nor a forecast.') +
    '<p>' + link(indexSources.csi, isZh ? '中证指数：沪深300编制方案' : 'CSI: CSI 300 methodology') + ' · ' +
      link(indexSources.star, isZh ? '上交所：科创50指数资料' : 'SSE: STAR 50 index profile') + '</p>',

    para(isZh
      ? '把虚构的 Alpha 当成纳指100基金、Beta 当成全球股票基金来练习。Alpha 持有 A 60%、B 40%，Beta 持有 A 40%、B 60%。相同持仓取两边较小的权重：40% + 40% = 80%。A、B 不是纳指100或任何真实基金的成分。'
      : 'Imagine that fictional Alpha is a Nasdaq-100 fund and Beta is a global equity fund. Alpha owns 60% A and 40% B; Beta owns 40% A and 60% B. Take the smaller weight in each: 40% + 40% = 80%. A and B are not actual Nasdaq-100 constituents or fund holdings.') +
    para(isZh
      ? '重合度不是集中度。如果按同币种市值各配一半，整个组合是 A 50%、B 50%。真实基金先对披露日期和证券代码；算组合权重时先统一人民币与美元等币种的市值口径。只有前十大就不把未知部分当零，也不报整只基金的重合度。'
      : 'Overlap is not concentration. Investing half of the portfolio in each, by market value in one currency, gives 50% A and 50% B. For real funds, align disclosure dates and security identifiers, and convert USD and CNY market values to one currency before weighting the portfolio. The top ten alone do not justify a whole-fund overlap figure.') +
    '<p>' + link(guide('docs/etf-snapshot-comparison.md'), isZh ? '查看合成输入并复算' : 'Reproduce with the synthetic inputs') +
      ' · ' + link(indexSources.nasdaq, isZh ? 'Nasdaq：纳指100官方编制说明' : 'Nasdaq: official Nasdaq-100 methodology') + '</p>',

    para(isZh
      ? '假设现在 50 岁，养老本金 18 万元，每月存 3,000 元。停工后每月支出 8,000 元，65 岁起每月领 3,000 元。两种方案都只算到 70 岁前，不计投资回报和通胀，也不改变养老金的领取年龄和金额。'
      : 'Assume age 50, CNY 180,000 set aside for retirement and CNY 3,000 saved monthly while working. Spending after work ends is CNY 8,000 per month; a CNY 3,000 monthly pension starts at age 65 in both cases. Both scenarios run to age 70, with no investment returns or inflation.') +
    trialTable(isZh ? '合成退休试算 · 人民币' : 'Synthetic retirement projection · CNY',
      isZh ? ['停工年龄', '停工时已有', '到70岁前需用', '缺口'] : ['Stop age', 'Available', 'Needed to 70', 'Gap'],
      isZh ? [['60 岁', '54 万', '78 万', '24 万'], ['62 岁', '61.2 万', '58.8 万', '0']]
        : [['60', '540,000', '780,000', '240,000'], ['62', '612,000', '588,000', '0']]
    ) +
    para(isZh
      ? '晚停工两年，多存 7.2 万元，也少从本金支取 19.2 万元。这里只把截至 70 岁前的缺口从 24 万元减到零，不代表一生养老已够。60 和 62 岁只是试算设定，不是退休建议或政策解读，也没预测实际可领养老金。'
      : 'Two extra years mean CNY 72,000 more savings and CNY 192,000 fewer withdrawals. This closes the CNY 240,000 shortfall only within the example’s time horizon. These ages are assumptions, not retirement recommendations or a statement of pension policy. This does not estimate lifetime adequacy or an actual pension entitlement.') +
    '<p>' + link(guide('docs/plan/retirement-gap.zh-CN.md'), isZh ? '看基础假设，按同一计算器复算 →' : 'Reproduce the baseline with the offline calculator (Chinese guide) →') + '</p>' +
    '<details id="career-break"><summary>' + text(isZh
      ? '如果只是休息几个月，6 万元现金能撑多久？'
      : 'What if I take a career break? How long would CNY 60,000 last?') + '</summary>' +
    para(isZh
      ? '合成家庭另外有 6 万元生活备用金。每停一个月，扣除其他收入后要从备用金花 6,000 元；养老账户少存 3,000 元，但这不是第二笔生活费。假设收益和通胀都为零，最多接受养老缺口增加 12,000 元。只改希望保留的应急金，看看先碰到哪条线。'
      : 'This fictional household has a separate CNY 60,000 cash reserve. Each month off uses CNY 6,000 after other income and skips a CNY 3,000 retirement deposit. The skipped deposit is not another living expense. Assume zero returns and inflation and at most CNY 12,000 of extra retirement shortfall. Change only the cash you want to keep.') +
    trialTable(isZh ? '合成试算：现金底线不同，先碰的线也不同（人民币）' : 'Synthetic comparison: which limit comes first? All amounts in CNY',
      isZh ? ['留多少应急金', '最多能休', '再休一个月会怎样？'] : ['Cash to keep', 'Months within both limits', 'What fails the next month?'],
      isZh ? [
        ['30,000', '4 个月', '第 5 个月：现金还剩 30,000，养老缺口增加 15,000，超过上限。'],
        ['42,000', '3 个月', '第 4 个月：现金只剩 36,000，不够底线；养老缺口增加 12,000，刚好达标。']
      ] : [
        ['30,000', '4 months', 'Month 5: cash is 30,000, but the extra retirement gap is 15,000, over the limit.'],
        ['42,000', '3 months', 'Month 4: cash is only 36,000, below the floor; the extra retirement gap of 12,000 is still within the limit.']
      ]) +
    '<p>' + link(guide('fixtures/wealth-life/career-break.json'), isZh ? '查看这家的合成输入' : 'Inspect the synthetic household inputs') + ' · ' +
    link(guide('src/finance/planning/career-break-cli.mts'), isZh ? '查看离线复算入口' : 'See the offline calculator entry point') + '</p></details>',

    para(isZh
      ? '假设不能工作的六个月里，家庭每月还有 5,000 元确定收入，必要支出 14,000 元，手头可动用 6 万元，希望至少留下 2 万元应急金。不假定有理赔或单位福利到账。'
      : 'For six months out of work, assume reliable household income of CNY 5,000 per month and essential spending of CNY 14,000. There is CNY 60,000 in cash and a desired CNY 20,000 emergency reserve. Assume no insurance payment or employer benefit arrives.') +
    trialTable(isZh ? '六个月现金流 · 人民币' : 'Six-month cash check · CNY',
      isZh ? ['项目', '金额'] : ['Item', 'Amount'],
      isZh ? [['每月从存款补', '9,000 元'], ['六个月后可动用', '6,000 元'], ['距应急金底线还差', '14,000 元']]
        : [['Monthly draw on savings', '9,000'], ['Cash remaining after six months', '6,000'], ['Below the reserve target by', '14,000']]
    ) +
    para(isZh
      ? '花完六个月的必要支出后还剩 6,000 元，但比应急金底线少 14,000 元，这是现金缓冲缺口，不是应该买的保额。医保或单位医疗保障要查哪些费用能报；能不能弥补停工收入，要另外看病假待遇和保单的赔付条件、等待期及到账时间；这个例子不判断任何保单是否承保。'
      : 'The household has CNY 6,000 left, but it is CNY 14,000 below its reserve target. That is a cash buffer gap, not a recommended policy limit. Check medical reimbursement separately from income replacement; look at sick pay, benefit triggers, waiting periods and when payments would arrive. This example makes no coverage determination.') +
    '<p>' + link(guide('docs/wealth-cashfloor.md'), isZh ? '看本地现金底线试算方法 →' : 'See the offline cash-floor method (Chinese guide) →') + '</p>',

    para((isZh ? fee.name : 'Huatai-PineBridge CSI 300 ETF') + '（' + fee.ticker + '） · ' +
      fee.date + (isZh ? '《基金产品资料概要更新》第 3 页' : ' · fund product summary update, page 3 (Chinese)')) +
    trialTable(isZh ? '基金运作相关费用 · 原文两行' : 'Fund operating fees · two selected lines',
      isZh ? ['费用项目', '年费率'] : ['Expense', 'Annual rate'],
      [[isZh ? '管理费' : 'Management fee', fee.management], [isZh ? '托管费' : 'Custody fee', fee.custody]]
    ) +
    para(isZh
      ? '两项费用都从基金资产中扣除。管理费与基金管理有关，托管费由托管人收取；原文还有其他费用，不能把这两项相加当作基金全部成本。'
      : 'Both are deducted from fund assets. The management fee relates to managing the fund; the custodian receives the custody fee. The filing lists other costs too, so adding these two does not give the total cost.') +
    '<p>' + link(fee.source, isZh ? '去上交所看原始 PDF 第 3 页 ↗' : 'Open the original SSE PDF at page 3 ↗', 'button') + '</p>' +
    para(isZh ? '这是有日期的公开披露示例，不是实时报价。' : 'This is a dated public disclosure, not a live quote.')
  ];
  return questions.map(([id, title], j) =>
    (id === feeRoute
      ? section(isZh ? '自己查一次基金费用' : 'Check a fund’s fees for yourself',
          '<p>' + link('#' + feeRoute, isZh ? '沪深300 ETF 的上交所费用披露' : 'CSI 300 ETF fees in its SSE filing') + '</p>', 'more-browser-examples')
      : '') +
    section(title, para(isZh
      ? (id === feeRoute ? '公开披露 · 不调用模型' : '合成试算 · 无需密钥或个人数据')
      : (id === feeRoute ? 'Public disclosure · no model call' : 'Synthetic example · no key or personal data needed')) + render[j], id)
  ).join('');
}

function ivvExample(lang) {
  const isZh = lang === 'zh';
  const { filingDate, accession, sourceUrl, rows, cited, excerptSha256 } = checkedIvvDisclosure();
  const value = feePercentage(cited.bps);
  const caption = isZh
    ? '年度运营费用 · SEC 公开披露原表节录'
    : 'Annual fund operating expenses · selected SEC filing rows';
  const proofLink = link(
    '#' + ivvEvidenceId,
    isZh ? '点回原表：' + value + ' 在哪一行？' : 'Find ' + value + ' in the source table',
    'button'
  );
  const sourceLabel = isZh ? '在 SEC 查看原始披露 ↗' : 'Open original filing on SEC ↗';
  const sourceLink = sourceUrl + '#:~:text=' + encodeURIComponent(cited.english);
  const table =
    '<table class="filing-table"><caption>' +
    text(caption) +
    '</caption><thead><tr><th scope="col">' +
    text(isZh ? '原表项目' : 'Filing line') +
    '</th><th scope="col">' +
    text(isZh ? '年费率' : 'Annual rate') +
    '</th></tr></thead><tbody>' +
    rows
      .map(
        (row) =>
          '<tr id="' +
          esc(row.key) +
          '"' +
          (row.key === ivvEvidenceId ? ' tabindex="-1"' : '') +
          '><th scope="row">' +
          (isZh
            ? text(row.chinese) + '<br><small lang="en">' + text(row.english) + '</small>'
            : text(row.english)) +
          '</th><td>' +
          text(feePercentage(row.bps)) +
          '</td></tr>'
      )
      .join('') +
    '</tbody></table>';
  return section(
    isZh ? 'IVV 的 0.03%，原文写在哪？' : 'Where does IVV disclose 0.03%?',
    para(
      isZh
        ? '在 ' +
            filingDate +
            ' 的简式招募说明书中，IVV 披露的年度运营费用合计为 ' +
            value +
            '（' +
            cited.bps +
            ' 个基点）。管理费一行刚好是同样的数字，所以下面直接定位到合计。'
        : 'In its ' +
            filingDate +
            ' summary prospectus, IVV disclosed total annual operating expenses of ' +
            value +
            ' (' +
            cited.bps +
            ' basis points). The management fee matches, so the citation points to the total line, not just the number.'
    ) +
      '<p>' +
      proofLink +
      '</p>' +
      table +
      '<p>' +
      link(sourceLink, sourceLabel) +
      ' · ' +
      text(filingDate + ' · 497K · ' + accession) +
      '</p>' +
      para(
        isZh
          ? '这是固定日期的静态样例，不是当前报价、交易费用或实时模型输出。'
          : 'This is a dated, static example, not a current quote, a trading cost, or a live model run.'
      ) +
      '<details><summary>' +
      text(isZh ? '查看样例来源与生成方式' : 'How this example was produced') +
      '</summary>' +
      para(
        isZh
          ? '人工核对 SEC 原表的三个条目，构建时生成静态页面。以下是规范化摘录的 SHA-256，不是原始 HTML 文件的指纹。'
          : 'Three lines were transcribed from the SEC filing and rendered at build time. This SHA-256 is for the normalized excerpt, not the original HTML file.'
      ) +
      '<p><code class="filing-digest">' +
      text(excerptSha256) +
      '</code></p></details>',
    ivvRoute
  );
}

function intro(c, i, compact = false) {
  const [title, description, label] = c.headings[i];
  return (
    '<div class="intro' + (compact ? ' tool-intro' : '') + '"><div class="shell"><div class="eyebrow' + (i === 7 ? ' package-name' : '') + '">' +
    text(label) +
    '</div><h1>' +
    text(title) +
    '</h1>' +
    para(description) +
    '</div></div>'
  );
}

const dataRepository = repository + '-data';
// These snapshots substantiate the displayed catalog, casebook and recorded pilot results.
// An npm publication updates install examples, never the evidence behind a historical claim.
const dataRevision = 'v1.3.0';
const dataCurrentRevision = validateContracts().products.data.commit;
const evalRevision = 'v0.5.0';
const installPackage = (name) => 'npm install --save-exact @fundlix/' + name + '@' + packages[name];
function dataPage(lang, inner) {
  const m = matrix[lang];
  const zh = lang === 'zh';
  const guide = dataRepository + '/blob/' + dataCurrentRevision + (zh ? '/CONNECT.zh-CN.md' : '/CONNECT.md');
  const day = '2026-12-16';
  const period = '?startPeriod=' + day + '&endPeriod=' + day + '&format=';
  const sources = [
    ['Bank of Canada', 'https://www.bankofcanada.ca/valet/observations/FXUSDCAD/json?start_date=' + day + '&end_date=' + day, '1 USD', '1.4470 CAD'],
    ['ECB', 'https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A' + period + 'csvdata', '1 EUR', '1.0704 USD'],
    ['Bundesbank', 'https://api.statistiken.bundesbank.de/rest/data/BBEX3/D.USD.EUR.BB.AC.000' + period + 'csv', '1 EUR', '1.0704 USD']
  ];
  const table = '<figure class="rates"><figcaption>' + text(m.example) + '</figcaption>' +
    sources.map(([name, href, base, value]) => '<div>' + link(href, name + ' ↗') +
      '<span>' + base + '</span><strong>' + value + '</strong></div>').join('') +
    '<small>' + text(m.note) + '</small></figure>';
  const setup = parentPrefix(lang, 7) + developerPath(lang, 'data') + '#developer-data-start';
  return [
    '<div class="intro"><div class="shell suite-intro"><div><div class="eyebrow">Fundlix Data</div>' +
      '<h1>' + titleBreak(text(copy[lang].headings[7][0])) + '</h1>' + para(copy[lang].headings[7][1]) +
      '<div class="actions">' + link('#coverage', zh ? '查看数据覆盖 →' : 'Check coverage →', 'button primary') +
      link(setup, zh ? '快速接入' : 'Quickstart', 'button') + '</div></div>' + table + '</div></div>',
    directory(lang, guide, dataRepository, dataCurrentRevision, dataRevision) +
    section(m.install, '<div class="split"><div>' + tag(m.package) +
      para(m.installHint) + '<p class="actions">' + link(setup, zh ? '查看版本化安装步骤 →' : 'View versioned installation steps →', 'button primary') + '</p>' + para(m.offline) + '</div>' +
      '<div><h3>' + text(zh ? '命令行、TypeScript 与 MCP' : 'CLI, TypeScript and MCP') + '</h3>' +
      para(zh ? '从命令行试一个查询，或在项目里接入独立数据包。' : 'Start with the CLI or integrate the library directly.') +
      '<p class="actions">' + link('https://www.npmjs.com/package/@fundlix/data', m.npm, 'button primary') +
      link(dataRepository, m.github, 'button') +
      link('https://www.npmjs.com/org/fundlix', '@fundlix ↗', 'button') + '</p></div></div>', 'install') +
    section(m.custom, para(m.customHint) +
      code('npx fundlix-data --example > sample.json\n' +
        'node -e "console.log(JSON.stringify(require(\'./sample.json\').observations))" > rows.json\n' +
        'npx fundlix-data --input sample.json --source rows.json --from 2028-02-28'), 'custom-source') +
    section(m.live, para(m.liveHint) + code('npx fundlix-data boc-usd-cad --on ' + day +
      '\nnpx fundlix-data check-eur-usd --on ' + day), 'reference-rates') +
    section(m.funds, cols(m.types.map(([name, detail]) => card(name, detail)), true) +
      '<p class="actions">' + link(guide, m.guide + ' →') + '</p>', 'metrics') +
    section(m.status, para(m.progress) + '<p class="actions">' +
      link(dataRepository + '/issues/7', m.comparison) + link(repository + '/issues/481', m.roadmap) + link(dataRepository + '/blob/' + dataRevision + '/RELEASE.md', m.receipt) +
      link(inner(0) + '#ecosystem', m.title + ' →') + '</p>', 'release')
  ];
}

const suiteTasks = [
  ['work', 'work-overlap', 'node examples/work-overlap/example.mjs'],
  ['release', 'release-evidence', 'node bin/agent-engineering-suite.mjs release examples/release-evidence/example.json'],
  ['incident', 'ops', 'node bin/agent-engineering-suite.mjs incident examples/ops/window.json'],
  ['recovery', 'ops', 'node bin/agent-engineering-suite.mjs recovery examples/ops/restart.json']
];

function suiteIntro(c) {
  const [title, description, label] = c.headings[6];
  const s = c.suite;
  const services = ['Web', 'Worker', 'Scheduler'].map((name, j) =>
    '<div><dt>' + name + '</dt><dd>' + text(s.states[j]) + '</dd></div>'
  ).join('');
  return '<div class="intro"><div class="shell suite-intro"><div><div class="eyebrow">' +
    text(label) + '</div><h1>' + text(title) + '</h1>' + para(description) +
    '<div class="actions">' + link('#module-guide', c.language === 'en' ? 'Explore nine skills →' : '探索九个模块 →', 'button primary') +
    link('#suite-commands', s.scenarios, 'button') + '</div></div>' +
    '<aside class="suite-snapshot"><small>' + text(s.snapshot) + '</small><h2>' +
    text(s.question) + '</h2><dl>' + services + '</dl>' + para(s.takeaway) + '</aside></div></div>';
}

function suiteExamples(s) {
  return cols(s.commands.map(([question, detail, result], j) => {
    const [command, directory, example] = suiteTasks[j];
    return card(question, detail,
      '<details><summary>' + text(s.inspect) + '</summary>' + code(example) +
      para(result) + '<p>' + link(suiteRepository + '/tree/main/examples/' + directory, s.input + ' →') +
      '</p></details>', tag(command));
  }));
}

function productReadback(lang, inner) {
  const zh = lang === 'zh';
  const t = (en, cn) => zh ? cn : en;
  const fee = csi300Fees;
  const r = reportReceipt();
  const [headline, , identity] = copy[lang].headings[1];
  const hero = '<div class="intro"><div class="shell"><div class="eyebrow">' +
    text(identity) + '</div><h1>' + text(headline) + '</h1>' +
    '<p>' + text(t('Try fund, cash buffer and retirement examples. ', '先看基金、备用金和退休示例。')) +
    '<strong>' + text(t('Actual filing: ', '真实披露：')) + '</strong>' +
    text(t('The Huatai-PineBridge CSI 300 ETF’s ' + fee.date + ' disclosure lists a ' + fee.management + ' annual management fee, not the fund’s total cost.',
      '华泰柏瑞沪深300ETF 在 ' + fee.date + ' 披露的年管理费率为 ' + fee.management + '，不是基金的全部成本。')) + '</p>' +
    '<div class="actions">' + link('#fee-source', t('Show me the source row', '核对原文哪一行'), 'button primary') +
    link(inner(2) + '#fund-vs-benchmark', t('Why did my fund lag its index?', '为什么我的基金跑输指数？'), 'button') +
    '</div></div></div>';
  const filing = section(t('What the filing actually says', '原文件写了什么'),
    para(t('Huatai-PineBridge CSI 300 ETF (' + fee.ticker + '), product summary dated ' + fee.date + ', PDF page ' + fee.page + '. The Chinese row labels below are from the filing.',
      fee.name + '（' + fee.ticker + '），' + fee.date + '《基金产品资料概要更新》第 ' + fee.page + ' 页。')) +
    trialTable(t('Fund operating fees · two selected lines', '基金运作相关费用 · 只摘两行'),
      [t('Expense in filing', '费用项目'), t('Annual rate', '年费率')],
      [[t('管理费 · Management fee', '管理费'), fee.management], [t('托管费 · Custody fee', '托管费'), fee.custody]]) +
    para(t('Other costs are not listed here. This is a dated disclosure, not a live price or a model run.', '原文件还有其他费用。这里展示带日期的披露，不是实时报价，也不是一次模型运行。')) +
    '<p>' + link(fee.source, t('Read page 3 of the original SSE filing ↗', '打开上交所原始 PDF 第 3 页 ↗')) + '</p>', 'fee-source');
  const rows = r.rows.map(row => '<li>' + link(guide('fixtures/financial-report/' + row.disclosureId + '.pdf') + '#page=' + row.page,
    row.period + ' · Revenue · ' + t('original PDF, p. 1', '原始 PDF，第 1 页')) + '</li>').join('');
  const locale = zh ? 'zh-CN' : 'en-US';
  const format = new Intl.NumberFormat(locale);
  const growth = new Intl.NumberFormat(locale, {style: 'percent', maximumFractionDigits: 2}).format(r.ratioIncrease);
  const sourceUnits = { 'USD million': t('million USD', '百万美元'), 'USD billion': t('billion USD', '十亿美元') };
  const calc = section(t('Can I check the arithmetic of a report?', '想核对一次报告的计算？'),
    para(t('Orion is fictional. Its revenue rose ' + growth + ' after putting both filings in the same units. The raw numbers alone cannot be compared.',
      '虚构公司 Orion 的营收增长了 ' + growth + '。两份原表使用不同单位，不能直接拿原数做除法。')) +
    trialTable(t('Revenue: from the filing to comparable figures', '营收：从原表到可比数字'),
      [t('Period', '期间'), t('As reported', '原表金额'), t('In USD millions', '统一为百万美元')],
      r.rows.map(row => [row.period, row.raw + ' ' + (sourceUnits[row.reportedUnit] ?? row.reportedUnit),
        format.format(row.normalizedValue)])) +
    '<ul>' + rows + '</ul><p>' +
    link('#report-receipt', t('Direct link to this receipt', '直达本次回执')) + ' · ' +
    link(local(lang, 1, zh ? 'en' : 'zh', 1) + '#report-receipt',
      t('简体中文 · 同一回执', 'English · same receipt')) + '</p><div id="report-receipt"><h3>' +
    text(t('Calculation and file receipt', '本次计算与文件清单摘录')) + '</h3>' +
    para(t('One offline run over synthetic PDFs. The receipt pairs the two data rows with this calculation. It is not a model conversation and is unrelated to the ETF filing above.',
      '这是同一次离线运行留下的计算记录，两个原始数据行对应下方同一个计算。它不属于上面的基金披露，也不是模型对话。')) +
    '<dl><dt>' + text(t('Calculation', '计算项')) + '</dt><dd>' + text(r.calculationId) + '</dd><dt>' + text(t('Report digest', '报告摘要')) +
    '</dt><dd><code class="filing-digest">' + text(r.reportSha256) + '</code></dd><dt>' + text(t('Manifest digest', '清单摘要')) +
    '</dt><dd><code class="filing-digest">' + text(r.manifestSha256) + '</code></dd></dl><p>' +
    link(guide('docs-site/report-example.json'), t('Inspect the same-run source and calculation IDs ↗', '查看同次运行的来源和计算编号 ↗')) +
    ' · ' + link(guide(zh ? 'docs/financial-report.md' : 'docs/financial-report.en.md'), t('Reproduce the report', '复现这份合成报告')) +
    '</p></div><p>' + link(guide('docs/assets/fundlix-report-readback.gif'), t('Optional: open the workbench animation ↗', '可选：另开工作台演示动画 ↗')) +
    '</p><p>' + link(inner(2) + '#retirement-two-years', t('Explore a retirement-budget example →', '再试一道退休资金题 →')) + '</p>', 'synthetic-report');
  return [hero, filing + calc];
}

// Keep the engineering notes about the published examples; neither page runs a model.
function reportExecution(zh) {
  const t = (en, cn) => zh ? cn : en;
  const steps = [
    t('Select the original PDF pages and accounting basis. The plan records the metric, row, currency, unit and dates. Source files, selections and the lock stay in the local workspace.', '选资料：在本地工作区保存原始 PDF 指定页、表行、计量单位、期间和会计口径，把选择写入报告计划和锁定清单。'),
    t('Calculate without a model. Only compare figures on the same basis. Comparing GAAP net income with an unreconciled non-GAAP value returns “not comparable”; the growth rate is missing, not zero.', '再计算：确定性代码只比较相同口径。把 GAAP 净利润和未经调整对齐的非 GAAP 数值放在一起，会得到「不可比」；增长率缺失，不是零。'),
    t('Reopen the report bundle. Verification rebuilds the files from the locked evidence. Repeating the check on the same files is safe; retrying cannot make incompatible inputs comparable. Correct the plan and generate a new bundle instead.', '最后回读：用锁定的来源重新生成并比对报告文件。同一份报告可反复核验，但重试不能解决口径不一致。需修正计划、另生成一份报告。')
  ];
  return section(t('Where does the model enter this calculation?', '这一步真的需要模型吗？'), '<ol>' +
    steps.map(s => '<li>' + text(s) + '</li>').join('') + '</ol>' +
    para(t('It does not. In a separately authorized interactive research session, a model can request read_pdf_page or read_pdf_cell to locate evidence. The offline report above did not call either tool or a model. An unreadable page is not permission to invent a value.', '上面的离线算例没用模型。在另行授权的交互研究里，模型可以请求 read_pdf_page 或 read_pdf_cell 定位依据；这不是本次离线报告的步骤。页面读不出就保留缺失，不能用猜测补数。')) +
    code("node --test --test-name-pattern='accounting basis mismatch' test/financial-report-cli.test.mjs") +
    '<p>' + link(guide('src/finance/report/financial-report-report.mts'), t('Lock, generate and verify', '锁定、生成与核验源码')) + ' · ' +
    link(guide('test/financial-report-cli.test.mjs'), t('Failure and replay tests', '失败与回放测试')) + ' · ' +
    link(guide('src/research-project/project.mts'), t('Interactive tool boundary', '交互工具边界')) + '</p>', 'report-execution');
}

function pilotLimits(zh) {
  const t = (en, cn) => zh ? cn : en;
  const pinned = evalRepository + '/blob/' + evalRevision + '/pilot/results/';
  return section(t('What do those 30 tasks actually measure?', '这 30 题究竟测了什么？'),
    para(t('Historical Phase 1: Fundlix commit 027f355, gpt-5.4-mini-2026-03-17, 30 fictional tasks per arm. The same task, scoring and model were used for direct answers and researcher + answerer. No web or tools; the first pair and failures stay in the denominator.',
      '这是历史 Phase 1：Fundlix 版本 027f355，模型 gpt-5.4-mini-2026-03-17，每组 30 道虚构金融题。单 Agent 直接作答和研究员＋作答者使用同一题面、模型和判据；不用网页和工具，首题和失败都不剔除。')) +
    trialTable(t('From attempt to original-answer readback · nearest-rank time', '从开始执行到回读原答 · 最近秩分位数'),
      [t('Measure','指标'), t('Single', '单 Agent'), t('Pair','双 Agent')],
      [['p50 / p95', '2.329 s / 5.167 s', '4.819 s / 33.682 s'], [t('Timed attempts', '纳入耗时的尝试'), '30', '30'],
       [t('Missing original answers', '未取回原答'), '0', '5'], [t('Actual tokens / amount paid', '实际 token / 实付'), t('Unknown / unknown','未知 / 未知'), t('Unknown / unknown','未知 / 未知')]]) +
    para(t('Five final answers were missing in the pair: one upstream outcome was unknown and four later attempts timed out in the local queue. Its p95 includes that waiting, the researcher, client startup and readback, not scoring. It is not model inference time.',
      '双 Agent 缺少的 5 份原答，1 次上游结果未知，随后 4 次在本地排队超时。p95 包含这些等待、研究员、客户端启动和原答读回，不含评分；不能当作模型推理时间。')) +
    para(t('For the margin question, the pair had the right number and citation but added the result after its formula. The strict derivation field failed; that does not establish an arithmetic error. Actual usage and bills were not collected. These results do not justify extra agents for every task.',
      '一道利润率题里，双 Agent 的数字和引用都对，但在算式后多写了结果，严格的推导字段没过。这不是算错的证据。本次没有实耗 token 和账单，不能据此算每题成本，也不足以默认给所有任务加一个 Agent。')) +
    '<p>' + link(pinned + 'README.md', t('Methods, limits and all 30 pairs', '方法、限制和 30 对逐题结果')) + ' · ' +
    link(pinned + 'phase1.json', t('Saved result rows', '公开结果文件')) + '</p>' +
    para(t('From a checkout of Fundlix Eval at ' + evalRevision + ', check the saved counts offline; this does not rerun the model:',
      '切到 Fundlix Eval 的 ' + evalRevision + ' 后，离线检查已保存的计数；不是重新调用模型：')) +
    code('node --test test/phase-one-results.test.mjs'), 'pilot-limits');
}

function pageContent(lang, i) {
  const c = copy[lang];
  const isZh = lang === 'zh';
  const inner = (dest) => local(lang, i, lang, dest);
  const workspace = guide((isZh ? 'README.zh-CN.md' : 'README.md') + '#try-workspace');
  const setup = guide((isZh ? 'README.zh-CN.md' : 'README.md') + '#quickstart');
  const bundleGuide = guide(
    isZh
      ? 'docs/financial-report.md#先跑完整用户路径'
      : 'docs/financial-report.en.md#run-the-offline-example'
  );
  const recovered = guide('docs/offline-report-bundle.md');
  const localGuide = guide('docs/local-gui.md#start');
  const liveGuide = guide('docs/local-gui-live.md');
  const upgradeGuide = guide(isZh ? 'docs/upgrade-guide.zh-CN.md' : 'docs/upgrade-guide.md');
  const latest = repository + '/releases/latest';
  const issues = repository + '/issues/new/choose';
  const story = c.scenario;

  const toolLinks = () => '<section class="section tool-links" id="calculators">' +
    (i === toolIndex ? heading(isZh ? '选择要算的问题' : 'Choose a question') :
      '<h2>' + link(inner(toolIndex), c.labels[toolIndex]) + '</h2>') +
    '<div>' + tools.map((tool, n) => i === toolStart + n ? '' :
      '<a href="' + esc(inner(toolStart + n)) + '"><strong>' + text(tool[lang].title) +
      '</strong><span>' + text(tool[lang].question) + '</span></a>').join('') + '</div></section>';
  if (i === toolIndex) {
    const guides = tools.map((tool, n) => '<section class="section"><h3>' +
      text(tool[lang].question) + '</h3>' + para(tool[lang].hint) +
      link(inner(toolStart + n), tool[lang].title + ' →') + ' · ' +
      link(inner(slugs.indexOf('learn/' + tool.lesson + '/')), tool[lang].reading) + '</section>').join('');
    return [intro(c, i, true), toolLinks() + '<article class="lesson section">' +
      heading(isZh ? '试算前，先准备哪些数字？' : 'What numbers do you need?') +
      guides + '</article>'];
  }
  if (i >= toolStart) {
    const tool = tools[i - toolStart];
    const lessonIndex = slugs.indexOf('learn/' + tool.lesson + '/');
    assert.ok(lessonIndex > learnIndex, 'Missing calculator lesson: ' + tool.slug);
    const reading = link(inner(lessonIndex), (isZh ? '产品文章 · ' : 'Guide · ') + tool[lang].reading);
    const example = cases[lang].find(([id]) => id === tool.example);
    return [intro(c, i, true),
      '<div class="guide-link">' + reading + '</div>' + calculatorMarkup(tool, lang, esc) +
      '<p class="lesson actions">' + link(inner(lessonIndex), c.labels[lessonIndex]) +
      (example ? link(inner(2) + '#' + tool.example, example[1]) : '') + '</p>' + toolLinks()];
  }
  if (i === learnIndex) {
    const groups = [
      {id: 'finance', title: isZh ? '金融知识与计算' : 'Finance & calculations', topics: ['Fundlix · Finance']},
      {id: 'wealth-life', title: isZh ? '财富与人生' : 'Wealth & life', topics: ['Fundlix · Wealth & life']},
      {id: 'financial-records', title: isZh ? 'Pass · 财务资料与安全' : 'Pass · Financial records & safety',
        topics: ['Pass · Cryptography & privacy', 'Pass · Household financial records', 'Fundlix Pass · Financial records & memory']}
    ];
    const grouped = groups.map(group => {
      const cards = articles.flatMap((article, n) => {
        if (!group.topics.includes(article.en[0][0])) return [];
        const [topic, title, detail] = article[lang][0];
        return ['<article class="card">' + tag(topic) + '<h3>' +
          link(inner(learnIndex + n + 1), title) + '</h3>' + para(detail) + '</article>'];
      });
      return section(group.title, cols(cards), group.id);
    });
    for (const article of articles) assert.equal(groups.filter(group => group.topics.includes(article.en[0][0])).length, 1, "Learning topic must have exactly one group: " + article.slug);
    return [intro(c, i), toolLinks() + grouped.join("")];
  }
  if (i > learnIndex) {
    const article = articles[i - learnIndex - 1];
    const tutorial = walkthroughs[article.slug]?.[lang];
    const sections = article[lang].slice(1);
    if (tutorial) sections.splice(1, 0, tutorial);
    const content = sections.map(([title, ...paragraphs]) =>
      section(title, paragraphs.map(para).join(''))).join('');
    const tool = tools.findIndex(t => t.lesson === article.slug);
    const action = tool < 0 ? '' : '<p class="actions">' +
      link(inner(toolStart + tool), tools[tool][lang].title + ' →', 'button primary') + '</p>';
    const sources = [...(article.references ?? [])];
    if (article.slug === 'fund-share-class-costs') sources.unshift({
      url: 'https://www.csrc.gov.cn/csrc/c100028/c7606047/content.shtml',
      zh: '中国证监会 · 公募基金销售费用新规', en: 'CSRC · Public fund sales fees (Chinese)'
    });
    const references = sources.map(ref => '<p>' + link(ref.url, ref[lang]) + '</p>').join('');
    const reference = article.source ? '<p>' + link(article.source,
      new URL(article.source).hostname === 'csrc.nist.gov' ? 'NIST · Digital Signature Standard' :
      (isZh ? '天津证监局 · 如何衡量基金投资风险' : 'CSRC Tianjin · Measuring fund risk')) + '</p>' : '';
    const neighbor = article.nextSlug ? slugs.indexOf('learn/' + article.nextSlug + '/') : -1;
    const next = neighbor >= 0 ? link(inner(neighbor), c.labels[neighbor]) : article.slug === 'cash-calendar'
      ? link(inner(2) + '#' + householdRoute, isZh ? '试算家庭现金' : 'Try the household calculator')
      : article.slug === 'statement-integrity' ? link(passUrl(lang), 'Fundlix Pass')
      : link(inner(slugs.indexOf('learn/cash-calendar/')), c.labels[slugs.indexOf('learn/cash-calendar/')]);
    const byline = tool < 0 ? '' : '<p class="fine">' + (isZh ? 'Fundlix 产品文章 · 教学算例，金额以人民币计' : 'Fundlix product guide · Educational examples in CNY') + '</p>';
    return [intro(c, i), '<article class="lesson">' + byline + action + content + reference + references +
      '<p class="actions">' + (tool < 0 ? '' : link(inner(toolStart + tool), isZh ? '自己算一遍 →' : 'Try the calculation →')) + link(inner(learnIndex), c.labels[learnIndex]) + next + '</p></article>'];
  }
  if (i === 7) return dataPage(lang, inner);
  if (i === 0) {
    const community = '<section class="community" id="operate"><div><div class="eyebrow">Fundlix</div>' +
      heading(isZh ? '一起建设 Fundlix' : 'Build with us') +
      para(isZh ? '欢迎提出真实家庭问题或帮忙复现示例。新人先查看留言与关联 PR，再单独回复 claim；等指派后开始，每人同时一项。' : 'Share a real household question or help reproduce an example. Check comments and linked PRs, then post claim on its own. Start after assignment; one active starter per person.') + '</div><div class="actions">' +
      link(repository + '/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22%20no%3Aassignee',
        isZh ? '未分配的新人任务 ↗' : 'Unassigned starter tasks ↗', 'button primary') +
      link('https://www.npmjs.com/org/fundlix', 'npm ↗') + link(latest, isZh ? '版本发布 ↗' : 'Releases ↗') +
      link(tech(lang), c.techSite + ' ↗') + '</div></section>';
    return [
      welcome(lang, c, inner, parentPrefix(lang, i), link),
      scenarios(lang, inner(2)) + toolLinks() + '<section class="section" id="availability">' +
        heading(isZh ? '现在能做什么，下一步做什么？' : 'What works now, and what comes next?') +
        cols([
          card(isZh ? '现在就能用' : 'Available now', isZh ? '打开浏览器就能算备用金、看基金和退休示例。无需安装、注册或配置模型密钥。' : 'Calculate your cash buffer and inspect fund and retirement examples. No install, account or model key.', link(inner(2) + '#' + householdRoute, isZh ? '试算自己的数字 →' : 'Calculate your own numbers →')),
          card(isZh ? '自行部署后使用' : 'Available with local setup', isZh ? '离线 CLI 可直接跑示例；Docker 工作台需启动本机服务；真实研究需有权使用的数据、模型和配置。提醒或邮件需实际配置，不默认保证持续服务。' : 'Run an offline CLI example, or start the Docker workspace locally. Live research needs authorized data and model settings. Reminders and mail need setup; continuous service is not automatic.', link(inner(2) + '#try', isZh ? '查看本机运行方式 →' : 'See local setup →')),
          card(isZh ? '后续规划' : 'Roadmap · not yet delivered', isZh ? '愿景是 24 小时 AI 私人家办。自动联动家庭目标、核对变动原因、下次回看同一份计划的完整闭环，仍属规划。' : 'Our vision is a 24/7 AI family office. A complete workflow that links household goals, explains changes and revisits the same plan next time is still on the roadmap.', link(inner(3), isZh ? '查看路线图 →' : 'See the roadmap →'))
        ], true) + '</section>' + passCard(lang) + section(isZh?'研发体系':'Engineering ecosystem',para(isZh?'Fundlix 还包含独立的数据、评测、研发与部署产品。投资研究和财富规划无需安装这些工具。':'Fundlix also includes independent data, evaluation, engineering and deployment products. Investment research and household planning do not require them.')+'<span id="ecosystem"></span><span id="eval-details"></span><span id="suite"></span><span id="devops"></span><span id="builder-path"></span><span id="builder-path-heading"></span><p class="actions">'+link(inner(9),isZh?'进入研发中心 →':'Explore the engineering center →','button')+'</p>','developer-tools') + community +
        '<div class="fine" id="limits">' + text(c.limits) + ' ' + link(overviewName, overviewLabel(lang)) +
        ' · ' + link(parentPrefix(lang, 0) + indexName, isZh ? '双语试用与文档索引' : 'Bilingual guide to examples and docs') + '</div>'
    ];
  }

  if (i === 1) {
    const links = [
      workspace,
      bundleGuide,
      guide('engineering/acceptance/ishares-etf-comparison/README.md'),
      setup
    ];
    const label = isZh ? '看官方步骤' : 'See the official guide';
    const [hero, readback] = productReadback(lang, inner);
    return [
      hero,
      readback +
      section(
        c.currentTitle,
        cols(
          c.features.map(([title, detail], j) =>
            card(title, detail, '<p>' + link(links[j], label + ' →') + '</p>', tag(c.stage[0]))
          )
        ),
        'capabilities'
      ) +
        section(
          c.optionalTitle,
          highlighted(c.stage[1], '', c.optional) +
            '<p class="actions">' +
            link(liveGuide, isZh ? '配置真实研究' : 'Configure live research') +
            ' · ' +
            link(inner(2), c.cta[0]) +
            '</p>'
        ) +
        reportExecution(isZh) +
      section(isZh?'独立研发体系':'Independent engineering ecosystem',
        para(isZh?'数据、评测、研发工作流和部署由独立产品承担。':'Independent products support data, evaluation, engineering workflows and deployment.')+
        '<span id="ecosystem"></span><span id="developer-suite"></span><p class="actions">'+
        link(inner(9),isZh?'了解研发中心 →':'Explore the engineering center →','button')+' · '+link(inner(3),isZh?'查看产品路线':'Product roadmap')+'</p>','engineering-overview')+
      passCard(lang)
    ];
  }

  if (i === 2) {
    const b = c.browser;
    const t = c.terminal;
    const versions = validateContracts().products;
    const npmDemo = 'npm exec --yes --ignore-scripts --package=@fundlix/cli@'+versions.cli.version+' -- fundlix demo --case document-compare';
    const sourceCli = [
      'git clone --no-checkout https://github.com/hpoenixf/fundlix.git',
      'cd fundlix',
      'git checkout --detach '+versions.agent.commit,
      'npm ci --ignore-scripts --no-audit --no-fund',
      'npm run build',
      'npm run agent -- --case document-compare'
    ].join('\n');
    const links =
      '<nav class="jump" aria-label="' +
      esc(isZh ? '本页目录' : 'On this page') +
      '">' +
      [
        [householdRoute, isZh ? '试算家庭现金' : 'Calculate my cash buffer'],
        [trialRoute, isZh ? '基金为什么跑输指数？' : 'Why did my fund lag the index?'],
        [feeRoute, isZh ? '查沪深300基金的管理费' : 'Check a CSI 300 fund’s fees'],
        ['retirement', isZh ? '停存一年' : 'Pause saving'],
        ['try', c.trialTitle],
        ['verify', c.verifyTitle],
        ['operate', c.operateTitle],
        ['limits', c.limitsTitle]
      ]
        .map(([id, label]) => link('#' + id, label))
        .join('') +
      '</nav>';
    const address = 'http://127.0.0.1:19876';
    const workspaceDetails =
      para(b[2]) +
      '<label for="workspace-url">' + text(isZh ? '本机地址（可手动复制）' : 'Local address (you can copy it manually)') + '</label> ' +
      '<input id="workspace-url" type="text" readonly size="22" spellcheck="false" value="' + esc(address) + '"> ' +
      '<button type="button" id="copy-workspace-url" hidden data-copied="' + esc(isZh ? '已复制本机地址。' : 'Local address copied.') +
      '" data-manual="' + esc(isZh ? '已选中地址，请手动复制。' : 'Address selected. Copy it manually.') + '">' +
      text(isZh ? '复制地址' : 'Copy address') + '</button><span id="copy-status" role="status"></span><p>' +
      link(workspace, b[3] + ' →') +
      '</p>';
    const cliDetails =
      para(t[2]) +
      '<p>' +
      link(inner(8)+'agent/#developer-cli-start', isZh?'当前 CLI 版本化安装指南':'Current versioned CLI guide') + ' · ' +
      link('https://github.com/hpoenixf/fundlix/actions/runs/50633535029/job/156237761089', isZh?'历史 2.0.2 匿名安装验证':'Historical 2.0.2 install check') +
      '</p>' +
      para(t[4]) +
      '<p>' + link(guide('docs/research-cli-start.md#first-pdf'), t[5]) + '</p>';
    return [
      intro(c, i),
      links +
        householdTrial(lang) + toolLinks() +
        browserTrials(lang) +
        retirementExample(lang, local(lang, i, isZh ? 'en' : 'zh', i)) +
        section(
          c.trialTitle,
          para(isZh ? '浏览器体验无需安装。如果想让自己的电脑保存研究资料与报告，可以再了解本地运行方式。'
            : 'The browser trials require no installation. To save research materials and reports on your own computer, explore the local setup.') +
          '<p>' + link(inner(8)+'agent/', isZh?'查看 Agent 安装与开发文档 →':'Agent installation and developer docs →') + '</p>' +
          '<details class="setup-disclosure"><summary>' + text(isZh?'展开本机安装方式（可选）':'Show optional local setup') + '</summary>' +
          cols([
            card(t[0], t[1], code(npmDemo) + cliDetails, tag(isZh ? '命令行' : 'Terminal')),
            card(
              b[0],
              b[1],
              code('docker compose up --build --wait') + workspaceDetails,
              tag(isZh ? '浏览器' : 'Browser')
            )
          ]) + '</details>',
          'try'
        ) +
        section(
          c.verifyTitle,
          list(c.verify, 'protocol') +
            '<p>' +
            link(bundleGuide, c.bundle) +
            ' · ' +
            link(recovered, c.recover) +
            '</p>',
          'verify'
        ) +
        section(
          c.operateTitle,
          '<p>' + link(inner(8)+'agent/', isZh?'在开发者文档中查看安装、升级与排查 →':'Read installation, upgrade and troubleshooting docs →') + '</p>' +
          '<details class="setup-disclosure"><summary>' + text(isZh?'展开运行与排查说明':'Show local operation notes') + '</summary>' +
            list(c.operating) +
            '<details><summary>' + text(t[6]) + '</summary>' +
            code(sourceCli) + '<p>' + link(repository+'/blob/'+versions.agent.commit+'/'+(isZh?'README.zh-CN.md':'README.md')+'#quickstart', t[7]) + '</p></details>' +
            '<p>' +
            [
              link(localGuide, isZh ? '本机工作台' : 'Local workspace'),
              link(liveGuide, isZh ? '真实模型配置' : 'Live model setup'),
              link(upgradeGuide, isZh ? '升级指南' : 'Upgrade guide'),
              link(issues, isZh ? '报告问题' : 'File an issue')
            ].join(' · ') +
            '</p></details>',
          'operate'
        ) +
        section(c.limitsTitle, para(c.limits), 'limits') +
        section(isZh ? '进阶资料：核对历史样本' : 'Advanced reference: audit the historical examples',
          '<p>' + link('#' + ivvRoute, isZh ? '查看 IVV 的历史费用原表（美国 SEC 披露）' : 'Read the archived IVV fee table (US SEC filing)') + '</p>' +
          proof(lang) + ivvExample(lang), 'advanced-evidence')
    ];
  }

  if (i === 3) {
    const stages = [
      [isZh ? '现在可用' : 'Available now', inner(2) + '#' + householdRoute, isZh ? '试算我的备用金 →' : 'Calculate my cash buffer →', ''],
      [isZh ? '自行部署后使用' : 'Available with local setup', inner(1), isZh ? '了解财富与人生工作台 →' : 'Explore the wealth workspace →', ''],
      [isZh ? '合成数据试点' : 'Synthetic-only pilot', passUrl(lang), isZh ? '了解数据与记忆 →' : 'Explore data and memory →', 'pilot'],
      [isZh ? '后续规划' : 'Planned', repository + '/issues/274', isZh ? '查看财富与人生提案 →' : 'Read the wealth and life proposal →', 'planned']
    ];
    const notes = '<details class="setup-disclosure" id="data-roadmap"><summary>' +
      text(matrix[lang].status) + '</summary>' + para(matrix[lang].progress) +
      '<p>' + link(inner(7) + '#release', matrix[lang].roadmap + ' →') + ' · ' +
      link(inner(8) + 'data/', isZh?'Data 开发者文档':'Data developer docs') + '</p></details>' +
      '<details class="setup-disclosure" id="engineering-roadmap"><summary>' +
      text(c.suite.roadmap) + '</summary>' + para(c.suite.next) +
      '<p>' + link(inner(6) + '#suite-roadmap', c.suite.board + ' →') + '</p></details>' +
      '<p>' + link(inner(9), isZh?'进入研发中心':'Engineering center') + ' · ' +
      link(repository + '/milestone/4', isZh?'工作台研发计划':'Workspace milestone') + ' · ' +
      link(liveGuide, isZh?'真实研究配置':'Live research setup') + ' · ' +
      link(repository + '/issues/305', isZh?'记忆迁移提案':'Memory portability proposal') + '</p>';
    return [
      intro(c, i),
      section(c.roadmapTitle, cols(c.roadmap.map(([title, detail], j) => {
        const [stage, href, label, kind] = stages[j];
        return card(title, detail, '<p>' + link(href, label) + '</p>', tag(stage, kind));
      })), 'delivery-stages') +
      section(
        isZh ? '现在就能复算的案例' : 'A scenario you can check today',
        highlighted(c.stage[0], story[0], story[1]) +
        '<p>' + link(inner(2) + '#retirement', isZh ? '对比储蓄方案 →' : 'Compare savings plans →') + '</p>'
      ) +
      section(isZh?'进一步了解研发进展（可选）':'Engineering details (optional)', notes, 'engineering-notes')
    ];
  }

  if (i === 5) {
    const e = c.evaluation;
    const cliGuide = isZh ? 'docs/cli.zh-CN.md' : 'docs/cli.md';
    const guide = evalRepository + '/blob/v' + packages.eval + '/' + cliGuide + '#';
    const workbench = isZh ? '../../eval/workbench/' : 'workbench/';
    const savedReports = isZh ? '直接评测-fundlix-cli-运行结果' : 'score-a-fundlix-cli-report';
    return [
      experiment(lang, c, evalRepository, evalRevision),
      casebook(lang, evalRepository, evalRevision) + pilotLimits(isZh) +
      section(
        e.demoTitle,
        '<p>' + link(workbench, isZh ? '在浏览器里选题、冻结清单、给已保存的回答打分' : 'Select cases and score saved answers locally (Chinese)') +
          ' · ' + link(workbench + 'comparison.html', isZh ? '查看金融研究横评' : 'Browse comparisons (Chinese)') + '</p>' +
          para(e.demoDetail) +
          code(installPackage('eval') + '\nnpx fundlix-eval') +
          para(e.batch) + code('npx fundlix-eval batch demo demo-cli-batch') +
          para(e.results) + para(e.pilot) + code('npx fundlix-eval pilot demo') +
          '<p class="actions">' + link('https://www.npmjs.com/package/@fundlix/eval', e.npm, 'button primary') + '</p>' +
          para(e.sourceDemo) +
          code(
            'git clone --branch ' + evalRevision + ' ' + evalRepository + '.git\n' +
            'cd fundlix-eval\n' +
            'npm run demo:batch'
          ) +
          '<p class="actions">' +
          link(evalRepository, e.github, 'button') +
          link(evalRepository + '/blob/' + evalRevision + '/examples/native/v1.4-cli-cases-v2.json', e.cases, 'button') +
          '</p>',
        'offline-demo'
      ) +
        section(
          e.liveTitle,
          para(isZh
            ? '先在本机检查模型配置，再查看 Judge 的评审提示词。下面两条命令不会向模型发题。真实作答和语义评审可能分别计费，请先确认授权和预算。密钥只在本机或受信宿主配置。'
            : 'Check local model settings and preview the Judge prompt. Neither command sends a question to a model. Answers and reviews may incur separate charges. Confirm authorization and budget first. Keep keys on your machine or trusted host.') +
            code(['agents doctor', 'judge prompt'].map(cmd => 'npx --yes --package=@fundlix/eval@' + packages.eval + ' fundlix-eval ' + cmd).join('\n')) +
            '<p class="actions">' +
            link(guide + (isZh ? '采集新答卷' : 'optional-agent-comparisons'), isZh ? '采集模型回答' : 'Collect model answers', 'button') +
            link(guide + (isZh ? '原答落盘后自动评可选' : 'observe-published-original-reports-as-they-arrive-optional'), isZh ? '跟踪本机报告进度' : 'Track local reports', 'button') +
            link(guide + (isZh ? '可选语义评审独立参考' : 'optional-semantic-judge-advisory'), isZh ? '用 LLM Judge 复核' : 'Review with an LLM Judge', 'button') + '</p>' +
            list(e.steps, 'protocol') +
            '<p>' + link(evalRepository + '/blob/' + evalRevision + '/' + cliGuide + '#' + savedReports, e.realGuide) + '</p>',
          'real-runs'
        ) +
        section(e.unavailableTitle, para(e.unavailable), 'not-live') +
        section(
          e.companionTitle,
          para(e.companion) +
            '<p class="actions">' +
            link(inner(2), e.product) +
            link(inner(6), e.suite) +
            '</p>',
          'companions'
        )
    ];
  }

  if (i === 6) {
    const s = c.suite;
    const moduleNotes = isZh
      ? ['问清需求中的关键取舍', '确认接口归属与边界', '排出优先级和负责人', '核对任务与验收文件', '按规格审查代码', '记录决策与依据', '找出受影响的文档', '识别能力与证据缺口', '交接进度和下一步']
      : ['Clarify tradeoffs', 'Define interface ownership', 'Prioritize and assign', 'Link tasks to evidence', 'Review against the spec', 'Capture decisions', 'Locate affected docs', 'Find evidence gaps', 'Hand off the next step'];
    const modules = s.groups.map(([title, , names], phase) =>
      '<article class="card"><small>0' + (phase + 1) + '</small><h3>' + text(title) +
      '</h3>' + names.map((name, j) => '<p>' + link(suiteRepository + '/blob/main/skills/aes-' +
        name + '/SKILL.md', name + ' ↗') + '<br>' + text(moduleNotes[phase * 3 + j]) + '</p>').join('') + '</article>'
    );
    return [
      suiteIntro(c),
      section(s.choose, cols(modules, true) + '<p class="actions">' +
        link('#quick-demo', s.start + ' →', 'button primary') +
        link(suiteRepository, s.github) + link(tech(lang, 'agent-engineering-suite'), s.explain) +
        '</p>', 'module-guide') +
      section(s.scenarios, para(s.setup) + suiteExamples(s), 'suite-commands') +
      section(
        s.demo,
        code('npx @fundlix/suite@' + packages.suite + ' demo') +
          para(isZh ? '在 Node 22、24 或 26.11.1–26.x 中运行。首次下载需要联网。也可以从源码试用。' :
            'Use Node 22, 24 or 26.11.1–26.x. The first download needs network access. Alternatively, use the source checkout.') +
          para(s.requirements) +
          code(
            'git clone ' + suiteRepository + '.git fundlix-suite\n' +
            'cd fundlix-suite\n' +
            'node bin/agent-engineering-suite.mjs demo'
          ) +
          para(s.pass) +
          '<details><summary>' + text(s.missing) + '</summary>' + para(s.scratch) +
          code([
            'scratch=$(mktemp -d) &&',
            '  cp -R skills/aes-spec-flow/toolkit/examples/changes "$scratch/" &&',
            '  node bin/agent-engineering-suite.mjs evidence lint --root "$scratch" --changes-dir changes --change example --stage apply'
          ].join('\n')) + para(s.failure) + '</details>',
        'quick-demo'
      ) +
        section(s.example, para(s.lesson) + para(s.scores) +
          code('node bin/agent-engineering-suite.mjs release examples/release-evidence/fundlix-1.4.4.json') +
          '<p class="actions">' + link(repository + '/releases/tag/v1.4.4', s.receipt) +
          link(suiteRepository + '/blob/main/examples/release-evidence/fundlix-1.4.4.json', s.caseLink) +
          '</p>', 'release-example') +
        section(s.roadmap, para(s.next) + '<p class="actions">' +
          link(suiteRepository + '/tree/main/examples/contribution-availability', s.claims) +
          link(suiteRepository + '/tree/main/examples/review-wait', s.wait) + '</p><p class="actions">' +
          link(suiteRepository + '/issues/3', s.board, 'button primary') +
          link(suiteRepository + '/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22', s.starter, 'button') +
          '</p>', 'suite-roadmap') +
        section(
          isZh ? '想试本地安装？' : 'Prefer a local install?',
          para(s.distribution) +
            '<p class="actions">' + link(parentPrefix(lang, 6) + developerPath(lang, 'suite') + '#developer-suite-start', s.install) +
            link(suiteRepository + '/blob/main/docs/npm-preview.md', s.preview) + '</p>',
          'local-package'
        ) +
        section(
          c.evaluation.companionTitle,
          para(c.evaluation.companion) +
            '<p class="actions">' +
            link(inner(7), 'Fundlix Data') +
            link(inner(2), c.evaluation.product) +
            link(inner(5), s.eval) +
            '</p>',
          'companions'
        )
    ];
  }

  return [
    intro(c, i),
    section(
      c.readingTitle,
      cols(
        c.read.map(([title, detail], j) =>
          card(
            title,
            detail,
            '<p>' + link(tech(lang, chapters[j]), c.readingLink) + '</p>',
            tag(isZh ? '工程文章' : 'Engineering article')
          )
        )
      ) +
        '<p class="actions">' +
        link(tech(lang), c.techSite + ' →', 'button') +
        '</p>'
    ) + section(isZh ? '读完文章，试一道题' : 'Read one article, then check one claim',
      '<ol class="protocol">' + readingPilot.map(({ slug, page, anchor, ...labels }) => {
        const [topic, question] = labels[lang];
        return '<li><strong>' + text(topic + (isZh ? '：' : ': ') + question) + '</strong><p>' +
          link(tech(lang, slug), isZh ? '读工程文章' : 'Read the article') + ' · ' +
          link(inner(page) + '#' + anchor, isZh ? '查看对应示例' : 'Check the example') + '</p></li>';
      }).join('') + '</ol>' + para(isZh
        ? '文章保留写作时的版本语境；站点展示可公开复核的例子。合成算例不是实盘收益，访问页面也不代表已经复现。'
        : 'Each article retains its original version context. The linked examples are checkable in public. A synthetic calculation is not a real return, and a page view does not prove completion.'), 'four-article-pilot')
  ];
}

function metadata(lang, i) {
  const c = copy[lang];
  const [, description] = c.headings[i];
  const canonicalUrl = url(lang, i);
  const label = c.pageTitles[i];
  const named = (p, value) => '<meta name="' + p + '" content="' + esc(value) + '">';
  return [
    '<title>' + text(label) + '</title>',
    named('description', description),
    '<link rel="canonical" href="' + esc(canonicalUrl) + '">',
    ...(i === 0 ? ['<link rel="alternate" type="text/plain" href="' + esc(canonicalUrl + overviewName) + '">'] : []),
    ...['en', 'zh', 'x-default'].map(
      (l) =>
        '<link rel="alternate" hreflang="' +
        (l === 'x-default' ? l : localeCode(l)) +
        '" href="' +
        esc(url(l === 'x-default' ? 'en' : l, i)) +
        '">'
    ),
    ...shareMetadata({siteBase: canonical, canonicalUrl, title: label, description, language: c.language, mascotAlt: c.mascot, calculator: i >= toolStart, guide: i > learnIndex && i < toolIndex && tools.some(t => t.lesson === articles[i - learnIndex - 1].slug)})
  ].join('\n');
}

function render(lang, i) {
  if(i===8)return renderDeveloperCenter(lang);
  if(i===9)return renderEngineeringCenter(lang);
  const c = copy[lang];
  const other = lang === 'zh' ? 'en' : 'zh';
  const p = parentPrefix(lang, i);
  const zh = lang === 'zh';
  const tab = j => '<a href="' + esc(local(lang, i, lang, j)) + '"' + (j===8?' id="developers"':'')+
    (i === j ? ' aria-current="page"' : '') + '>' + text(c.labels[j]) + '</a>';
  const userTab = (href, label, page, cls = '', id = '') =>
    '<a href="' + esc(href) + '"' + (cls ? ' class="' + cls + '"' : '') +
    (id ? ' id="' + id + '"' : '') + (i === page ? ' aria-current="page"' : '') + '>' + text(label) + '</a>';
  const technical=[5,6,7].includes(i);
  const techKey={5:'eval',6:'suite',7:'data'}[i];
  const footerRepository = {eval: evalRepository, suite: suiteRepository, data: dataRepository}[techKey] ?? repository;
  const menu = technical
    ? [tab(9), tab(i), userTab(local(lang,i,lang,0),zh?'用户产品':'User products',0),
        userTab(local(lang,i,lang,8)+techKey+'/',zh?'开发文档':'Developer docs',8,'button primary','developers')].join('')
    : [
        userTab(local(lang,i,lang,1), zh ? '财富与人生' : 'Wealth & life', 1, '', 'products'),
        userTab(passUrl(lang), zh ? '数据与记忆' : 'Data & memory', -1),
        tab(learnIndex),
        userTab(i === 2 ? '#' + householdRoute : local(lang,i,lang,2) + '#' + householdRoute,
          zh ? '立即体验' : 'Try now', 2, 'button primary'),
        userTab(local(lang,i,lang,9), zh ? '研发中心' : 'Engineering center', 9, '', 'developers')
      ].join('');
  const [hero, body] = pageContent(lang, i);
  return [
    '<!doctype html>',
    '<html lang="' + esc(c.language) + '"><head>',
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    metadata(lang, i),
    '<script type="module" src="' + p + 'analytics.js"></script>',
    ...(i >= toolStart ? ['<script type="module" src="' + p + 'calculators.js"></script>'] : []),
    ...(i === 2 ? ['<script type="module" src="' + p + 'local-address.js"></script>'] : []),
    '<link rel="icon" type="image/png" href="' + p + 'assets/xiaoling-128.png">',
    '<link rel="stylesheet" href="' + p + 'docs.css">',
    '</head><body><a class="skip" href="#content">' + text(c.skip) + '</a>',
    '<header class="top"><div class="shell head"><a class="brand" href="' +
      esc(local(lang, i, lang, 0)) +
      '"' + (i === 0 ? ' aria-current="page"' : '') + '><img src="' +
      p +
      'assets/fundlix-logo.svg" alt="Fundlix" width="405" height="120"></a>',
    '<label class="menu-toggle"><input type="checkbox" aria-controls="main-nav">' +
      (zh ? '菜单' : 'Menu') + '</label>',
    '<nav class="nav" id="main-nav" data-menu="' + (technical ? 'technical' : 'user') + '" aria-label="' + esc(c.nav) + '">' + menu + '</nav>',
    headerUtilities(lang, local(lang, i, other, i), techKey ?? 'agent') + '</div></header>',
    '<main id="content">' + (i > learnIndex ? '<div class="shell lesson-path">' +
      tab(i >= toolStart ? toolIndex : i === toolIndex ? 0 : learnIndex) + ' / ' + tab(i) + '</div>' : '') + hero + '<div class="shell sections">' +
      ((i === 1 || techKey) ? updateNote(lang, techKey ?? 'agent', {version:true}) : '') + body + '</div></main>',
    '<footer class="foot"><div class="shell"><span>' +
      text(c.footer) +
      '</span><span>' +
      tab(3) + ' · ' + tab(4) + ' · ' +
      link(tech(lang), c.techSite) + ' · ' +
      link(footerRepository, c.github) +
      ([1, 5].includes(i) ? ' · ' + link('https://github.com/hpoenixf', zh ? '维护者' : 'Maintainer') +
        ' · ' + link(footerRepository + '/blob/main/LICENSE', zh ? '代码许可：MIT' : 'Code license: MIT') +
        ' · ' + link(footerRepository + '/issues', zh ? '反馈' : 'Feedback') : '') +
      '</span></div></footer>',
    '</body></html>',
    ''
  ].join('\n');
}

// A public navigation file, not a model instruction or a promise of indexing.
function productIndex() {
  const item = (title, target, note = '') => '- [' + title + '](' + target + ')' + (note ? ': ' + note : '');
  const lines = [
    '# Fundlix',
    '',
    '> An open-source research and household wealth workspace. 开源投资研究与家庭财富规划工作台。',
    '',
    'The browser exercises use synthetic inputs unless marked as dated public disclosures. They are not live quotes or investment recommendations.',
    '浏览器试算采用模拟数据；若是实际披露，会列出文件日期和出处。示例不是实时报价或投资建议。'
  ];
  for (const [lang, c] of Object.entries(copy)) {
    const zh = lang === 'zh';
    lines.push('', zh ? '## 简体中文：从问题开始' : '## English: start with a question', '',
      item(zh ? '试算家庭现金' : 'Calculate your cash buffer', url(lang, 2) + '#' + householdRoute, zh ? '在当前浏览器计算，不上传输入。' : 'Calculated in the browser without uploading inputs.'),
      ...cases[lang].map(([id, title]) => item(title, url(lang, 2) + '#' + id, id === feeRoute
        ? (zh ? '带日期的上交所公开文件，见原文。' : 'Dated Shanghai Stock Exchange filing; see the source document.')
        : (zh ? '免安装、免 Key 的模拟试算。' : 'Synthetic browser exercise; no installation or key.'))),
      '', zh ? '## 简体中文：产品与精选文章' : '## English: product pages and selected reading', '',
      ...navOrder.map(i => item(c.labels[i], url(lang, i), c.headings[i][1])),
      ...developerProducts.map(key=>item('Fundlix '+key+' '+(zh?'开发者文档':'developer docs'),canonical+developerPath(lang,key))),
      item('Fundlix Pass', passUrl(lang), passSummary(lang)),
      item(zh ? '纯文本概览' : 'Plain-text overview', url(lang, 0) + overviewName),
      ...c.read.map(([title], i) => item(title, tech(lang, chapters[i]))));
  }
  lines.push('', '## Source and license / 源码与许可', '',
    item('Fundlix Agent', repository),
    item('Fundlix Pass', passRepository, 'MIT, public npm alpha preview, synthetic-only; not a stable production release.'),
    item('Fundlix Data', dataRepository),
    item('Fundlix Eval', evalRepository),
    item('Fundlix Suite', suiteRepository),
    item('Fundlix DevOps', devopsRepository),
    item('MIT code license / 主仓代码许可', guide('LICENSE'), 'Third-party source documents retain their own terms. 第三方披露材料不适用主仓代码许可。'), '');
  return lines.join('\n');
}

function sitemap() {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...Object.keys(copy).flatMap((lang) =>
      [...slugs,...developerRoutes].map(
        slug =>
          '  <url><loc>' +
          canonical+(lang==='zh'?'zh-CN/':'')+slug +
          '</loc>' +
          ['en', 'zh', 'x-default']
            .map(
              (l) =>
                '<xhtml:link rel="alternate" hreflang="' +
                (l === 'x-default' ? l : localeCode(l)) +
                '" href="' +
                canonical+(l==='zh'?'zh-CN/':'')+slug +
                '"/>'
            )
            .join('') +
          '</url>'
      )
    ),
    // The single public benchmark has a production URL, not translated copies.
    // Keep the downloadable/local operator workbench out of this discovery list.
    '  <url><loc>https://fundlix.net/eval/workbench/comparison.html</loc></url>',
    '</urlset>',
    ''
  ].join('\n');
}

// Preserve the existing public asset allowlist. Assemble the independent ESM
// ledger and the Try-page entry in one asset; no third-party bundling or runtime import.
function tryPageScript() {
  const ledger = readFileSync(new URL('../agent-source/src/finance/cashfloor-core.mjs', import.meta.url), 'utf8');
  const entry = readFileSync(new URL('try-page.mjs', import.meta.url), 'utf8');
  const binding = "import { CASH_FLOOR_MONTHS, cents, money, projectMonthlyBalances } from '../agent-source/src/finance/cashfloor-core.mjs';";
  assert.ok(entry.startsWith(binding + '\n'), 'Try-page entry must import the shared ledger');
  const body = ledger + '\n' + entry.slice(binding.length).trimStart();
  assert.doesNotMatch(body, /^import\s/m, 'The generated Try asset must be standalone');
  return '// Generated by docs-site/build.mjs; edit the source modules.\n' + body;
}
const generated = [['developers/contracts.json', JSON.stringify(validateContracts(), null, 2) + '\n'], ['sitemap.xml', sitemap()], [indexName, productIndex()], ['local-address.js', tryPageScript()]];
for (const lang of Object.keys(copy)) {
  generated.push([path(lang, 0) + overviewName, overview(lang)]);
  for (let i = 0; i < slugs.length; i++)
    generated.push([path(lang, i) + 'index.html', render(lang, i)]);
  for(const key of developerProducts)generated.push([developerPath(lang,key)+'index.html',renderDeveloperCenter(lang,key)]);
}
for (const [name, body] of generated) {
  const file = resolve(root, name);
  if (check) assert.equal(readFileSync(file, 'utf8'), body, 'Generated page drift: ' + name);
  else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
}
console.log(
  generated.length + (check ? ' exact generated outputs verified' : ' static outputs generated')
);
