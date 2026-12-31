export const investmentTools = [
  {
    slug: 'xirr', lesson: 'account-returns',
    defaults: {flows: '2025-01-01 -100\n2025-07-01 -100\n2026-01-01 189'},
    zh: {
      title: 'XIRR 年化收益率计算器', question: '分批买入，我的钱赚了多少？',
      description: '粘贴带日期的投入、收回金额和期末市值，按实际天数计算资金加权年化收益率、区间等效回报和净盈亏。',
      fields: ['日期和现金流（元），每行一笔'], results: ['年化收益率', '区间等效回报', '净盈亏', '间隔天数'],
      hint: '每行用空格、制表符或逗号分隔日期和金额。转入账户填负数，转出填正数。最后加上估值日的账户总额，含账户内现金。金额不要加千位逗号。',
      error: '请用 YYYY-MM-DD 和金额（最多两位小数）。按日合并后应先投入、后收回，至少跨两天。多次变号或超出可显示范围时无法给出可靠结果。',
      example: '年初投 100 元，7 月又投 100 元，次年元旦剩 189 元。虽然亏损只占投入的 5.5%，第二笔钱只参与了 184 天，算出的年化回报为 −7.27%。',
      limit: '按实际天数除以 365 折现。同日金额先相抵，只处理净现金流从负变正一次的情形。区间回报按首尾有效日期换算，短期结果年化后波动很大。', reading: '按日期复算账户收益率'
    },
    en: {
      title: 'XIRR annualized return calculator', question: 'What did my deposits earn?',
      description: 'Paste dated cash flows and the closing balance to calculate the annual money-weighted return, equivalent period return and net gain or loss.',
      fields: ['Date and cash flow (CNY), one per line'], results: ['Annualized return', 'Equivalent period return', 'Net gain or loss', 'Days elapsed'],
      hint: 'Separate each date and amount with spaces, a tab or a comma. Deposits are negative and withdrawals positive. Add closing assets including cash as a final receipt. Omit thousands separators.',
      error: 'Use YYYY-MM-DD and an amount with up to two decimals. Daily net flows must start negative and turn positive once on a later date. Extreme rates may exceed the display range.',
      example: 'Invest ¥100 on January 1 and ¥100 on July 1. Finish with ¥189 next January. The loss is 5.5% of deposits, but the second payment worked for just 184 days. XIRR is −7.27%.',
      limit: 'Discounting uses actual days divided by 365. Same-day flows are netted. Only one change from negative to positive is supported. Very short periods can produce extreme annual rates.', reading: 'Reconcile the return on your account'
    }
  },
  {
    slug: 'monthly-investment', lesson: 'monthly-investment',
    defaults: {monthly:'1000',years:'10',rate:'5'},
    zh: {
      title: '基金定投收益计算器', question: '每月定投 1,000 元，十年后有多少？',
      description: '按每月投入金额、投资年限和假设年收益率试算期末金额，分开查看累计本金与收益，也能模拟负收益。',
      fields: ['每月月底投入（元）','定投年数','假设年收益率（%）'], results: ['预计期末金额','累计投入','预计盈亏','投入次数'],
      hint: '每月底投一次，第一笔从下个月开始产生收益。按 (1 + 年收益率) 的十二次方根减 1 换算月收益率。',
      example: '每月末投入 1,000 元，连续 120 次，本金共 12 万元。假设每年稳定增长 5%，期末约 154,363.16 元，其中约 34,363.16 元为收益。',
      limit: '按固定月收益率模拟，未另扣费税。即使两只基金的累计涨幅一样，涨跌顺序不同也会改变定投结果。',reading: '分清定投本金和收益'
    },
    en: {
      title: 'Monthly investment calculator', question: 'What could monthly deposits grow to?',
      description: 'Model monthly fund contributions and see how much of the final balance comes from deposits and how much comes from gains or losses.',
      fields: ['Month-end contribution (CNY)','Years investing','Assumed annual return (%)'],results: ['Estimated balance','Contributions','Estimated gain or loss','Deposits'],
      hint: 'Each payment arrives at month end. The monthly rate is the twelfth root of one plus the annual return, minus one.',
      example: 'At ¥1,000 a month for 120 months you put in ¥120,000. At a steady 5% annual return, the estimated balance is ¥154,363.16, including ¥34,363.16 of gains.',
      limit: 'The monthly rate stays constant. Fees and taxes are not deducted separately. The order of actual market returns can change the outcome.',reading: 'Separate deposits from investment growth'
    }
  },
  {
    slug:'compound-interest', lesson:'compound-returns', defaults:{principal:'10000',years:'10',rate:'5'},
    zh:{
      title:'复利计算器',question:'一笔本金复投十年能增长多少？',
      description:'输入一笔本金、假设年收益率和年数，计算逐年复投后的本息合计、累计盈亏和总回报率。',
      fields:['初始本金（元）','复投年数','假设年收益率（%）'],results:['期末本息合计','初始本金','累计盈亏','累计回报率'],
      hint:'期末金额 = 本金 × (1 + 年收益率) 的年数次方。每年的收益继续留在账户里。',
      example:'1 万元按 5% 复投，第一年赚 500 元，第二年赚 525 元。十年后约有 16,288.95 元，比按单利计算多 1,288.95 元。',
      limit:'假设每年回报相同，期间没有追加和取出。遇到不同年份的涨跌，不能直接代入算术平均收益率。',reading:'看懂平均收益和复合收益的差别'
    },
    en:{
      title:'Compound interest calculator',question:'How does a lump sum grow?',
      description:'Project a single deposit with annual compounding and separate your initial balance, total gain and cumulative return.',
      fields:['Starting balance (CNY)','Years invested','Assumed annual return (%)'],results:['Ending balance','Initial deposit','Total gain or loss','Cumulative return'],
      hint:'Multiply the initial deposit by one plus the annual rate raised to the number of years. Each year’s gains stay invested.',
      example:'At 5%, ¥10,000 earns ¥500 in year one and ¥525 in year two. After ten years the balance is about ¥16,288.95, or ¥1,288.95 above simple interest.',
      limit:'This assumes a constant return with no other deposits or withdrawals. An arithmetic average of varying yearly returns can misstate growth.',reading:'Compare average and compound returns'
    }
  },
  {
    slug:'financial-independence',lesson:'financial-independence',defaults:{spending:'10000',income:'2000',rate:'4',capital:'1500000'},
    zh:{
      title:'财务自由目标计算器',question:'靠资产覆盖日常开支，需要多少本金？',
      description:'扣除稳定收入后，按自选的首年提取率估算所需资产、当前缺口和现有本金可支持的首年提取额。',
      fields:['每月开支（元）','每月稳定收入（元）','假设首年提取率（%）','可投资本金（元）'],results:['目标本金','尚缺本金','首年开支缺口','现有本金首年可提取'],
      error:'金额请填非负数，首年提取率须大于 0 且不超过 100%，最多两位小数。',
      hint:'先从每月开支中扣除可靠收入，再乘 12，除以首年提取率。4% 请填 4。自住房若不准备变现，不计入可投资本金。',
      example:'月支出 1 万元，稳定收入 2,000 元，全年需补 96,000 元。假设首年提取 4%，目标为 240 万元。已有 150 万元，尚差 90 万元。',
      limit:'提取率是情景假设，4% 仅用于演示。这里没有模拟后续通胀、税费、市场波动和寿命，也不能据此决定何时离职。',reading:'把首年提取率从 4% 改成 3% 看看'
    },
    en:{
      title:'Financial independence calculator',question:'What portfolio could fund your spending?',
      description:'Estimate a portfolio target from spending, reliable income and a first-year withdrawal rate. Compare it with investable savings.',
      fields:['Monthly spending (CNY)','Reliable monthly income (CNY)','First-year withdrawal rate (%)','Investable savings (CNY)'],results:['Portfolio target','Savings gap','First-year spending gap','First withdrawal from savings'],
      error:'Use nonnegative amounts and a rate above zero and at most 100%, with up to two decimals.',
      hint:'Subtract reliable income from monthly spending, multiply the gap by 12 and divide by the assumed withdrawal rate. Enter 4 for 4%. Exclude assets you cannot spend.',
      example:'Spending ¥10,000 a month with ¥2,000 of reliable income leaves ¥96,000 to fund each year. At 4% the target is ¥2.4 million. Savings of ¥1.5 million leave a ¥900,000 gap.',
      limit:'The rate is an assumption. The 4% example gives no assurance of sustainability. Inflation, tax, market risk and longevity all affect how long savings last.',reading:'Compare 4% and 3% withdrawal assumptions'
    }
  },
  {
    slug:'drawdown-recovery',lesson:'drawdown-recovery',defaults:{peak:'10000',loss:'30'},
    zh:{
      title:'基金亏损回本计算器',question:'跌了 30%，要涨多少才能回本？',
      description:'输入下跌前金额和跌幅，计算剩余市值、亏损金额及从当前低点回到原值所需的涨幅。',
      fields:['下跌前金额（元）','跌幅（%）'],results:['回到原值所需涨幅','剩余市值','已跌金额','原值'],
      error:'金额请填正数，跌幅请填 0 至 99.99 之间的正数或零，最多两位小数。跌至零无法靠百分比上涨回本。',
      hint:'跌幅 30% 请填 30。所需涨幅 = 跌幅 ÷ (1 − 跌幅)。如用历史峰值作起点，结果表示回到峰值。',
      example:'1 万元跌到 7,000 元，少了 3,000 元。从 7,000 元涨回去需要上涨约 42.86%。若只涨 30%，账户只有 9,100 元。',
      limit:'假设中间没有追加、卖出和现金分红。回到峰值和回到个人买入成本可能相差很远。这个比例无法预测回本时间。',reading:'为什么同样涨跌 30% 还会亏钱？'
    },
    en:{
      title:'Drawdown recovery calculator',question:'What gain offsets a 30% loss?',
      description:'Find the percentage gain required to recover a loss, along with the remaining value and amount lost from a starting balance.',
      fields:['Starting value (CNY)','Decline (%)'],results:['Gain needed to recover','Remaining value','Amount lost','Starting value'],
      error:'Use a positive starting value and a decline of 0 to 99.99 with at most two decimals. A total loss has no finite recovery rate.',
      hint:'Enter 30 for a 30% loss. Divide the decline by the fraction that remains. Starting from a previous peak measures recovery to that peak.',
      example:'A fall from ¥10,000 to ¥7,000 costs ¥3,000. Regaining that amount takes about 42.86%. A 30% rally only takes you to ¥9,100.',
      limit:'Assume no purchases, sales or cash distributions. Recovering a peak may differ from recovering your cost. This calculation cannot predict a recovery date.',reading:'Why equal losses and gains leave a shortfall'
    }
  }
]
for (const tool of investmentTools.filter(t => ['monthly-investment', 'compound-interest'].includes(t.slug))) {
  tool.zh.error = '金额须为正数，期限为 1 至 100 个整年，年收益率为 −99% 至 100%。金额和收益率最多两位小数，过大的结果无法显示。'
  tool.en.error = 'Use a positive amount, 1 to 100 whole years and an annual rate from −99% to 100%. Use up to two decimals. Very large projections may exceed the display range.'
}
