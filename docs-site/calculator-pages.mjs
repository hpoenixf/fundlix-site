import { investmentTools } from './investment-tools.mjs'
import { calculate } from './public/calculators.js'

// The same defaults and calculation drive the static example and the live controls.
export const tools = [
  {
    slug: 'emergency-fund', lesson: 'cash-calendar', example: 'income-gap-insurance',
    defaults: {reserve:'60000', earmarked:'20000', expense:'9000', months:'6'},
    zh: {
      title: '家庭应急备用金计算器', question: '存款能撑几个月？',
      description: '从存款中扣除已经有用途的钱，再按每月净支出计算能维持几个整月，以及离目标还差多少钱。',
      fields: ['可动用现金总额（元）','其中已预留的金额（元）','每月现金缺口（元，须大于零）','目标月数'],
      results: ['可维持的整月数','还需补足','实际可用','目标备用金'],
      error: '金额请填非负数，最多两位小数。预留金额不能超过现金总额，每月净支出须大于零，目标为 1 至 120 个整月。',
      hint: '每月现金缺口 = 必要生活费 − 仍能收到的稳定收入。此计算器只计算正的现金缺口。如果收入已覆盖支出，就没有固定月度耗尽时点，无需填写任意正数；可看下方现金日历教程，检查单笔账单的到期时间。',
      example: '家里有 6 万元，其中 2 万元要交学费。剩下的 4 万元每月支出 9,000 元，能维持 4 个整月，还剩 4,000 元。要撑满半年，需要 54,000 元，还差 14,000 元。',
      limit: '如果学费已经单独预留，每月支出就别再算一次。这项估算假设支出不变，不能判断某笔账单到期当天现金是否足够。',
      reading: '用现金日历检查账单到期日'
    },
    en: {
      title: 'Emergency fund calculator', question: 'How long will your savings last?',
      description: 'Set aside committed cash, then use monthly net expenses to find how many full months you can cover and how much more you need.',
      fields: ['Cash on hand (CNY)','Already earmarked (CNY)','Monthly cash gap (CNY, above zero)','Target months'],
      results: ['Full months covered','Shortfall','Available cash','Target reserve'],
      error: 'Use nonnegative amounts with up to two decimals. Earmarked cash cannot exceed cash on hand. Net expenses must be positive. Enter 1 to 120 whole months.',
      hint: 'Monthly cash gap = essential expenses − reliable income. This calculator requires a positive gap. If income covers those bills, there is no fixed monthly depletion point; do not invent a positive number. Use the cash-calendar guide below to check bill due dates.',
      example: 'Of ¥60,000 in savings, ¥20,000 is due for tuition. The remaining ¥40,000 covers four full months at ¥9,000 a month, with ¥4,000 left. Six months cost ¥54,000, leaving a ¥14,000 gap.',
      limit: 'Exclude tuition from monthly expenses if you already set it aside. A steady monthly estimate can miss a bill that falls due before payday.',
      reading: 'Check bill dates with a cash calendar'
    }
  },
  {
    slug: 'fund-fees', lesson: 'fund-share-class-costs', example: 'csi300-etf-fees',
    defaults: {principal:'10000', months:'6', charged:'', upfront:'30', rate:'0.20', exitA:'0', exitC:'0'},
    zh: {
      title: '基金 A 类和 C 类费用计算器', question: '持有多久，哪类份额更省钱？',
      description: '输入实际申购费、销售服务费率、赎回费和持有月数，比较同一只基金 A 类与 C 类的估算费用差额。',
      fields: ['估算计费资产（元）','持有月数','C 类计费月数（可选）','A 类申购费（元）','C 类额外年费率（%）','A 类赎回费（元）','C 类赎回费（元）'],
      results: ['估算费用较低的份额','费用相差','A 类费用','C 类费用'],
      error: '资产须大于零，持有期为 1 至 600 个整月，计费月数为 0 至持有月数之间的整数。金额和费率非负，最多两位小数，年费率不超过 100%。',
      hint: '计费月数留空时，按持有期与 12 个月中的较短者估算。请按份额合同调整。C 类服务费按计费资产 × 额外年费率 × 实际计费月数 ÷ 12 估算。年费率 0.20% 请填 0.20。其他费用填实际金额。改变持有期时，请按对应费率档位重填两项赎回费。结果为等号时，两类费用相同。',
      example: '以 1 万元为例，A 类一次付 30 元。C 类每年多收 0.20%，半年约 10 元。若持有 18 个月但只计费 12 个月，C 类服务费约 20 元。如果半年时 C 类还要付 30 元赎回费，半年总费用就变成 40 元。',
      limit: '估算假设 C 类免申购费，两类共同费用相同，计费资产保持不变。实际销售服务费按基金合同逐日计提，净值、折扣和赎回档位都会影响结果。',
      reading: '了解不同持有期限下的 A/C 类成本'
    },
    en: {
      title: 'Class A vs. Class C fund fee calculator', question: 'Which share class costs less?',
      description: 'Compare a one-time purchase fee with an annual service charge. Include redemption fees for your holding period to estimate the cost difference.',
      fields: ['Assumed balance (CNY)','Months held','Months charged on C (optional)','A purchase fee (CNY)','Extra annual C fee (%)','A exit fee (CNY)','C exit fee (CNY)'],
      results: ['Lower estimated cost','Cost difference','Class A fees','Class C fees'],
      error: 'Use a positive balance and 1 to 600 whole months. Billed months must be whole, between zero and months held. Enter nonnegative fees and a rate up to 100%, with at most two decimals.',
      hint: 'Leave billed months blank to use the shorter of the holding period and 12 months. Adjust to your contract. Multiply the balance by the extra annual rate and months charged, then divide by 12. Enter 0.20 for 0.20%. Enter other fees in CNY. Update both exit fees when you change the holding period. An equals sign means the costs match.',
      example: 'On ¥10,000, Class A costs ¥30 up front. An extra 0.20% a year for C costs about ¥10 for six months. If only 12 of 18 months are billed, C costs about ¥20 before exit fees. A ¥30 exit fee on C would bring its six-month total to ¥40.',
      limit: 'This assumes no purchase fee on C, a constant balance and identical shared costs. Actual daily charges depend on the fund prospectus, asset values, discounts and redemption schedule.',
      reading: 'See how the holding period changes fund costs'
    }
  },
  {
    slug: 'fund-overlap', lesson: 'fund-overlap', example: 'fund-holdings-overlap',
    defaults: {left:'AAA 60\nBBB 40',right:'AAA 40\nBBB 60'},
    zh: {
      title: '基金持仓重合度计算器', question: '两只基金买重了多少？',
      description: '粘贴两份证券代码和持仓权重，按共同持仓中较小的权重计算重合度。只填前十大持仓时，可以看到已知的重合下限。',
      fields: ['基金一 · 代码和权重（%）','基金二 · 代码和权重（%）'],
      results: ['已知持仓重合度','共同持仓数','基金一已填权重','基金二已填权重'],
      error: '每行填写一个代码和一个正百分数，最多两位小数。代码请用英文字母或数字，可含点、横线、下划线或冒号。每份清单内代码不能重复，权重合计不得超过 100%。',
      hint: '每行一个代码和权重，例如 600000.SH 3.25。支持空格、逗号或制表符分隔。请使用同一报告日、同一代码格式和占基金净资产的百分比。',
      example: '两只基金都持有 AAA 和 BBB。AAA 的权重分别为 60% 和 40%，重合 40%。BBB 的权重分别为 40% 和 60%，也重合 40%。两项相加，重合度为 80%。',
      reading: '看懂部分持仓的重合下限',
      limit: '只填前十大持仓时，未披露部分也可能重合。工具不会把已填权重放大到 100%。它按代码匹配多头持仓，不能识别同一公司的不同证券，也不衡量收益相关性。'
    },
    en: {
      title: 'Fund holdings overlap calculator', question: 'How much do two funds share?',
      description: 'Paste two lists of tickers and weights to measure portfolio overlap. With only the top holdings, the result is a lower bound on shared exposure.',
      fields: ['Fund 1 · ticker and weight (%)','Fund 2 · ticker and weight (%)'],
      results: ['Known overlap','Shared securities','Fund 1 weight entered','Fund 2 weight entered'],
      error: 'Enter a ticker and positive percentage per line, up to two decimals. Use letters, numbers, dots, hyphens, underscores or colons. Each list needs unique tickers totaling at most 100%.',
      hint: 'One security per line, for example 600000.SH 3.25. Separate with a space, comma or tab. Match reporting dates, ticker formats and percentages of net assets.',
      example: 'Both funds hold AAA and BBB. AAA has weights of 60% and 40%, contributing 40% overlap. BBB has weights of 40% and 60%, contributing another 40%. The total is 80%.',
      reading: 'Interpret incomplete holdings lists',
      limit: 'The rest of a top-ten list may hide more overlap. Entered weights are never scaled to 100%. This matches long holdings by ticker only. It cannot group different securities from one issuer or measure return correlation.'
    }
  },
  {
    slug: 'retirement-gap', lesson: 'retirement-available-principal', example: 'retirement-two-years',
    defaults: {capital:'360000',saving:'3000',years:'10',span:'10',cost:'10000',income:'2000'},
    zh: {
      title: '退休资金缺口计算器', question: '退休后还差多少钱？',
      description: '用现有本金、每月储蓄、预计退休支出和养老金，估算指定退休年限内还差多少钱。可以调整退休时间，比较两种方案。',
      fields: ['现有养老本金（元）','退休前每月储蓄（元）','距退休年数','退休后计划覆盖年数','退休后每月开支（元）','每月养老金等收入（元）'],
      results: ['预计资金缺口','退休时本金','所需本金','每月需动用本金'],
      error: '金额请填非负数，最多两位小数。距退休可填 0 至 100 个整年，覆盖期为 1 至 100 个整年。',
      hint: '如果计划覆盖到同一年龄，晚退休两年时，请把距退休年数加二、覆盖年数减二。只填确实能用于养老的钱。',
      example: '已有 36 万元，每月再存 3,000 元，10 年后共有 72 万元。退休后每月开支 1 万元，养老金 2,000 元，每月需取 8,000 元。覆盖 10 年需要 96 万元，还差 24 万元。',
      limit: '这是固定金额的收支估算，假设退休后收入立即开始，不计收益、通胀、税费和突发支出。缺口为零只表示在所填年限内够用。',
      reading: '判断哪些资产能算作养老本金'
    },
    en: {
      title: 'Retirement savings gap calculator', question: 'Will savings cover your retirement?',
      description: 'Estimate how much more you need after pension income, using current savings, monthly contributions and the number of retirement years you want to cover.',
      fields: ['Current savings (CNY)','Monthly savings (CNY)','Years to retirement','Retirement years to cover','Monthly spending (CNY)','Monthly pension and income (CNY)'],
      results: ['Estimated shortfall','Savings at retirement','Savings needed','Monthly draw'],
      error: 'Use nonnegative amounts with up to two decimals, 0 to 100 whole years before retirement and 1 to 100 whole years of coverage.',
      hint: 'To compare retiring two years later at the same end age, add two years to the saving period and subtract two from the coverage period. Count only savings available for retirement.',
      example: 'Start with ¥360,000 and save ¥3,000 a month for ten years to reach ¥720,000. Spending ¥10,000 a month with a ¥2,000 pension requires ¥8,000 a month from savings. Ten years cost ¥960,000, leaving a ¥240,000 gap.',
      limit: 'This assumes constant cash flows and immediate pension payments. It excludes investment returns, inflation, taxes and unexpected costs. A zero gap covers only the years entered.',
      reading: 'Decide what counts as retirement savings'
    }
  },
  ...investmentTools
]
export function calculatorMarkup(tool, lang, esc) {
  const copy = tool[lang]
  const zh = lang === 'zh'
  const values = calculate(tool.slug, tool.defaults)
  const controls = Object.entries(tool.defaults).map(([key, value], i) => {
    const attrs = `id="calc-${key}" data-field="${key}" autocomplete="off" spellcheck="false"`
    const mode = ['months','charged','years','span'].includes(key) ? 'numeric'
      : key === 'rate' && ['monthly-investment','compound-interest'].includes(tool.slug) ? 'text' : 'decimal'
    const field = tool.slug === 'fund-overlap' || tool.slug === 'xirr'
      ? `<textarea ${attrs} rows="6" maxlength="100000">${esc(value)}</textarea>`
      : `<input ${attrs} type="text" inputmode="${mode}" maxlength="24" value="${esc(value)}">`
    return `<div><label for="calc-${key}">${esc(copy.fields[i])}</label>${field}</div>`
  }).join('')
  return `<section class="money-tool" data-calculator="${tool.slug}" aria-label="${esc(copy.title)}">
    <div><p data-fallback>${zh ? '以下是示例结果。启用 JavaScript 后可修改数字。' : 'Sample results are shown. Enable JavaScript to change the inputs.'}</p>
      <div data-controls hidden><div class="household-fields">${controls}</div>
      <p role="alert" hidden>${esc(copy.error)}</p>
      <button type="button" class="button">${zh ? '恢复示例' : 'Reset example'}</button></div>
      <p class="fine">${zh ? '仅在当前浏览器计算，不上传或保存输入。' : 'Calculated in your browser. Inputs are never uploaded or saved by Fundlix.'}</p></div>
    <div class="tool-summary" role="status" aria-live="polite" aria-atomic="true"><dl>${values.map((v,i) =>
      `<div><dt>${esc(copy.results[i])}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
  </section>
  <p class="tool-hint">${esc(copy.hint)}</p>
  <article class="lesson"><section class="section"><h2>${zh ? '算一遍示例' : 'Worked example'}</h2><p>${esc(copy.example)}</p></section>
  <section class="section"><h2>${zh ? '怎样理解结果？' : 'How to read the result'}</h2><p>${esc(copy.limit)}</p></section></article>`
}
