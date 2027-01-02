import { calculatorLessons } from './calculator-lessons.mjs'

// Each translation starts with [topic, headline, standfirst], then [heading, ...paragraphs].
export const articles = [
  ...calculatorLessons,
  {
    slug: 'compound-returns',
    nextSlug: 'account-returns',
    references: [
      {url: 'https://github.com/hpoenixf/fundlix/issues/1034', zh: 'Fundlix #1034 · 投教算例', en: 'Fundlix #1034 · Educational examples'},
      {url: 'https://github.com/hpoenixf/fundlix/pull/1035', zh: 'Fundlix #1035 · 本地计算与回归测试', en: 'Fundlix #1035 · Local calculation and regression tests'}
    ],
    source: 'https://www.csrc.gov.cn/tianjin/c105377/c7bbc987b3f8c43a997f7f6f0c9bf2ae5/content.shtml',
    zh: [
      ['Fundlix · 金融知识', '平均每年赚 5%，两年后怎么亏了 10%？', '拿同一笔 100 元算两遍，看看算术平均、几何平均和波动率分别告诉你什么。'],
      ['赚了 50 元，怎么会亏掉 60 元？',
       '先看两份虚构的年报。都从 100 元开始，分红计入回报，中途没有存取款，暂不计税费。',
       '甲每年涨 5%。第一年末有 105 元，第二年连那 5 元也一起赚钱，最后有 110.25 元。',
       '乙先涨 50%，再跌 40%。第一年末有 150 元。第二年跌掉的是 150 元的四成，也就是 60 元。账户只剩 90 元，两年累计收益率为 90 ÷ 100 − 1 = −10%。'],
      ['报表上的 5% 和账户里的 90 元都对',
       '把乙的两个年份等权看待，算术平均是 (50% − 40%) ÷ 2 = 5%。如果你从这两张年报中随机抽一张，这个数回答了抽到的收益率平均是多少。',
       '换个问题。每年按同一个比例变化，两年后恰好剩 90 元，每年得跌多少？先把收益率换成每 1 元到年底剩下的钱，再求这两个增长倍数的几何平均。',
       '√(1.50 × 0.60) ≈ 0.948683。减去 1，复合年收益率约为 −5.13%。倒过来验算，100 × 0.948683² ≈ 90。'],
      ['波动率 45% 从哪来？',
       '乙的两次收益离平均值分别有 +45 和 −45 个百分点。直接相加会抵消。把这两年当作完整总体，先平方、取平均、再开方，得到年度收益率的总体标准差 √[(0.45² + (−0.45)²) ÷ 2] = 45%。甲为 0。',
       '这里还有个巧合背后的算式。乙的增长倍数是 1.05 加减 0.45。两数相乘等于 1.05² − 0.45²。相同的算术平均下，乙比甲少的 20.25 元，正好是 100 × 0.45²。这条等式只用了两期，不能直接套到多年。'],
      ['把涨跌顺序换一下',
       '先跌后涨，100 → 60 → 90，终点相同。现在把条件改一点，第一年末再存 100 元。先涨后跌是 (150 + 100) × 0.60 = 150 元，先跌后涨却是 (60 + 100) × 1.50 = 240 元。新钱只经历了第二年。',
       '下次看到“平均年收益”，先问用的是哪种平均，再看中途有没有进出资金。45% 描述的是这两年的分散程度，无法据此推断明年亏钱的概率。'],
      ['两个资产，每年恢复等权会怎样？',
       '用 100 元各买 50 元的两种虚构资产。A 先涨 50% 后跌 40%；B 刚好反过来。第一年后两份资产分别剩 75 和 30 元。一直持有，两年末两份各剩 45 元，合计 90 元。',
       '如果第一年末把 105 元重新各分 52.5 元，第二年末分别得到 31.5 和 78.75 元，合计 110.25 元。若两资产每次同步涨跌，则调不调仓都是 90 元。再换成 A 连续两年涨 50%、B 连续两年跌 40%，持有到期为 130.50 元，恢复等权只有 110.25 元。再平衡通过改动后续风险暴露改变结果，不能保证增加回报。这些计算均忽略交易费税。'],
      ['自己用表格复算',
       '在 B2 和 B3 输入 50% 和 −40%（键入时用半角减号）。分别试试 =AVERAGE(B2:B3)、=GEOMEAN(1+B2,1+B3)-1 和 =STDEV.P(B2:B3)。设为百分比后应看到 5%、约 −5.13% 和 45%。若用 STDEV.S，分母换成 2 − 1，结果约为 63.64%。']
    ],
    en: [
      ['Fundlix · Finance', 'How can a 5% average return leave you down 10%?', 'Follow the same 100 through two years to separate the arithmetic mean, geometric mean and volatility.'],
      ['A gain of 50 and a loss of 60', 'Start two fictional accounts at 100. Include dividends, ignore taxes and fees and leave the money untouched. A earns 5% twice, going from 100 to 105 to 110.25.',
       'B gains 50% and then loses 40%. That loss applies to 150, so it costs 60. You have 90 left. The cumulative return is 90 ÷ 100 − 1 = −10%.'],
      ['Two questions about the same account', 'Pick one of B’s annual reports at random with equal odds. The arithmetic mean of the returns is (50% − 40%) ÷ 2 = 5%.',
       'What constant rate would take 100 to 90 in two years? Take the geometric mean of the growth factors. √(1.50 × 0.60) ≈ 0.948683. Subtract 1 for a compound annual return of about −5.13%. Check it with 100 × 0.948683² ≈ 90.'],
      ['Why volatility is 45%', 'The annual returns lie 45 percentage points above and below the mean. Treat the two years as the whole population. Squaring prevents cancellation. The population standard deviation is √[(0.45² + (−0.45)²) ÷ 2] = 45%. A’s is zero.',
       'Multiply B’s factors as (1.05 + 0.45) × (1.05 − 0.45). The result is 1.05² − 0.45². That explains the entire gap of 100 × 0.45² = 20.25 in this two-period example. It gives no probability of a loss next year.'],
      ['Reverse the years', 'With no deposits, 100 → 60 → 90 ends in the same place. Add 100 at the end of year one. A gain first leaves (150 + 100) × 0.60 = 150. A loss first leaves (60 + 100) × 1.50 = 240. The deposit experiences only the second return.'],
      ['What if we restore equal weights between periods?',
       'Split 100 into 50 each in two fictional assets. A rises 50% then falls 40%; B experiences the reverse. The first year leaves 75 and 30. Holding both until the end leaves 45 each, totaling 90.',
       'Reset the weights to 52.5 each at the end of year one. The next year ends at 31.5 and 78.75, totaling 110.25. If the two assets move together along the same +50%, −40% path, both strategies end at 90. If A instead gains 50% twice and B loses 40% twice, holding ends at 130.50 while equal-weight rebalancing ends at 110.25. Rebalancing changes later exposures and does not guarantee higher returns. Fees and taxes are ignored.'],
      ['Check in a spreadsheet', 'Enter 50% and -40% in B2 and B3. Try =AVERAGE(B2:B3), =GEOMEAN(1+B2,1+B3)-1 and =STDEV.P(B2:B3). Expect 5%, about −5.13% and 45%. STDEV.S divides by 2 − 1 instead of 2, giving about 63.64%.']
    ]
  },
  {
    slug: 'account-returns',
    nextSlug: 'kelly-growth',
    references: [
      {url: 'https://www.gipsstandards.org/qadatabase/4805/', zh: 'CFA Institute GIPS · 客户报告中的收益率', en: 'CFA Institute GIPS · Returns in client reporting'},
      {url: 'https://support.microsoft.com/en-gb/excel/functions/xirr-function?nochrome=true', zh: 'Microsoft Excel · XIRR 函数', en: 'Microsoft Excel · XIRR function'},
      {url: 'https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/docs/account-returns.md', zh: 'Fundlix v2.3.0 · 离线账户收益试算及合成样例', en: 'Fundlix v2.3.0 · Offline account-return calculation and synthetic example'}
    ],
    zh: [
      ['Fundlix · 金融知识', '组合跌了 1%，为什么我的资金年化亏了 7%？', '把同一笔追加投资放进两种涨跌顺序，分清组合收益率和个人资金收益率。'],
      ['一年下来，三个不同的数字',
       '假设你在年初拿 100 元投资。7 月 1 日，账户涨到了 110 元，你又追加了 100 元。次年 1 月 1 日，账户只剩 189 元。你一共投了 200 元，亏了 11 元。',
       '三个数字都可能出现在收益报告上：组合全年收益率 −1%，个人资金年化收益率约 −7.27%，亏损占累计投入的比例 −5.5%。它们都可以算对，却回答了不同的问题。',
       '以下都是虚构账户，以人民币计价，假设资产估值包含账户内留存的现金及收益，暂不考虑交易费用、税费及其他现金流。'],
      ['组合本身表现怎么样？',
       '先把追加投资当成两个投资阶段之间的分界线。第一阶段，100 元变为 110 元，涨了 10%。追加 100 元后，账户值 210 元；追加并不是投资收益。第二阶段，210 元变为 189 元，跌了 10%。',
       '先涨 10% 再跌 10%，两段的增长倍数连乘：1.10 × 0.90 − 1 = −1%。这就是时间加权收益率（TWR）的基本思路。每当资金进出账户，就把投资过程分段，再连接各段的增长倍数。它有助于比较组合表现，尽量排除外部存取资金的影响。',
       '但别忘了，第二阶段你投入的钱更多。'],
      ['我的钱究竟表现怎么样？',
       '第一笔钱投资了一整年，第二笔只投资了 184 天。从投资者角度看，三笔带日期的金额依次是 2025-01-01：−100 元；2025-07-01：−100 元；2026-01-01：+189 元。最后的 189 元只是期末估值，不代表实际卖出了资产。',
       '寻找同一个年化收益率 r，使这些不同日期的现金流折现后净额为零：−100 − 100 ÷ (1+r)^(181/365) + 189 ÷ (1+r) = 0。这里 181 天是第一笔至第二笔的间隔，按实际天数除以 365 折现；计算结果约为 −7.27%。',
       '这是按实际日期计算的一种资金加权收益率（XIRR）。它关注投入金额与进入账户的时间。如果直接拿亏损 11 元除以累计投入 200 元，会得到 −5.5%；这个比例没有考虑第二笔钱的投资时间，因此不是上述两个收益率中的任何一个。'],
      ['如果把涨跌顺序交换呢？',
       '保持两笔投入金额、日期不变，只改变涨跌顺序。原方案：100 → 110 → 210（追加后）→ 189；交换顺序：100 → 90 → 190（追加后）→ 209。',
       '两种组合的 TWR 都是 −1%。原方案个人资金年化 XIRR 约 −7.27%，交换顺序后约 +6.01%。如果整个过程中没有追加资金，两种情况期末都只剩 99 元。',
       '这不意味着能够提前预测哪个时点好，也不证明应该采用某种买入策略。评价组合表现与评价个人资金表现并不一定是同一件事。'],
      ['为什么一份账单还不一定够？',
       '假设你知道年初的 100 元、年中追加的 100 元和期末的 189 元，却找不到追加前账户的估值。此时仍能算出上述 XIRR，但无法直接得到准确的 TWR，因为缺少重建两个投资阶段所需的估值。',
       '账户边界也很重要。银行卡转入证券账户，对后者是外部资金流入；用证券账户里已有的现金购买基金，只是内部资产变化，不是再次投入。多次改变现金流方向时，内部收益率可能不唯一，也不应盲信表格返回的单个数值。'],
      ['用表格自己算一次',
       '在支持 XIRR 的电子表格中，A2 至 A4 输入日期 2025-01-01、2025-07-01、2026-01-01；B2 至 B4 输入 -100、-100、189。输入 =XIRR(B2:B4,A2:A4) 并设为百分比，结果应约为 −7.27%。只将 B4 改成 209，应得到约 +6.01%。',
       '想核对 Fundlix v2.3.0 的公开离线计算，可在该版本源码中安装锁定依赖后，从仓库根目录执行 node src/finance/planning/account-returns-cli.mts --example。输出包含日期现金流与各段资产；缺少中间估值时不会凭空补出 TWR，多次变号也不会任取一个年化率。这个例子不调用模型、不连接真实账户，不是线上功能验证或收益预测。',
       '下次比较平台显示的投资收益率，先看计算方法、账户范围和统计期间，再比较数字。']
    ],
    en: [
      ['Fundlix · Finance', 'My portfolio fell 1%. Why was my annualized loss 7%?', 'Place the same contribution into two sequences of returns to distinguish portfolio performance from your own investment return.'],
      ['Three different numbers for the same year',
       'Imagine investing CNY 100 at the beginning of the year. On July 1 the account is worth CNY 110, and you add another CNY 100. On the following January 1 the account holds CNY 189. You contributed CNY 200 and lost CNY 11.',
       'Three numbers might appear in a report: a portfolio return of −1%, an annualized personal return of about −7.27%, and a loss relative to cumulative contributions of −5.5%. All three can be correct; they answer different questions.',
       'These fictional accounts use CNY and assume the valuations include cash and earnings retained in the account. We exclude fees, taxes and any other cash flows.'],
      ['How did the portfolio perform?',
       'Treat the additional contribution as a boundary between two investment periods. First, 100 becomes 110, a gain of 10%. Adding 100 brings the account to 210, but is not an investment gain. Next, 210 becomes 189, a loss of 10%.',
       'Link the two growth factors: 1.10 × 0.90 − 1 = −1%. This is the basic idea behind the time-weighted return (TWR). Divide the investment history at external cash flows and link the growth factors. It helps compare portfolio performance while reducing the influence of contributions and withdrawals.',
       'But there was more of your money invested in the second period.'],
      ['How did my money perform?',
       'Your first contribution was invested for a full year; the second for only 184 days. From your perspective, the three dated amounts are 2025-01-01: −100; 2025-07-01: −100; 2026-01-01: +189. The final amount is a valuation, not an actual sale.',
       'Find a single annualized return r that makes the present value of the dated cash flows equal to zero: −100 − 100 ÷ (1+r)^(181/365) + 189 ÷ (1+r) = 0. Here 181 days is the interval between the two contributions; discount using actual days divided by 365. The result is about −7.27%.',
       'This is a form of money-weighted return based on actual cash flow dates, commonly calculated with XIRR. It reflects both the size and timing of contributions. Dividing the loss of 11 by cumulative contributions of 200 gives −5.5%, but ignores the shorter holding period of the second contribution. It is neither of the returns calculated above.'],
      ['What if we reverse the order of returns?',
       'Keep contribution amounts and dates unchanged. Original sequence: 100 → 110 → 210 (after contribution) → 189. Reversed sequence: 100 → 90 → 190 (after contribution) → 209.',
       'Both portfolios have a TWR of −1%. The original sequence has annualized personal XIRR of about −7.27%; the reversed sequence has about +6.01%. Without the second contribution, both would end with 99.',
       'This does not mean we can predict the better entry point or that any particular buying strategy is advisable. Measuring portfolio performance is not necessarily the same as measuring your own invested money.'],
      ['Why might one account statement be insufficient?',
       'Suppose you know the initial 100, the second contribution of 100 and the final value of 189, but not the account value immediately before that contribution. You can still calculate the XIRR above, but lack the valuation needed to calculate an exact TWR directly.',
       'Account boundaries matter. Transferring money from a bank to a brokerage account is an external inflow for the brokerage account. Buying a fund with cash already inside the brokerage account is an internal asset exchange, not an additional contribution. With multiple changes in cash flow direction, the internal rate of return may not be unique; do not blindly trust a single spreadsheet result.'],
      ['Reproduce the numbers in a spreadsheet',
       'In a spreadsheet supporting XIRR, enter 2025-01-01, 2025-07-01 and 2026-01-01 in A2:A4. Enter -100, -100 and 189 in B2:B4. Enter =XIRR(B2:B4,A2:A4) and format as a percentage. Expect about −7.27%. Change only B4 to 209 and expect about +6.01%.',
       'To check the published Fundlix v2.3.0 offline calculation, install its locked dependencies and run node src/finance/planning/account-returns-cli.mts --example from the source root. The result includes dated cash flows and segment valuations. It does not invent a TWR when an intermediate valuation is missing, or choose an arbitrary annualized rate after multiple sign changes. This example uses no model or real account; it is not proof of a live deployment or a return forecast.',
       'Next time you compare investment returns across platforms, check the calculation method, account scope and measurement period before comparing the numbers.']
    ]
  },
  {
    slug: 'cash-calendar',
    zh: [
      ['Fundlix · 财富与人生', '手里有六个月生活费，能安心休息半年吗？', '把学费和第一笔工资放回日历，看看账户第一次不够用是哪一天。'],
      ['六万元除以一万元', '假设你准备停工半年。1 月 1 日有 6 万元活期，每月 5 日要付 1 万元生活费，期间没有其他收入。按这张清单，6 月 5 日刚好花完。',
       '家人提醒，3 月 1 日还要交 1.2 万元学费。这笔钱没算在每月的 1 万里。要是原先已经把学费留在另一个账户，就别再从这 6 万里扣一次。'],
      ['第一次付不起的是哪一笔？', '1 月、2 月各花 1 万，剩 4 万。3 月先交学费再付生活费，剩 1.8 万。4 月付完还剩 8000 元。到 5 月 5 日，第一次差了 2000 元。',
       '半年总缺口是 1.2 万元。这个数告诉你总共缺多少，却没告诉你最迟哪天要有第一笔钱。'],
      ['只改工资到账日', '假设有 1.2 万元尾款，4 月 30 日到账，刚好够付完 5 月和 6 月。改成 5 月 10 日到账，半年收支完全相同，5 月 5 日依旧差 2000 元。',
       '再往后看一天。7 月 1 日复工，首薪 7 月 31 日才发，7 月 5 日又有一笔 1 万元。把计划画到第一次发薪日，才看得见这段空档。'],
      ['在纸上试一次', '写下日期、确定到账、必须支付、支付后余额四列，按实际先后顺序逐笔累加。把尚未确定的收入往后挪一个月，圈出第一个负数。上面是虚构家庭的现金日历，每个家庭的必要支出和收入确定性都不同。']
    ],
    en: [
      ['Fundlix · Wealth & life', 'Will six months of savings cover a six-month break?', 'Put tuition and payday on a calendar to find the first bill that cannot be paid.'],
      ['Divide 60,000 by 10,000', 'A fictional household starts January with 60,000 in cash. Living costs of 10,000 fall due on the fifth of each month. Without income the balance reaches zero on June 5.',
       'Tuition of 12,000 is due March 1, outside the monthly budget. If a separate account already covers it, avoid counting it twice.'],
      ['Which payment falls short first?', 'January and February leave 40,000. After tuition and March expenses there is 18,000 left. April leaves 8,000. On May 5 the household is short by 2,000. The six-month shortfall of 12,000 hides that earlier deadline.'],
      ['Move just one payday', 'A final payment of 12,000 on April 30 covers May and June. Move it to May 10 and the six-month total stays identical, yet the May 5 bill is still short by 2,000.',
       'Return to work July 1 and get paid July 31. Another 10,000 falls due July 5. Extend the calendar through the first paycheck to see that gap.'],
      ['Try it on paper', 'List the date, confirmed inflows, essential payments and running balance in payment order. Delay uncertain income by a month. Circle the first negative balance and the bill that causes it.']
    ]
  },
  {
    slug: 'statement-integrity',
    source: 'https://csrc.nist.gov/pubs/fips/186-5/final',
    zh: [
      ['Pass · 密码学与隐私', '两份账单的哈希值一样，能证明什么？', '一杯 18 元的咖啡，牵出三个问题。文件变了吗？谁发的？谁能看？'],
      ['同一杯咖啡，两份文件', '假设你导出一份模拟账单，只有一行“周二，咖啡，18.00”。再次导出时软件把金额写成“18.0”。账面金额相同，文件字节已经变了。即便只多一个换行，整份文件的 SHA-256 摘要通常也会变。',
       '哈希函数把一段数据映射成固定长度的摘要。用同一种算法对照一份可信原件的摘要，相同的结果是字节一致的有力证据。摘要不同，只能确定输入不同，具体差在哪还要看内容。'],
      ['反过来，两行一样就是重复扣款吗？', '你和同事各点一杯，分两次付款。若导出只有日期、商户和金额，两行会一模一样。即使逐行摘要相同，也可能有两笔真实交易。先核对交易流水号、账户和来源，再判断能否合并。'],
      ['文件和摘要来自同一封邮件', '如果你还不确定发件人是谁，附件与邮件中的摘要吻合，只说明两者对得上。若账单带数字签名，可以用已核实属于出具方的公钥验签，检查签名覆盖的内容有没有改变。签名有效也不能证明这杯咖啡是你买的。'],
      ['谁能读到这杯咖啡？', '给明文账单附上摘要或签名，收件人仍能直接读到消费记录。保密需要加密，并确认谁持有解密所需的密钥。已经解密并导出的副本还要单独管理。',
       '这是理解 Pass 数据与记忆场景的模拟例子。Pass 目前处于早期预览，练习请用虚构记录。文中的签名与加密用于说明概念，不代表产品已经提供这些功能。']
    ],
    en: [
      ['Pass · Cryptography & privacy', 'What do matching statement hashes prove?', 'A coffee costing 18 raises three questions. Did the file change? Who sent it? Who can read it?'],
      ['One coffee, two files', 'Export a fictional row reading “Tuesday, Coffee, 18.00”. Another export prints “18.0”. The amount is identical but the bytes changed. Even a trailing newline will usually change the SHA-256 digest.',
       'A hash function maps data to a fixed-length digest. Using the same algorithm, a match against a trusted original digest is strong evidence of identical bytes. A mismatch tells you the inputs differ. You still have to look for the reason.'],
      ['Can identical rows be different purchases?', 'Buy two coffees in separate payments. An export containing only date, merchant and amount may show identical rows with identical hashes. Check transaction IDs, account and source before merging records.'],
      ['The digest came in the same email', 'If the sender is unknown, matching the attached file to the supplied digest only shows agreement. For a signed statement, verify the signature with a public key you have independently tied to the issuer. This checks the signed content and its origin. It cannot prove you bought the coffee.'],
      ['Who can read the statement?', 'A digest or signature leaves plaintext readable. Confidentiality requires encryption and control over decryption keys. Decrypted exports need their own protection.',
       'Pass is an early preview. Use fictional records only. Signing and encryption illustrate concepts here and do not describe shipped features.']
    ]
  },
  {
    slug: 'kelly-growth',
    nextSlug: 'compound-returns',
    references: [
      {url: 'https://doi.org/10.1002/j.1538-7305.1956.tb03809.x', zh: 'Kelly（1956）· 信息率的一种新解释', en: 'Kelly (1956) · A New Interpretation of Information Rate'},
      {url: 'https://github.com/hpoenixf/fundlix/pull/1035', zh: 'Fundlix #1035 · 确定性收益数学课程与测试', en: 'Fundlix #1035 · Deterministic return-math lesson and tests'}
    ],
    zh: [
      ['Fundlix · 金融知识', '胜率 60%，为什么投入越多反而可能剩得越少？', '用同一条十期模拟路径比较三种投入比例，理解期望收益、长期复合增长与凯利公式的适用边界。'],
      ['一个每期都重新计算的数学实验',
       '假设有 100 元，每一期独立产生两个结果：有 60% 的概率，投入的部分翻倍；另外 40% 的概率，投入的部分损失殆尽。其余资金不变。每期都按当时总资金的同一比例 f 投入，不借钱、不增加本金，也不扣费税。这是人为设定的二元模型，概率并非来自市场数据。',
       '若 f = 20%，第一期成功便从 100 元变成 120 元；若下一期失败，则剩下 96 元。每次投入的金额都会随账户余额变化。若 f = 50%，同样的两期结果为 100 → 150 → 75。'],
      ['赢了六次，为什么 50% 的方案还亏钱？',
       '固定一条十期路径，恰好六次成功、四次失败。由于没有外部现金流且每期都按当前余额的同一比例计算，终值为 100 × (1 + f)⁶ × (1 − f)⁴，成功与失败的排列顺序不影响这条路径的终值。',
       '投入比例 20% 时，终值约为 122.31 元；50% 时约为 71.19 元；100% 时，只要出现一次失败，账户就归零。如第一期就失败，后九期再成功也无法恢复。这三个结果对应同一组成功次数和失败次数，并非各自的期望终值。'],
      ['我们究竟在优化什么？',
       '单期资金增长倍数的算术期望是 0.6 × (1 + f) + 0.4 × (1 − f) = 1 + 0.2f。在这个假设模型里，单期平均增长倍数随 f 增大，十期的期望终值也随之上升。但全仓时，十期内至少一次失败的概率为 1 − 0.6¹⁰，约为 99.40%。极少数一直成功的路径会把平均终值抬高。',
       '换一种目标，观察多期复合增长。对每一期的资金增长倍数取自然对数，连乘就变成求和。这个模型中的单期期望对数增长为 g(f) = 0.6 ln(1 + f) + 0.4 ln(1 − f)。凯利准则在给定假设下最大化的是这个量。',
       '如果用 p 代替 0.6，内部最优点满足 p/(1 + f) − (1 − p)/(1 − f) = 0，得到 f = 2p − 1。在只允许 0 到 100% 且不借钱的情况下，边界也要纳入，写成 max(0, 2p − 1)。这里的 20% 是数学模型内的结果，不是实际资产的建议仓位。'],
      ['只把概率改成 55%',
       '其余假设完全不变时，模型内的最优比例从 20% 降为 10%。如果无法可靠确定成功概率或盈亏分布，最优比例也无法由这个公式推出。例如，股票历史上涨天数占比可能是 60%，但涨跌幅度、相关性、交易成本和未来分布都与这个二元实验不同。单独给出 45% 的历史波动率，更无法推出 p。',
       '在真实的财富规划中，还需要考虑家庭现金支出、负债、投资期限和风险承受能力。这个数学目标并未替你处理这些约束。'],
      ['用 Fundlix 复算，再改变一个条件',
       '在包含 #1035 的 Fundlix 版本中，可以在普通研究对话中输入：“用合成数据、100 元本金、独立等额输赢、成功概率 60%，固定六胜四负，比较 20%、50%、100% 的路径终值；不要联网，不推荐实际仓位。”随后追问：“把概率改成 55%，模型内的结果有什么变化？”',
       '源代码通过本地 learn_return_math 计算器复算显式输入，研究对话负责组织解释。测试覆盖上述数值、全损边界及缺少分布的情形。公开测试使用模拟对话网关；本文没有重新调用真实模型，也不声称线上实例已经升级。']
    ],
    en: [
      ['Fundlix · Finance', 'With a 60% success probability, why can allocating more leave you with less?', 'Compare three allocations on the same ten-period synthetic path to understand expected returns, compound growth and the limits of the Kelly criterion.'],
      ['A mathematical experiment with a changing balance',
       'Start with 100. Each independent period has two possible outcomes. With probability 60%, the allocated amount doubles; with probability 40%, it is lost entirely. The rest stays unchanged. Each period uses the same fraction f of the current balance, with no borrowing, additional capital, fees or taxes. These probabilities are stipulated, not estimated from markets.',
       'At f = 20%, a success takes 100 to 120; a subsequent failure leaves 96. At f = 50%, the same outcomes take 100 to 150 to 75. The amount allocated changes with the balance.'],
      ['Six successes can still leave a loss',
       'Fix a ten-period path containing six successes and four failures. With no external cash flows and a constant fraction, terminal wealth is 100 × (1 + f)⁶ × (1 − f)⁴, regardless of their order.',
       'At 20% the balance ends near 122.31; at 50% near 71.19; at 100% any failure reduces it to zero. If the first period fails, subsequent successes cannot restore capital. These are three results for the same specified outcome counts, not expected terminal values.'],
      ['Which objective are we optimizing?',
       'The arithmetic expectation of the one-period wealth multiplier is 0.6 × (1 + f) + 0.4 × (1 − f) = 1 + 0.2f. Under the stated independent model, both that expectation and expected ten-period terminal wealth increase with f. At a full allocation, however, the probability of at least one failure in ten periods is 1 − 0.6¹⁰, about 99.40%. Rare all-success paths raise the arithmetic average.',
       'To study compounding, take the natural logarithm of each wealth multiplier. Products become sums. Expected one-period log growth is g(f) = 0.6 ln(1 + f) + 0.4 ln(1 − f). The Kelly criterion maximizes this quantity under its assumptions.',
       'Replacing 0.6 with p, an interior optimum satisfies p/(1 + f) − (1 − p)/(1 − f) = 0, giving f = 2p − 1. Constrain the fraction to 0 through 100%, with no borrowing, for max(0, 2p − 1). The 20% result is specific to the stipulated model and is not an actual investment allocation.'],
      ['Change only the probability to 55%',
       'Holding the other assumptions fixed, the model optimum falls from 20% to 10%. If the probability or payoff distribution is unknown, the formula cannot identify an allocation. Historical up-days of a stock need not have equal gains and losses, independent outcomes or a stable future distribution. Volatility of 45% alone also cannot identify p.',
       'Real wealth planning must consider household spending, debts, time horizon and risk tolerance. This mathematical objective does not settle those constraints.'],
      ['Recalculate with Fundlix and change one condition',
       'In a Fundlix version containing #1035, ask in ordinary research chat: “Use synthetic data, initial capital 100, independent even-money outcomes, 60% success probability and a specified six successes and four failures. Compare terminal values at 20%, 50% and 100%. Do not use the network or recommend a real allocation.” Then ask what changes at 55%.',
       'The local learn_return_math calculator recomputes explicit inputs and the research dialogue organizes the explanation. Tests cover the values, the zero-capital boundary and missing distributions. The public dialogue test uses a scripted gateway; this article does not rerun a real model or establish that an online instance has been upgraded.']
    ]
  },
  {
    slug: 'retirement-sequence',
    nextSlug: 'cash-calendar',
    references: [
      {url: 'https://www.dol.gov/sites/dolgov/files/EBSA/about-ebsa/about-us/erisa-advisory-council/2015-model-notices-and-disclosures-for-pension-risk-transfers-pfau-08-18.pdf', zh: '美国劳工部 ERISA 咨询委员会 · Wade Pfau 退休收入研究陈述（2015）', en: 'U.S. Department of Labor ERISA Advisory Council · Wade Pfau testimony on retirement income (2015)'},
      {url: 'https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/docs/plan/retirement-scenarios.zh-CN.md', zh: 'Fundlix v2.3.0 · 退休情景的收益顺序算例', en: 'Fundlix v2.3.0 · Retirement sequence example'}
    ],
    zh: [
      ['Fundlix · 财富与人生', '退休后，同样的投资收益为什么会提前花完本金？', '从 100 万元出发，交换两个年份的涨跌，再逐笔检查退休提款能否支付。'],
      ['两笔本金，一样的涨跌',
       '假设甲和乙各有 100 万元可以用于退休，两人每年年初都从退休账户支取 10 万元用于开支。其余资产、养老金、税费和通胀暂不考虑。甲第一年跌 20%，第二年涨 25%；乙第一年涨 25%，第二年跌 20%。这只是虚构的教学路径，10 万元提款不是推荐额度。'],
      ['如果不花钱，两个人有一样多的本金',
       '先不提款。甲的 100 万元先变成 80 万元，再涨四分之一，恢复到 100 万元。乙先变成 125 万元，再跌五分之一，也剩 100 万元。',
       '两种组合的两年累计收益率都是 0%，复合年收益率也是 0%，算术平均收益率都是 2.5%。仅交换收益出现的次序，并没有改变未提款资产的终值。'],
      ['退休时，生活费不会等市场回升',
       '恢复提款约定：每年先支取 10 万元，年底再结算投资收益。甲第一年末剩 (100 − 10) × 0.8 = 72 万元；第二年末剩 (72 − 10) × 1.25 = 77.5 万元。',
       '乙第一年末剩 (100 − 10) × 1.25 = 112.5 万元；第二年末剩 (112.5 − 10) × 0.8 = 82 万元。',
       '两人都取出了 20 万元，遇到了同样的涨跌，只是顺序不同，第二年末的本金已经相差 4.5 万元。早年的下跌迫使甲从较少的资产里继续支取，能够参加后续上涨的本金也少了。这就是退休规划中的收益顺序风险。'],
      ['把计划延长八年，第一次缺钱在哪里？',
       '再假设第三至第十年的收益都为零，两人继续每年年初支取 10 万元。第二年末的 77.5 万和 82 万元分别经过七次支取，第九年末剩 7.5 万元和 12 万元。',
       '第十年第一天再支取 10 万元。甲只能取出余额 7.5 万元，第一次不足 2.5 万元；乙可以支付，仍剩 2 万元。十年总提款计划相同，投资收益路径也包含同样的年度收益率，结果却是一个出现缺口，一个没有。',
       '这不代表任何真实退休年龄、实际投资组合或10年的收益预测。尤其不能从两组模拟推出一个通用的安全提款率。真实计划还要考虑收入、支出变化、费用、通胀、寿命、流动性与未来收益的不确定性。'],
      ['退休规划应多问一个问题',
       '假设你已经写下退休计划。除了预期收益，还应记录当期必须支出的金额、支出的日期、可靠的其他收入，以及哪笔开支要从投资账户取钱。用同样的假设交换收益顺序，标出首次无法支付的那一笔，而不是只看期末总额。',
       '再把养老金起领日期推迟，或单独改变生活费、规划年限和收益假设，每次只改一项。不同的情景并不告诉你哪条路径一定会发生，而是揭示你的计划对什么条件敏感。'],
      ['自己复算',
       '在表格里写四列：年份、期初余额、计划提款、年收益率。若余额足够，期末余额 =（期初余额 − 提款）×（1 + 年收益率）；否则先记录提款缺口，再把剩余资产结算。分别填入 −20%、+25%、后八年 0%，再交换头两个年份。',
       'Fundlix v2.3.0 的公开源码包含前两年的离线合成算例。在该版本源码安装锁定依赖后运行 node src/finance/planning/retirement-scenarios-cli.mts project fixtures/wealth-life/retirement-stress.json，可查看逐月支取和余额。本文延长八年的例子使用相同的明确规则，不表示真实用户收益、现有线上验收或个人退休建议。']
    ],
    en: [
      ['Fundlix · Wealth & life', 'In retirement, why can the same investment returns run your money out sooner?', 'Start with CNY 1 million, reverse the first two annual returns and check every retirement withdrawal.'],
      ['Two accounts, the same gains and losses',
       'Imagine two retirees, each with CNY 1 million available for retirement. Both withdraw CNY 100,000 from that account at the start of every year to cover expenses. Ignore other assets, pensions, taxes, fees and inflation for now. A loses 20% in year one and gains 25% in year two. B gains 25% and then loses 20%. These are fictional teaching scenarios; CNY 100,000 is not a recommended withdrawal amount.'],
      ['Without withdrawals, both portfolios end in the same place',
       'First remove the withdrawals. A goes from 1 million to 800,000, then gains a quarter to return to 1 million. B reaches 1.25 million, then loses a fifth and also finishes at 1 million.',
       'Both two-year cumulative returns are 0%, both compound annual returns are 0%, and both arithmetic average annual returns are 2.5%. Changing only the order does not affect final wealth without withdrawals.'],
      ['Living expenses do not wait for the market to recover',
       'Restore the withdrawal rule: take out 100,000 at the start of each year, then apply the investment return at year-end. A finishes year one at (1,000,000 − 100,000) × 0.8 = 720,000, and year two at (720,000 − 100,000) × 1.25 = 775,000.',
       'B finishes year one at (1,000,000 − 100,000) × 1.25 = 1,125,000, and year two at (1,125,000 − 100,000) × 0.8 = 820,000.',
       'Both have withdrawn 200,000 and experienced the same returns in a different order, yet the balances now differ by 45,000. A withdraws from a smaller account after an early loss, leaving less capital to participate in the recovery. This is sequence-of-returns risk in retirement.'],
      ['Extend the plan by eight years: when is the first shortfall?',
       'Assume returns are zero in years three through ten, while each retiree continues to plan a withdrawal of 100,000 at the start of each year. After seven more withdrawals, A and B finish year nine with 75,000 and 120,000 respectively.',
       'On the first day of year ten, A can withdraw only the remaining 75,000 and is short 25,000; B can make the payment and retains 20,000. Both have the same planned ten-year withdrawals and the same set of annual returns, but only one has a shortfall.',
       'This is not a forecast for any real retirement age or investment portfolio. Two scenarios cannot establish a universal safe withdrawal rate. A real plan also depends on income, changing expenses, costs, inflation, lifespan, liquidity and uncertain future returns.'],
      ['Ask one more question in a retirement plan',
       'After drafting a plan, record not just expected returns but also required spending, payment dates, dependable other income and which expenses need portfolio withdrawals. Reverse the order of returns with everything else held constant. Identify the first payment you cannot fund, rather than looking only at terminal wealth.',
       'Then vary the pension start date, spending, planning horizon or return assumptions one at a time. These scenarios do not predict which path will happen; they identify the conditions to which your plan is sensitive.'],
      ['Reproduce the result yourself',
       'In a spreadsheet, use four columns: year, opening balance, planned withdrawal and annual return. When the balance is sufficient, closing balance = (opening balance − withdrawal) × (1 + annual return). Otherwise record the shortfall first, then apply returns to the remaining balance. Enter −20%, +25% and eight years of 0%, then reverse the first two years.',
       'The published Fundlix v2.3.0 source includes the original two-year synthetic offline example. Install the locked dependencies at that source revision, then run node src/finance/planning/retirement-scenarios-cli.mts project fixtures/wealth-life/retirement-stress.json to see monthly withdrawals and balances. Our eight-year extension uses the same explicit rules; it is not real-user returns, live-system acceptance or personal retirement advice.']
    ]
  },
  {
    slug: 'insurance-policy-records',
    nextSlug: 'statement-integrity',
    references: [
      {url: 'https://www.ia.org.hk/tc/medical_insurance/tips_on_applying_for_insurance.html', zh: '香港保监局 · 医疗保险投保注意事项', en: 'Hong Kong Insurance Authority · Tips on applying for medical insurance (Chinese)'},
      {url: 'https://www.ia.org.hk/en/medical_insurance/tips_on_applying_for_insurance.html', zh: '香港保监局 · 医疗保险投保注意事项（英文）', en: 'Hong Kong Insurance Authority · Tips on applying for medical insurance'},
      {url: 'https://github.com/hpoenixf/fundlix-pass/blob/5b36621cdce7ff041b5ce47fd119542344e18a10/docs/financial-document.md', zh: 'Fundlix Pass · 虚构财务文档人工核对合约', en: 'Fundlix Pass · Synthetic financial-document review'}
    ],
    zh: [
      ['Pass · 家庭财务档案', '一张保单上的 600 元，够不够算出一年的保费？', '从币种、缴费频率、保障额度和续保日期，认识为什么 AI 整理保单需要回到原文核对。'],
      ['同一个数字，两种家庭预算',
       '假设你在一张虚构医疗保单上看到保费 HKD 600。整理保单时，AI 把它抄到了家庭账本。你准备把这一笔加入未来一年的保险预算。',
       '如果 600 港元是年缴金额，且未来一年只有一笔同额保费，应留出 600 港元。如果它是月缴金额，且未来一年有 12 笔同额保费，就应留出 600 × 12 = 7,200 港元。只差一个缴费频率，预算相差 6,600 港元。这两个数字只是人为假设；实际还要核对具体账单、缴费时间、保费调整和附加收费。'],
      ['保障额度不是账户余额',
       '再假设这张保单写有 20,000 港元的某项保障额度。它不是现在可以支出的 20,000 元现金，不表示所有医疗费用都一定赔付 20,000 港元，也不能简单地与其他保单额度相加作为必然赔付。',
       '先核对它是每次事故、年度还是某项保障上限，是否另有免赔额、等待期、除外责任或其他条件。香港保监局的医疗保险介绍也提醒，具体保障、赔偿方式、额度和保费应以相关合同为准。'],
      ['三个日期不应该混成一个',
       '把保单生效日写成 2026-01-01。如果没有找到保障期届满日或下一次续保日，先留空并标为“待核对”。不要因为按年缴费就推定保单必然于 2027-01-01 续保，也不要把一次缴费截止当成保障结束。',
       '保证续保也不等于保费永远不变。香港保监局提醒，按保单条款续保时，费用仍可能因年龄及市场因素调整。若正在核对下一年的预算，应以实际续保文件或保险公司的确认信息为准。'],
      ['让 AI 帮忙整理，而不是替你猜',
       '在家庭资料清单中，逐项记录保单所属人员、币种、每期保费及频率、保障额度及适用条件、保障起止日、续保日期、核对日期，以及每个重要数字来自哪份文件的第几页或哪一行。已知和待核对的信息分别标记，不为方便填成零。',
       'Pass 公开源码的合成文档实验展示了一个类似的审核方式：一条虚构医疗保单候选记录的保费存为 60000 个港元最小货币单位（即 600.00 港元）、保障额度为 2000000 个最小货币单位（20,000 港元），频率为年缴，生效日已填，保障截止及续保日期保留未知。它只是预先提供的候选提取结果，必须经人工选择；有页行来源和文件摘要，不等于已经验证保单签发方或候选数字正确。',
       'Pass 已发布的 npm 仍是合成数据专用的早期预览；这里介绍的是固定公开源码中的合成实验，而非真实保单 OCR、实际 PDF 保存、生产隐私保障、自动续保提醒或自动同步已上线。练习请只用虚构资料。'],
      ['拿一张虚构记录练习',
       '在纸上写两条 600 港元的保费记录，先标注年缴与月缴，再算出未来 12 个月安排的金额。然后故意删掉频率、币种或续保日期，看看哪些结果应该停止计算或等待确认。',
       '真正有用的保单清单不只是比原文短。它还应帮助你找到依据、知道哪些字段遗漏，并分清哪些金额进入家庭现金预算，哪些金额只描述合同保障。']
    ],
    en: [
      ['Pass · Household financial records', 'A policy lists a premium of 600. Is that enough to budget for the year?', 'Currency, payment frequency, benefit limits and renewal dates explain why AI-assisted policy summaries need source review.'],
      ['One number, two household budgets',
       'Imagine a fictional medical insurance policy with a premium of HKD 600. An AI assistant has copied that amount into your household records. You want to include it in the insurance budget for the next year.',
       'If it is an annual premium and one equal payment falls within the coming year, budget HKD 600. If it is a monthly premium and the coming year contains twelve equal payments, budget 600 × 12 = HKD 7,200. Payment frequency alone changes the budget by HKD 6,600. Both are stipulated examples; actual bills, payment dates, adjustments and surcharges need separate confirmation.'],
      ['A benefit limit is not an account balance',
       'Suppose the policy also shows a benefit limit of HKD 20,000. That is not HKD 20,000 of spendable cash. It does not guarantee that every medical claim pays that amount, and adding multiple policy limits does not produce a certain total payment.',
       'Check whether the amount applies per incident, per year or to a specific benefit, and whether deductibles, waiting periods, exclusions or other conditions apply. The Hong Kong Insurance Authority reminds readers to consult the individual policy for coverage, compensation, limits and premiums.'],
      ['Three dates should not become one',
       'Record a policy inception date of 2026-01-01. If the coverage end or next renewal date cannot be found, mark it as unknown pending review. An annual payment frequency does not establish that the policy necessarily renews on 2027-01-01; a payment deadline is not automatically the end of coverage.',
       'Guaranteed renewal is not a fixed future premium. The Hong Kong Insurance Authority notes that renewal premiums can change with age and other market factors under policy terms. Use the actual renewal document or insurer confirmation when budgeting for the coming year.'],
      ['Let AI organize, not guess',
       'For each household record, list the covered person, currency, premium per payment and payment frequency, benefit limit and its conditions, coverage start and end, renewal date, date reviewed, and the document page or line supporting each important amount. Mark known and pending information separately rather than filling unknown amounts with zero.',
       'A synthetic document experiment in the public Pass source demonstrates a related review flow. Its fictional medical policy candidate records a premium of 60000 Hong Kong dollar minor units (HKD 600.00), a benefit limit of 2000000 minor units (HKD 20,000), annual payment frequency and a supplied inception date. The coverage end and renewal dates remain unknown. This is a separately supplied candidate extraction requiring explicit human selection. A page-and-line anchor and document digest do not authenticate the issuer or prove the candidate amounts correct.',
       'The published npm Pass package is a synthetic-only early preview. This is an experiment in fixed public source, not a claim that real policy OCR, actual PDF retention, production privacy protection, automated renewal reminders or automatic synchronization are live. Use fictional records only for practice.'],
      ['Try it with a fictional record',
       'Write two HKD 600 premium records on paper, label one annual and the other monthly, and calculate the planned payments over twelve months. Then remove the frequency, currency or renewal date and ask which answers should be withheld or marked pending.',
       'A useful household policy list is not simply shorter than the original. It helps you recover the evidence, spot missing fields, and distinguish household cash obligations from contractual protection.']
    ]
  },
  {
    slug: 'fund-distributions',
    nextSlug: 'account-returns',
    references: [
      {url: 'https://www.csrc.gov.cn/shenzhen/c105614/c7521979/content.shtml', zh: '深圳证监局 · 基金分红需注意，方式选择依需求', en: 'CSRC Shenzhen · Understanding fund distributions (Chinese)'},
      {url: 'https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/fund-distributions-investor-bulletin', zh: '美国 SEC 投资者教育 · 基金分红', en: 'U.S. SEC Investor.gov · Fund Distributions'},
      {url: 'https://www.sse.com.cn/disclosure/fund/announcement/c/new/2025-07-09/510330_20250709_NUD0.pdf', zh: '上交所 · 华夏沪深300 ETF 2025 年 7 月 9 日利润分配公告', en: 'Shanghai Stock Exchange · ChinaAMC CSI 300 ETF distribution notice (July 9, 2025)'},
      {url: 'https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/examples/account-returns-nav/README.md', zh: 'Fundlix v2.3.0 · 漏记和补齐分红的离线复算', en: 'Fundlix v2.3.0 · Offline comparison of missing and recorded distributions'}
    ],
    zh: [
      ['Fundlix · 金融知识', '基金分红了，为什么净值反而下降？', '从一笔 100 元分红开始，理解除息、现金分红和红利再投资如何影响资产。'],
      ['除息时，为什么看起来反而亏了？',
       '假设你持有一只虚构基金 1,000 份，每份净值 1.10 元，持仓价值 1,100 元。基金宣布每份分红 0.10 元，你符合权益条件，应获得 100 元红利。',
       '为了单独观察分红本身的影响，假设其他资产价格不变，不考虑税费、交易费用等变动。除息时每份净值变为 1.00 元。仍持有 1,000 份的你，基金值 1,000 元，应收红利 100 元，两者合计仍是 1,100 元。在发放日收到红利后，这 100 元从应收变为现金，不再重复相加。除息和现金到账不一定发生在同一天。',
       '分红本身没有凭空创造 100 元收益。它让原本包含在基金资产里的部分价值，以红利形式转到投资者手中。现实中基金所持资产价格也会变化，实际净值不一定精确地按这个教学例子下降。'],
      ['为什么不能在分红前买进去，专门赚一笔？',
       '还是这只虚构基金。如果分红前以 1.10 元净值买入 1,000 份，且符合该次权益条件，除息后拥有价值 1,000 元的份额和 100 元应收红利。',
       '若除息后以 1.00 元净值投入同样的 1,100 元，假定都能按所列净值成交，则会直接获得 1,100 份。此时两人的资产权益都等于 1,100 元，但构成不同，一个含 100 元红利权益（到期后收到现金），一个全部持有基金。',
       '能否获得分红要看实际公告、权益登记日和交易规则，实际 ETF 场内成交价也不等于基金净值。单凭分红通知，不能推导出无风险的额外收益。'],
      ['现金分红还是红利再投资，区别在哪里？',
       '假设这只虚构基金提供红利再投资，并约定按除息后的 1.00 元净值将 100 元红利转为 100 份基金，忽略费用和舍入，并假定现金或再投份额均已确认。保留现金的方案有 1,000 份基金和 100 元现金；再投资方案有 1,100 份基金、现金为零。此时两种方式都值 1,100 元。',
       '若后续基金净值涨到 1.10 元，保留现金的方案值 1,000 × 1.10 + 100 = 1,200 元，再投资方案为 1,100 × 1.10 = 1,210 元。若反而跌到 0.90 元，两份总资产分别为 1,000 元和 990 元。',
       '假定保留的现金不生息、没有更多分红，再投资在上涨时多赚了 10 元，在下跌时也多亏了 10 元。区别在于有多少钱继续参与基金的涨跌，而不是哪种分红方式凭空获得收益。实际能否再投、转换价格和确认时间以基金合同及公告为准，不是所有 ETF 都有这种选择。'],
      ['用一份公开公告核对红利',
       '华夏沪深 300 ETF 在 2025 年 7 月 9 日发布的利润分配公告显示，本次每 10 份分红 0.600 元，采用现金方式；权益登记日为 7 月 11 日，除息日为 7 月 14 日，现金发放日为 7 月 17 日。',
       '假设虚构账户在登记日符合权益条件且持有 200 份，应得现金为 200 ÷ 10 × 0.600 = 12 元。Fundlix v2.3.0 的离线示例使用这笔公开分红数据比较漏记与补齐 12 元现金的账本。真实的是基金公告，不是示例持仓或交易。'],
      ['对账时检查三件事',
       '第一，查清用的是未复权单位净值，还是已经计入分红效果的收益序列。第二，核对权益登记、除息及实际发放日期，避免把未到账的应收视作可支配现金。第三，确认红利是留在账户、转到账户外，还是转换成新增份额；同一笔分红不要重复计入。',
       '不要只看除息当天基金的净值变化，也不要把分红金额直接算成新增财富。以上教学例子不是基金推荐或实际收益预测。']
    ],
    en: [
      ['Fundlix · Finance', 'Why does a fund’s NAV fall when it pays a distribution?', 'Follow a distribution of CNY 100 to understand ex-distribution adjustments, cash distributions and reinvestment.'],
      ['Why does it appear that I lost money on the ex-distribution date?',
       'Imagine owning 1,000 units of a fictional fund, with a NAV of CNY 1.10 per unit and a holding worth CNY 1,100. The fund announces CNY 0.10 per unit, and you meet the entitlement rules for a distribution of CNY 100.',
       'To isolate the distribution, assume no other asset price moves and ignore taxes, fees and trading costs. On the ex-distribution date, NAV becomes CNY 1.00 per unit. Your 1,000 units are worth CNY 1,000 alongside a receivable distribution of CNY 100, still totaling CNY 1,100. When paid, the receivable becomes cash; do not count both. The ex-distribution and payment dates need not be the same.',
       'The distribution itself does not create CNY 100 of new wealth. Part of the value already contained in the fund is transferred to investors. In reality underlying asset prices may change simultaneously, so observed NAV need not decline exactly as in the illustration.'],
      ['Why not buy just before a distribution to earn extra money?',
       'Consider the same fictional fund. If you acquire 1,000 units at NAV 1.10 before the distribution and qualify, on the ex-distribution date you hold units worth CNY 1,000 and a CNY 100 distribution receivable.',
       'Alternatively, spend CNY 1,100 after the ex-distribution date at the assumed NAV of 1.00. Assuming execution at the stated NAVs, you obtain 1,100 units directly. Both investors have assets and entitlements totaling CNY 1,100 at this point, though the composition differs: one has CNY 100 of distribution entitlement that becomes cash, while the other is fully invested in the fund.',
       'Actual entitlement depends on the announcement, record date and trading rules; exchange-traded ETF execution prices do not necessarily equal NAV. A distribution announcement does not establish a risk-free opportunity for extra returns.'],
      ['What changes with distribution reinvestment?',
       'Assume the fictional fund offers reinvestment at the ex-distribution NAV of 1.00, with no fees or rounding, and cash or new units have been confirmed. Keeping cash leaves you with 1,000 units and CNY 100; reinvesting the distribution buys 100 more units, leaving 1,100 units and no cash. Both are immediately worth CNY 1,100.',
       'If NAV subsequently rises to 1.10, keeping cash gives 1,000 × 1.10 + 100 = CNY 1,200; reinvesting gives 1,100 × 1.10 = CNY 1,210. If NAV instead falls to 0.90, the respective totals are CNY 1,000 and CNY 990.',
       'Assuming retained cash earns nothing and there are no more distributions, reinvestment gains CNY 10 more on an increase but loses CNY 10 more on a decrease. The difference is the amount exposed to subsequent fund returns, not immediate wealth creation. Reinvestment availability, conversion price and confirmation timing depend on the actual fund contract and notice; not all ETFs offer the same choices.'],
      ['Check a distribution against a public announcement',
       'The ChinaAMC CSI 300 ETF profit distribution notice dated July 9, 2025 declared a cash distribution of CNY 0.600 per ten units, with a record date of July 11, an ex-distribution date of July 14 and a payment date of July 17.',
       'A fictional account entitled on 200 units would receive 200 ÷ 10 × 0.600 = CNY 12. The Fundlix v2.3.0 offline example uses this public distribution to compare account records before and after including the missing CNY 12. The announcement is real; the example holdings and trades are not.'],
      ['Three things to check when reconciling your account',
       'First, check whether you are using unadjusted unit NAV or a return series already accounting for distributions. Second, confirm the record, ex-distribution and actual payment dates; a distribution receivable is not yet spendable cash. Third, find out whether the distribution stayed in the account, moved outside it or bought additional units. Do not double-count the same payment.',
       'Neither the NAV change on the ex-distribution date nor the distribution amount alone tells you your investment return. These educational examples are neither fund recommendations nor forecasts of actual returns.']
    ]
  },
  {
    slug: 'financial-data-handoff',
    nextSlug: 'insurance-policy-records',
    references: [
      {url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/', zh: '英国 ICO · 数据最小化原则（通用参考）', en: 'UK ICO · Data minimisation (general reference)'},
      {url: 'https://github.com/hpoenixf/fundlix-pass/blob/5b36621cdce7ff041b5ce47fd119542344e18a10/docs/records-and-sync.md', zh: 'Fundlix Pass · 合成记录与选择导出合约', en: 'Fundlix Pass · Synthetic records and selected export contract'},
      {url: 'https://github.com/hpoenixf/fundlix-pass/blob/5b36621cdce7ff041b5ce47fd119542344e18a10/examples/demo-startup-briefing.md', zh: 'Fundlix Pass · 跨 Agent 手动合成记忆简报', en: 'Fundlix Pass · Manual cross-assistant synthetic briefing'}
    ],
    zh: [
      ['Pass · 家庭财务档案', '换 AI 做财务盘点，非得交出完整账单吗？', '从一次日常预算试算出发，分清值得携带的信息、需要重新核对的事实与不应分享的私人资料。'],
      ['新助手究竟需要知道多少钱？',
       '假设你换了一位 AI 助手，希望先核对下个月的必要开支。虚构家庭的日常支出账户在 1 月 31 日有 5,000 元，2 月 5 日预计要付 1,200 元，2 月 12 日预计要付 1,800 元，暂不计入尚未确认的收入。',
       '如果只讨论这两笔开支，条件性的预计余额是 5,000 − 1,200 − 1,800 = 2,000 元。这道计算不需要过去三年的交易流水、银行卡号、保险保单、家庭成员身份资料或账户密码。',
       '这个余额仅适用于指定账户、日期、币种及所列支出，不代表该家庭完整的可用资产。'],
      ['最值得携带的，可能不是最完整的数据',
       '如果要让另一位助手接着计算，先考虑一份最小的虚构任务记录：用途是核对 2 月 12 日前的两笔支出；范围为日常账户 A；币种 CNY；1 月 31 日余额 5,000 元；两笔未支付金额分别为 1,200 元和 1,800 元及对应日期；其他收入未确认、不计入；状态为教学示例，实际数值须复核。',
       '这接近数据最小化的思想：不是数据越少越好，而是足以完成指定任务、又不过量。英国 ICO 对数据最小化有类似解释，这里借鉴其一般理念，并不判断读者适用哪国法律。',
       '如果换成核实重复扣款，某笔交易的日期、金额与来源就有可能成为必要数据。每项任务应重新选择相关资料，而不是默认完整账单对所有助手都必要。'],
      ['上个月确认过的余额，不是这个月的事实',
       '假设到 2 月 1 日重新核对后，账户余额变为 4,100 元，两笔待支付金额不变。更新后的预计余额是 4,100 − 1,200 − 1,800 = 1,100 元。',
       '上一份摘要里的 2,000 元是旧时点的有条件预测，不是已经发生的事实，也不是永久有效的记忆。如果 4,100 元已经包含期间支出，就不能再把期间余额变化的 900 元扣一次。',
       '金额之外，记录统计期间、来源、核对日期和确认状态。缺少新数据时，助手应该提示需要更新，而不是给旧摘要改个日期继续当真。手工摘要有助于接续工作，却不能替代银行或保险机构的原始记录。'],
      ['带走一份资料，不等于授权执行操作',
       'Fundlix Pass 公开源码中的手工简报实验构造了两条虚构记忆。它明确选择其中一条，为同一份选定简报输出 JSON 和 Markdown，未选的记忆不会出现在其中。',
       '另一个合成记录导出机制可以按明确选择导出账本、保单等普通记录及其原始修订链。导出内容仍是明文合成资料，选择一条记录也可能带出历史版本；选择本身不等于自动脱敏或完整隐私保障。',
       '这些演示不代表真实银行联接、跨 AI 自动同步、实际私人资料存储或任意服务间持久授权。Pass 已发布的 npm 预览仅限虚构合成数据，真实账单、保单、身份资料和凭据不得输入。'],
      ['先确认任务范围，再决定分享内容',
       '在自己控制的地方整理最低必要资料，核对接收服务的隐私和保留设置，之后再决定是否分享；如果只是做上面的算术练习，完全可以只使用虚构数据。要复核真实交易时，应通过可信且获授权的途径核对相关原始材料，不要把完整账单交给任意 AI。',
       '交给助手的财务资料用于说明情况，不等于授权访问银行账户、投资、扣款或改变保险安排。']
    ],
    en: [
      ['Pass · Household financial records', 'Must I share a complete bank statement when switching AI assistants?', 'A simple household budget illustrates what information is worth carrying, what needs rechecking and what should stay private.'],
      ['What information does the new assistant actually need?',
       'Imagine switching assistants and asking the new one to check upcoming essential expenses. A fictional everyday spending account holds CNY 5,000 on January 31. Two expected payments are CNY 1,200 on February 5 and CNY 1,800 on February 12. Exclude unconfirmed income.',
       'For these two payments alone, the conditional projected balance is 5,000 − 1,200 − 1,800 = CNY 2,000. This calculation does not require three years of transactions, a bank account number, insurance policies, detailed identities of family members or login credentials.',
       'The balance relates only to the specified account, date, currency and expenses included in the assumptions. It is not the household’s complete available wealth.'],
      ['The most useful information is not always the most comprehensive',
       'For this task, consider a minimal fictional record: purpose, check the two payments through February 12; account scope, everyday account A; currency, CNY; balance, 5,000 on January 31; pending payments, 1,200 and 1,800 on their respective dates; other income, unconfirmed and excluded; status, teaching example requiring verification for real amounts.',
       'This illustrates data minimisation: not simply providing less data, but providing enough to fulfil a particular purpose without overcollection. The UK Information Commissioner’s Office explains a similar principle; we borrow its general idea rather than determining which country’s laws apply to readers.',
       'A different task may need different evidence. Checking a duplicate debit might require a transaction date, amount and source. Select relevant information for each task rather than presuming every assistant needs a complete statement.'],
      ['Last month’s confirmed balance is not necessarily today’s balance',
       'Suppose an account check on February 1 shows a revised balance of CNY 4,100. The two pending payments have not changed. The new projected balance is 4,100 − 1,200 − 1,800 = CNY 1,100.',
       'The earlier projection of 2,000 belonged to an earlier snapshot. It was neither an observed outcome nor a permanent memory. If the revised 4,100 already reflects spending that occurred between those snapshots, do not subtract the 900 balance change a second time.',
       'Keep the reporting period, source, review date and confirmation status alongside the amount. When current information is missing, an assistant should ask for an update rather than change the date on an old summary and treat it as current. A manually prepared summary can continue work but cannot replace original bank or insurer records.'],
      ['Carrying information is not granting permission to act',
       'A manual briefing experiment in the public Fundlix Pass source creates two fictional memories, explicitly selects one and renders JSON and Markdown versions of that same selected briefing. The unselected memory is absent.',
       'Another synthetic record-export mechanism exports explicitly selected ordinary records, such as ledger and policy records, with their original revision chains. Exports contain plaintext synthetic data, and selecting one record can include its historical revisions; selection itself is neither automatic redaction nor comprehensive privacy protection.',
       'These demonstrations do not establish real bank connectivity, automated cross-assistant synchronisation, real personal-data storage or persistent authorization between arbitrary services. The publicly released Pass npm preview accepts fictional synthetic data only; real statements, policies, identity details and credentials must not be used.'],
      ['Confirm the task before choosing what to share',
       'Prepare the minimum required information in a place you control, review the recipient service’s privacy and retention settings, and decide whether to share it. Fictional data suffices for practising the calculation above. For a real transaction review, use a trusted authorized route to check the relevant original material rather than sharing a complete statement with arbitrary assistants.',
       'Financial records supplied for context do not authorize an assistant to access bank accounts, invest, make payments or change insurance arrangements.']
    ]
  },
  {
    slug: 'currency-returns',
    nextSlug: 'account-returns',
    references: [
      {url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/international-investing', zh: '美国 SEC 投资者教育 · 国际投资的汇率风险', en: 'U.S. SEC Investor.gov · International investing and currency risk'},
      {url: 'https://www.csrc.gov.cn/tianjin/c105377/c05f4e3a5604e4c7cac5fd6ddd85c231c/content.shtml', zh: '天津证监局 · 认识基金投资风险', en: 'CSRC Tianjin · Understanding fund investment risks (Chinese)'},
      {url: 'https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/examples/account-returns-qdii/README.md', zh: 'Fundlix v2.3.0 · QDII 离线合成回报计算', en: 'Fundlix v2.3.0 · Offline synthetic QDII return calculation'}
    ],
    zh: [
      ['Fundlix · 金融知识', '海外资产明明涨了 10%，为什么人民币账户反而亏了？', '从一笔 1,000 美元的投资开始，理解资产回报、汇率变化与人民币收益的关系。'],
      ['两个看上去互相矛盾的数字',
       '假设你持有一笔虚构美元资产，价值 1,000 美元。开始时 1 美元兑换 7.20 元人民币，资产值 1,000 × 7.20 = 7,200 元人民币。',
       '过了一段时间，美元资产上涨 10%，变成 1,100 美元。但此时 1 美元只能兑换 6.48 元人民币。换算后的资产只值 1,100 × 6.48 = 7,128 元人民币。美元资产上涨 10%，人民币价值却少了 72 元，收益率为 −1%。这不是账户一定算错了，而是两种计价货币可以产生不同的结果。',
       '本例没有存取款、分红、税费及交易或汇兑费用；资产与汇率均为虚构，不是实际行情。'],
      ['为什么上涨 10% 和汇率下跌 10% 不是刚好抵消？',
       '先确认汇率方向。我们始终使用 1 美元对应多少人民币的报价。从 7.20 降到 6.48，意味着美元相对人民币贬值 10%；这个报价下降，也就是人民币相对美元升值。',
       '人民币收益率 = (1 + 美元资产收益率) × (1 + 每美元兑人民币汇率变化率) − 1。代入 1.10 × 0.90 − 1 = −1%。展开就是 10% − 10% + (10% × −10%) = −1%。最后的 −1% 是两项变化的交叉项，不是额外收费。',
       '换个角度理解：最初的 1,000 美元因汇率变化少值 720 元；增加的 100 美元账面收益按最终汇率只值 648 元。两者相抵，人民币资产减少 72 元。'],
      ['如果汇率往相反方向变化呢？',
       '保持美元资产上涨 10%、期末值 1,100 美元不变。若每美元兑人民币 6.48 元，期末值 7,128 元（−1%）；若是 7.20 元，则为 7,920 元（+10%）；若是 7.56 元，即每美元的人民币报价上涨 5%，则为 8,316 元（+15.5%）。',
       '同一个美元资产的表现，可能对应三种不同的人民币收益。若手中的报价是每 1 元人民币兑换多少美元，需要取倒数或用相应的除法换算。互为倒数的两种报价，其涨跌百分比通常不只是交换正负号。'],
      ['如果买的是人民币计价的海外基金呢？',
       '人民币计价的基金份额可能已经按照产品约定，在发布份额净值时完成了外币资产折算。假设一份人民币基金的单位净值已经从 7.20 元变为 7.128 元，期间没有分红或资金进出，份额的人民币净值变化就是 7.128 ÷ 7.20 − 1 = −1%。不能因为它投资美国市场就把美元贬值再乘一次。',
       '海外市场指数的美元收益、基金份额的人民币收益和个人场内交易收益也不必相同。基金费用、汇率折算规则、汇率对冲、跟踪偏差、分红与交易价格等都可能影响结果。先核对数字属于外币资产估值、已折算的人民币份额净值，还是实际成交价格。'],
      ['再把费用算进去',
       '回到第一组例子。如果期末还需另外支付一笔 72 元人民币的费用，且它尚未包含在前面的估值中，那么扣费后资产为 7,128 − 72 = 7,056 元，相对期初 7,200 元的收益率为 −2%。72 元是教学假设，不是任何实际渠道的收费报价。',
       '基金净值已包含扣除的费用不能再次扣除。实际换汇还可能面临不同的买卖价格等成本。'],
      ['用表格自己复算',
       '记录期初美元资产、期末美元资产，以及两个时点每美元兑人民币的汇率。分别换算期初及期末人民币金额，再计算其比例变化。',
       'Fundlix v2.3.0 的公开离线 QDII 合成例子区分外币基金份额与人民币份额、估值日及产品指定汇率。其中一个虚构美元份额案例的人民币资产从 700 元变为 781 元，人民币收益约 11.57%；已经按人民币披露的份额净值不再重复折算。例子只验证明确假设下的计算，不证明真实投资业绩、线上业务资格或未来收益。',
       '下次看到海外资产涨跌多少，先问这是用哪一种货币衡量的。']
    ],
    en: [
      ['Fundlix · Finance', 'My foreign investment gained 10%. Why did I lose money in CNY?', 'Start with a USD 1,000 investment to understand asset returns, exchange-rate changes and returns measured in CNY.'],
      ['Two seemingly contradictory numbers',
       'Imagine a fictional USD asset worth 1,000. At inception, one US dollar exchanges for CNY 7.20, making the asset worth 1,000 × 7.20 = CNY 7,200.',
       'Later, the dollar asset rises 10% to USD 1,100. But by then, one dollar exchanges for only CNY 6.48. The translated holding is worth 1,100 × 6.48 = CNY 7,128. In USD it gained 10%; in CNY it lost 72, a return of −1%. This is not necessarily an accounting error: different measurement currencies can produce different results.',
       'Assume no deposits, withdrawals, distributions, taxes or trading and currency exchange costs. Assets and rates are fictional, not historical market observations.'],
      ['Why do a 10% gain and a 10% currency decline not cancel out?',
       'First distinguish the quote direction. We use CNY received for one US dollar throughout. A fall from 7.20 to 6.48 means the dollar depreciates 10% relative to CNY; a falling quote also means CNY appreciates against the dollar.',
       'CNY return = (1 + USD asset return) × (1 + change in CNY per USD) − 1. Substitution gives 1.10 × 0.90 − 1 = −1%. Expanding gives 10% − 10% + (10% × −10%) = −1%. The final −1% is an interaction term, not an additional cost.',
       'Think in actual amounts: the initial USD 1,000 loses CNY 720 of translated value, while the USD 100 investment gain is worth only CNY 648 at the final rate. Combined, the CNY holding loses 72.'],
      ['What if the exchange rate moves the other way?',
       'Keep the dollar return at 10% and ending asset value at USD 1,100. At 6.48 CNY per USD the ending value is CNY 7,128 (−1%); at 7.20 it is CNY 7,920 (+10%); at 7.56, or a 5% increase in the CNY-per-dollar quote, it is CNY 8,316 (+15.5%).',
       'One dollar asset return can therefore produce three different CNY returns. If the quoted rate instead expresses US dollars per CNY, invert it first or use the corresponding division. Reciprocal exchange-rate quotes generally do not have percentage changes of equal magnitude with opposite signs.'],
      ['What if I own a CNY-denominated foreign-investing fund?',
       'The published NAV of a CNY share class may already include conversion of the underlying foreign assets according to the fund’s terms. Imagine a CNY share class whose NAV declines from 7.20 to 7.128, without distributions or intervening cash flows. Its CNY NAV change is 7.128 ÷ 7.20 − 1 = −1%. Do not apply the dollar depreciation a second time simply because the fund invests in the US.',
       'The dollar return of a foreign index, the CNY return of an actual share class and an investor’s exchange-traded execution return may differ. Expenses, conversion rules, currency hedging, tracking differences, distributions and trading prices can all matter. Check whether the figures represent foreign-currency asset valuation, already-converted CNY NAV or actual transaction prices.'],
      ['Include costs separately',
       'Return to the original example. If an additional CNY 72 must be paid at the end and has not already been included in the valuation, the ending value after costs is 7,128 − 72 = CNY 7,056, giving a return of −2% relative to the opening 7,200. The cost of 72 is a stipulated teaching amount, not a quote from an actual service.',
       'Do not deduct fees twice if they are already reflected in NAV. Currency conversion may also involve bid–ask spreads and other costs.'],
      ['Reproduce it in a spreadsheet',
       'Record opening and closing USD asset values, and CNY per dollar at both dates. Convert the opening and closing amounts separately, then compute the proportional change.',
       'The public Fundlix v2.3.0 offline QDII example distinguishes foreign and CNY share classes, valuation dates and designated conversion rates. One fictional USD holding changes from CNY 700 to CNY 781, approximately an 11.57% CNY return. A share class with NAV already expressed in CNY requires no additional conversion. The example verifies calculations under explicit inputs, not actual user returns, a live deployment or future performance.',
       'Next time you see a foreign investment’s return, ask which currency it is measured in.']
    ]
  },
  {
    slug: 'retirement-available-principal',
    nextSlug: 'retirement-sequence',
    references: [
      {url: 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/figure-out-your-finances', zh: '美国 SEC 投资者教育 · 家庭资产与负债盘点', en: 'U.S. SEC Investor.gov · Figure out your finances'},
      {url: 'https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/', zh: '美国 CFPB · 应急资金基础指南', en: 'U.S. Consumer Financial Protection Bureau · An essential guide to building an emergency fund'},
      {url: 'https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/docs/plan/wealth-life-reference.zh-CN.md', zh: 'Fundlix v2.3.0 · 财富与人生合成参考算例', en: 'Fundlix v2.3.0 · Wealth and life synthetic planning reference'}
    ],
    zh: [
      ['Fundlix · 财富与人生', '有 100 万元资产，为什么不等于有 100 万元退休本金？', '通过一张家庭资产负债表，区分账面财富、可以动用的资产与真正安排给退休的资金。'],
      ['账面上有 100 万元，就能拿 100 万元做退休规划吗？',
       '假设一个虚构家庭盘点资产：自住房 40 万元，现金和存款 35 万元，假定可在计划起点变现的基金 15 万元，暂时无法动用的受限资金 10 万元。合计 100 万元。',
       '家庭同时欠 10 万元房贷、5 万元近期到期的其他贷款。所以家庭净资产 = 100 万 − 10 万 − 5 万 = 85 万元。这反映扣除负债后的账面财富，却还不是可用于退休计划的期初本金。'],
      ['为什么房子不能自动成为退休本金？',
       '住房价值 40 万元，扣除 10 万元房贷，净权益为 30 万元。如果家庭打算退休后继续住在这里，尚没有出售、出租或其他经核实获得退休资金的计划，就不能直接把住房净权益当成投资账户的期初余额。房子是重要财富，却不一定能支付下个月账单。',
       '这 10 万元受限资产同样属于家庭财富，却尚不能动用。如果未来确认在某日解锁，可以作为到期后的独立资金来源安排，不要今天计一次本金、解锁时再计一次。'],
      ['真正留给退休的还有多少？',
       '不考虑自住房和受限资产，只看计划起点能够使用的现金、存款和基金。假设基金可以按所列教学估值及时变现，忽略手续费与价值变化，金额合计 50 万元。真实基金变现还存在价格、时间、费用与赎回规则等不确定性。',
       '家庭确认 10 万元为应急准备、不纳入正常退休提款，15 万元为学费专款、5 万元用于偿还近期到期贷款。这三项用途互不重叠，也没有提前从 50 万元中扣除，因此可安排给退休的本金是 50 万 − 10 万 − 15 万 − 5 万 = 20 万元。这些储备金额是虚构假设，不是适用于所有家庭的建议。',
       '用净资产也能核对：85 万 − 30 万住房净权益 − 10 万受限资金 − 25 万应急及学费 = 20 万元。房贷在算住房净权益时已扣，近期贷款也已计入 85 万净资产中的负债，不要再扣一次。两个计算口径处理一致才能相等。',
       '如果房贷未来还需逐期偿还且没有其他资金安排，退休期收支还要按日期考虑这些付款。房贷从住房价值中扣除，只是净权益计算，并不意味着未来付款义务消失。'],
      ['家庭净资产不变，退休本金也可能变化',
       '保持其他条件不变，把应急准备由 10 万元提高到 12 万元。家庭净资产仍是 85 万元，可安排给退休的资金却从 20 万变成了 18 万元。',
       '没有投资亏损，也没有新增贷款，仅仅是把原先可以安排给退休的 2 万元重新划给了应急用途。因此不能从家庭净资产直接推断能否退休。类似地，同一家庭账户间的内部转账不会凭空增加家庭资产，也不应增加退休本金。'],
      ['退休试算前先做一次资金分类',
       '写一张表，依次列出资产类型、当前价值和所有权范围（共同资产只计一次）；负债余额与到期日；有据可查的变现日期及金额；已有专款和预留资金；最后才是可以分配给退休的本金。无法确认金额或日期时保留未知，不能临时猜一个数。',
       'Fundlix v2.3.0 公开财富人生合成参考中还有一个独立的 100 万元现金例子：分别安排 20 万元应急金及 20 万元学费，剩余 60 万元为退休本金。这是合成规划参考，不是对任何家庭的储蓄比例或退休建议，也不证明整个线上财富和人生工作台已经完成资格验证。',
       '下次看见退休测算给出一个精确年龄和缺口，先问它用的究竟是总资产、净资产，还是实际可以安排给退休的资金？']
    ],
    en: [
      ['Fundlix · Wealth & life', 'Why doesn’t CNY 1 million in assets mean CNY 1 million for retirement?', 'Use a household balance sheet to separate reported wealth, accessible assets and the funds actually assigned to retirement.'],
      ['Does owning CNY 1 million mean I can start retirement planning with CNY 1 million?',
       'Imagine a fictional household inventory: primary residence CNY 400,000; cash and deposits CNY 350,000; fund assumed realizable by the planning start date CNY 150,000; temporarily restricted funds CNY 100,000. Total assets amount to CNY 1 million.',
       'The household also owes CNY 100,000 on a mortgage and CNY 50,000 on another loan due soon. Net worth therefore equals 1,000,000 − 100,000 − 50,000 = CNY 850,000. This measures wealth after liabilities, not necessarily the opening principal available for retirement.'],
      ['Why is home equity not automatically retirement principal?',
       'The home is worth CNY 400,000 and has a mortgage balance of CNY 100,000, leaving CNY 300,000 of home equity. If the household intends to live there in retirement, with no confirmed sale, rental or other funding arrangement, treating this equity as the investment account’s opening balance is inappropriate. A home can be important wealth without being able to pay next month’s bills.',
       'The CNY 100,000 restricted asset also belongs to the household but cannot yet be used. If its release on a specified future date is confirmed, include it as a separate future funding event. Do not count it today and again upon release.'],
      ['How much money is genuinely set aside for retirement?',
       'Exclude the home and inaccessible funds. Assume the cash, deposits and fund holding can be used by the planning start date, with the fund realized at its stated teaching valuation without costs or price changes. They total CNY 500,000. Actual realization can involve uncertainty in price, timing, costs and redemption rules.',
       'The household has set aside CNY 100,000 for emergencies, excluded from regular retirement withdrawals; CNY 150,000 earmarked for tuition; and CNY 50,000 to pay the other loan due soon. These uses do not overlap and have not already been deducted from 500,000. Thus the principal allocated to retirement is 500,000 − 100,000 − 150,000 − 50,000 = CNY 200,000. These reserves are fictional assumptions, not recommendations for every household.',
       'Cross-check from net worth: 850,000 − 300,000 home equity − 100,000 restricted funds − 250,000 emergency and tuition reserves = CNY 200,000. The mortgage is already deducted from home equity, and the near-term loan was included in liabilities when calculating 850,000; do not subtract it again. Consistent scopes make both calculations agree.',
       'If mortgage payments continue during retirement and are not otherwise funded, include the actual dated payments in retirement cash flows. Deducting mortgage debt from home value measures equity; it does not remove future payment obligations.'],
      ['Net worth can stay unchanged while retirement funding changes',
       'Keep all other conditions unchanged and raise the emergency reserve from CNY 100,000 to CNY 120,000. Net worth is still CNY 850,000, but the amount assigned to retirement falls from CNY 200,000 to CNY 180,000.',
       'There was no investment loss or new borrowing; another CNY 20,000 has simply been assigned to emergencies instead of retirement. Net worth alone therefore cannot establish retirement feasibility. Similarly, a transfer between accounts belonging to the same household creates no new household wealth or retirement principal.'],
      ['Classify the money before calculating retirement',
       'Make a list of asset type, current value and ownership scope (count jointly held assets once); outstanding debts and due dates; evidence-backed realization dates and amounts; reserves and earmarked funds; and capital left for retirement. If an amount or date cannot be confirmed, leave it unknown rather than guessing.',
       'The public Fundlix v2.3.0 wealth-and-life planning reference includes a separate fictional example with CNY 1 million in cash, CNY 200,000 reserved for emergencies, another CNY 200,000 for tuition and CNY 600,000 assigned to retirement. It is a synthetic planning reference, not recommended reserve sizes or individual retirement advice, and does not establish full live-workbench qualification.',
       'Next time a retirement calculation presents a precise age or shortfall, ask whether it used total assets, net worth or money that can actually be assigned to retirement.']
    ]
  },
  {
    "slug": "insurance-surrender-value",
    "nextSlug": "insurance-policy-records",
    "references": [
      {
        "url": "https://www.ia.org.hk/en/participating_policy/benefit.html",
        "zh": "香港保监局 · 如何解读利益说明（英文）",
        "en": "Hong Kong Insurance Authority · How to interpret the benefit illustrations"
      },
      {
        "url": "https://education.ia.org.hk/en/product/life-insurance.html",
        "zh": "香港保监局 · 人寿保险产品（英文）",
        "en": "Hong Kong Insurance Authority · Insurance products: Life insurance"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/e64886dffd607101b44da59d99fc56b2f84645ba/test/financial-protection.test.mjs",
        "zh": "Fundlix v2.3.0 · 保险现金流合成测试",
        "en": "Fundlix v2.3.0 · Synthetic insurance cash-flow tests"
      }
    ],
    "zh": [
      [
        "Fundlix · 财富与人生",
        "保险交了十年，退保金额为什么不等于交过的保费？",
        "区分历史保费、退保给付、利益演示和仍然有效的保障，避免把保单当成储蓄账户。"
      ],
      [
        "交了十万元，为什么拿不回十万元？",
        "假设一份虚构长期保险合同，每年缴纳 1 万元，已交十年，累计保费 10 万元。第十年末利益演示中，保证退保金额为 7 万元，包含非保证利益的演示总额为 8.5 万元。其中 1.5 万元是非保证部分。",
        "保费并不是一笔单独的存款余额。一份保单可能同时提供保障和储蓄利益。不同保险合同约定的现金价值与退保金额不同；例如没有储蓄成分的纯保障定期寿险，通常没有累积现金价值。香港保监局的资料分别说明保证与非保证利益，并区分不同寿险类型。"
      ],
      [
        "利益演示上的钱，今天一定能拿到吗？",
        "不一定。上述 7 万元是满足合同所列条件和日期时的保证退保金额；8.5 万元是使用特定非保证假设得出的演示总额。两者都不能直接代替今天实际可领取的净退保金额。实际日期、保单状态、保单贷款及适用扣减等会影响金额。应向保险公司核实当日净额、适用条件和付款安排，取得书面确认。"
      ],
      [
        "把过去已付和已领的钱分开",
        "再假设该虚构家庭此前已经实际领取 5,000 元生存给付，没有留在保单中，而今天另有书面确认的净退保金额 80,000 元。倘若最终按该金额完成退保，收回的总现金为 5,000 + 80,000 = 85,000 元，相对于累计缴付的 100,000 元，名义现金差额为 85,000 − 100,000 = −15,000 元。这里的 85,000 元恰好等于前面演示总额，只是教学数字巧合，不能再叠加一次。",
        "−15,000 元不是年化收益，也不说明过去十年的保障没有价值。仅知道累计保费还不能算年化回报；需要逐笔真实收付日期和金额，并区分预计与实际到账。"
      ],
      [
        "退保前，究竟应该比较什么？",
        "历史保费已经支出，不能仅仅因为不舍得过去交的钱而决定继续。不过，现存合同权益及未来保障并不是沉没成本。要把从今天开始的剩余保费、当前退保可得净额、继续持有时的保证和非保证给付、可能失去的保障，以及是否能获得替代保障分别列出来。年龄、健康、重新核保及不同条款都可能改变替代保险的可行性。",
        "这些是判断需要的材料，不是退保或继续持有的建议。真实决策应依据完整合同和保险公司的书面确认，必要时咨询适当的持牌专业人士。"
      ],
      [
        "一个可复算的公开例子",
        "Fundlix v2.3.0 的公开合成参考测试以 2026 年 1 月 1 日支付 10,000 元为起点，一年后即 2027 年 1 月 1 日保证退保 10,500 元，演示退保 11,000 元；约定的身故给付 30,000 元不进入退保现金流。因为间隔恰好 365 天，两种教学现金流年化分别为 5% 与 10%。实现保留条款页来源，并在缺少必要日期或币种等条件时不输出有据可算的年化。",
        "所有金额均为虚构示例，不是保险报价、真实保单收益、产品上线资格或保险建议。下次看到退保金额，先问：这是过去已付的钱、演示利益、当前确认的净额，还是未来尚未领取的保障？"
      ]
    ],
    "en": [
      [
        "Fundlix · Wealth & life",
        "I paid premiums for ten years. Why is my surrender value not equal to the premiums paid?",
        "Separate premiums paid, surrender proceeds, projected benefits and ongoing protection instead of treating a life policy as a savings account."
      ],
      [
        "Why can’t I recover the CNY 100,000 I paid?",
        "Imagine a fictional long-term policy with CNY 10,000 in annual premiums paid for ten years, totaling CNY 100,000. At the end of year ten, its benefit illustration shows a guaranteed surrender value of CNY 70,000 and an illustrated total of CNY 85,000, including CNY 15,000 in non-guaranteed benefits.",
        "Premiums are not a separate deposit balance. A policy may combine protection with savings benefits. Different contracts define different cash and surrender values; pure-protection term life insurance without savings components typically has no accumulated cash value. The Hong Kong Insurance Authority distinguishes guaranteed from non-guaranteed benefits and explains differences among life insurance products."
      ],
      [
        "Can I receive the illustrated amount today?",
        "Not necessarily. CNY 70,000 is the guaranteed surrender value at the stated date subject to the contractual conditions; CNY 85,000 is an illustrated total based on specific non-guaranteed assumptions. Neither is automatically the net surrender proceeds available today. Date, policy status, policy loans and applicable deductions can affect the amount. Ask the insurer to confirm the current net amount, conditions and payment arrangements in writing."
      ],
      [
        "Keep amounts already paid and received separate",
        "Further assume the fictional household has actually received CNY 5,000 in survival benefits, not left within the policy, and separately obtains written confirmation of net surrender proceeds of CNY 80,000 today. If surrender ultimately completes for that amount, total cash recovered equals 5,000 + 80,000 = CNY 85,000. Relative to CNY 100,000 in premiums paid, the nominal cash difference is 85,000 − 100,000 = −15,000. The total happens to equal the earlier illustration merely by coincidence in this example; do not add the illustrated amount again.",
        "−15,000 is not an annualized return and does not mean past protection was worthless. The cumulative premium amount cannot determine an annualized return on its own; each dated payment or receipt must be known, and expected and actual receipts distinguished."
      ],
      [
        "What belongs in the decision from today onward?",
        "Past premiums have already been spent: reluctance to accept that cost alone should not determine whether to keep the policy. But existing contractual rights and future protection are not sunk costs. Compare remaining premiums, current net surrender proceeds, guaranteed and non-guaranteed benefits from retaining the policy, protection that may be lost, and whether replacement coverage is available. Age, health, underwriting and different terms may affect replacement options.",
        "These are inputs for a decision, not recommendations to surrender or retain. Use the complete contract and written confirmation from the insurer, and seek an appropriate licensed professional if necessary."
      ],
      [
        "A reproducible public example",
        "The public Fundlix v2.3.0 synthetic reference tests model a CNY 10,000 premium paid on January 1, 2026, and, one year later on January 1, 2027, a guaranteed surrender amount of CNY 10,500 and illustrated surrender amount of CNY 11,000. A stated death benefit of CNY 30,000 is excluded from the surrender cash flows. Over exactly 365 days, these teaching cash flows imply annualized rates of 5% and 10%, respectively. The implementation retains source-page references and withholds a supported annualized calculation where required dates, currencies or other conditions are missing.",
        "All amounts are fictional, not an insurance quote, actual policy return, production qualification or insurance advice. Next time you encounter a surrender amount, ask whether it is premiums previously paid, an illustration, currently confirmed net proceeds or future protection not yet received."
      ]
    ]
  },
  {
    "slug": "encrypted-backup-recovery",
    "nextSlug": "financial-data-handoff",
    "references": [
      {
        "url": "https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf#page=5",
        "zh": "CISA · StopRansomware Guide：备份与恢复",
        "en": "CISA · StopRansomware Guide: backup and recovery"
      },
      {
        "url": "https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-209.pdf#page=41",
        "zh": "NIST SP 800-209 · 存储基础设施安全指南：恢复保障",
        "en": "NIST SP 800-209 · Security Guidelines for Storage Infrastructure: restoration assurance"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix-pass/blob/5b36621cdce7ff041b5ce47fd119542344e18a10/docs/security.md",
        "zh": "Fundlix Pass · 安全模型与合成验证边界",
        "en": "Fundlix Pass · Security model and synthetic verification boundaries"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix-pass/blob/5b36621cdce7ff041b5ce47fd119542344e18a10/test/storage.test.mjs",
        "zh": "Fundlix Pass · 合成恢复回归测试",
        "en": "Fundlix Pass · Synthetic recovery regression tests"
      }
    ],
    "zh": [
      [
        "Fundlix Pass · 财务资料与记忆",
        "有一份加密备份，就等于能恢复家庭档案吗？",
        "从虚构家庭档案理解保密、完整、恢复目标与实际可恢复性为什么是四件事。"
      ],
      [
        "两份都完好的备份，哪份能恢复我想找的资料？",
        "假设某个家庭使用纯虚构资料练习备份。3 月 1 日的加密备份有两份样例记录；3 月 31 日的另一份备份有三份，因为期间增加了一份样例。两份备份都能通过正常授权方式打开，各自内容也完好。",
        "如果目标是恢复 3 月 31 日的三份记录，3 月 1 日那份尽管没有损坏，仍然不能满足目标。旧备份完整，不代表它是最新的，也不代表它包含全部需要的内容。"
      ],
      [
        "加密之外，还需要回答三个问题",
        "第一，保密性：资料是否只能经授权读取？第二，完整性：备份是否保持它应有的内容？第三，恢复目标：它是否对应需要的日期、版本与资料范围？第四，可恢复性：在需要时，能否实际通过获授权的正常流程取回并使用所需内容？",
        "美国 CISA 强调保留离线加密备份并定期测试恢复；NIST 存储安全指南也把完整恢复试验作为恢复保障的组成。这些要求说明保存副本和确认可以恢复不是同一件事。"
      ],
      [
        "一张独立记录让恢复结果有参照",
        "例如把预期恢复日期和资料范围另行保存，并在有可信完整验证回执的系统中，独立保留该回执。未来恢复时可以据此核对是否达到预期。只看记录数量、文件名或版本标签，不能证明内容一致。即便恢复了指定日期的备份，也不能保证此后所有更新均已包含。",
        "这里的参照必须来自原先可信状态，而不是仅凭当前待恢复副本自己声称的状态。出现不一致时，保留副本并请可信的服务支持人员协助确认，避免覆盖原始资料。"
      ],
      [
        "先用假资料做一次恢复练习",
        "选择自己控制的隔离练习环境与虚构样例，不使用真实账单、保单、口令或凭据。提前记下应该恢复的日期和资料范围，保留原件不覆盖，通过软件正常授权流程做一次恢复，核对预期记录和实际结果。记下测试日期、结果和仍未解决的问题。",
        "在真实资料上依赖某种恢复方式之前，还应确认正常使用所需的恢复条件和兼容工具得到妥善保护；切勿把真实访问凭据或敏感原始材料交给任意智能助手。"
      ],
      [
        "Pass 的公开实验证明了哪一部分？",
        "Fundlix Pass 公开测试使用合成资料验证独立留存的完整回执：正确的恢复副本可与先前留存的完整回执一致；较旧而内部仍完好的副本，单独检查自身也可能通过，却不能满足该预期回执。实验说明独立参照和恢复目标的重要性，而非证明任何真实家庭档案已安全保护。",
        "Pass 当前公开 alpha.1 属于早期合成验证阶段。本篇不是安全资格认证；不得据此将真实账单、保单、口令或凭据录入 Pass。拥有备份后仍要问：它能否恢复我需要的资料，而不只是一份能够打开的副本？"
      ]
    ],
    "en": [
      [
        "Fundlix Pass · Financial records & memory",
        "Does having an encrypted backup mean I can recover my family records?",
        "Use a fictional family archive to distinguish confidentiality, integrity, recovery objectives and actual recoverability."
      ],
      [
        "Two intact backups: which one restores the records I need?",
        "Imagine a family practising backups entirely with fictional material. An encrypted backup on March 1 contains two sample records; another on March 31 contains three, because a sample was added during the month. Both backups open through normal authorized access, and their respective contents remain intact.",
        "If the goal is to recover the three records as of March 31, the March 1 copy cannot meet it even though it is undamaged. An intact older backup does not establish that it is current or that it contains all required material."
      ],
      [
        "Three more questions matter beyond encryption",
        "First, confidentiality: can the records be read only with authorization? Second, integrity: has the backup retained its intended contents? Third, recovery objective: does it correspond to the required date, version and scope? Fourth, recoverability: can the required contents actually be retrieved and used through the normal authorized process when needed?",
        "The US CISA guidance calls for offline encrypted backups and periodic recovery tests; the NIST storage guidelines similarly treat full restoration testing as part of restoration assurance. Preserving a copy and verifying recovery are distinct activities."
      ],
      [
        "An independent record provides a point of comparison",
        "For example, retain a record of the expected recovery date and scope separately. Where a system provides a trustworthy complete verification receipt, retain that receipt independently. Later, it can help confirm whether recovery meets the intended objective. Counts, filenames and version labels alone do not establish matching contents. Restoring a dated backup does not establish that updates after that date are present.",
        "The comparison must originate from a previously trusted state, rather than relying only on what the copy being recovered says about itself. If something disagrees, preserve the copies and seek help from trusted support rather than overwriting original records."
      ],
      [
        "Practise recovery with fictional material first",
        "Choose an isolated practice environment you control and fictional sample files; do not use actual statements, policies, passwords or credentials. Note the expected recovery date and scope beforehand; preserve the originals without overwriting; perform a recovery using the software’s normal authorized process; compare expected and actual records. Record the test date, outcome and unresolved discrepancies.",
        "Before relying on a recovery method with real records, establish that the conditions and compatible tools needed for normal authorized recovery are appropriately protected. Never provide actual access credentials or sensitive original documents to an arbitrary AI assistant."
      ],
      [
        "What do the public Pass experiments establish?",
        "The public Fundlix Pass tests use synthetic records to verify an independently retained complete receipt: a correct restored copy can agree with the previously retained receipt, while an older copy that remains internally intact can pass a check of itself without satisfying that expected receipt. The experiment illustrates the importance of an independent reference and recovery target, not proof that any actual family archive is securely protected.",
        "The public Pass alpha.1 is at an early synthetic-validation stage. This article is not a security certification; do not put real statements, insurance policies, passwords or credentials into Pass on the basis of it. After making a backup, ask whether it can restore the records you need, rather than merely whether the copy can be opened."
      ]
    ]
  },
  {
    "slug": "subscription-costs",
    "nextSlug": "household-saving-rate",
    "references": [
      {
        "url": "https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions",
        "zh": "美国联邦贸易委员会 · 试用、自动续订与取消（英文）",
        "en": "FTC · Getting In and Out of Free Trials, Auto-Renewals, and Negative Option Subscriptions"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/c59b1074deea8eb7adf93b7531a0baa98e780fdc/test/subscription-break-even.test.mjs",
        "zh": "Fundlix · 订阅盈亏平衡合成测试",
        "en": "Fundlix · Synthetic subscription break-even tests"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/c59b1074deea8eb7adf93b7531a0baa98e780fdc/test/recurring-bill-annual-total.test.mjs",
        "zh": "Fundlix · 固定次数年度账单合成测试",
        "en": "Fundlix · Synthetic recurring-bill tests"
      }
    ],
    "zh": [
      [
        "Fundlix · 财富与人生",
        "一笔月费和年费怎么判断哪个更省？",
        "同样的服务，年费打七五折也不一定便宜。从实际需要几个月算起。"
      ],
      [
        "省 300 元，还是多花 300 元？",
        "假设一种虚构软件订阅，每月 100 元，预付一年 900 元。两种方案的服务范围、币种和其他费用相同，按月方案可以在月末停止，不收解约费，年费没有退款或抵扣。本篇仅比较首个 12 个月，不预测下年度续费价格。",
        "使用整年，月付为 100 × 12 = 1,200 元，年付为 900 元，少花 300 元，等于月付整年支出的 25%。如果实际只使用六个月，月付是 600 元，年付还是 900 元；原来看似优惠的年付反而多花 300 元。"
      ],
      [
        "临界点和“每月平均价”是两回事",
        "将 900 元除以 100 元，得到九个月。使用九个月时，两种支付方式均花 900 元；少于九个月，月付较低；超过九个月而不超过 12 个月，年付较低。这里“月份”是实际被计费的完整月数，并非打开软件的日数。",
        "假设另一项服务月付 20 元、年付 150 元，交叉点为 7.5 个月。只能整月收费时，七个月为 140 元，八个月为 160 元；不能因为四舍五入就把临界点当成八个月的平局。"
      ],
      [
        "年度预算不等于一定会支付",
        "一笔固定服务费 125 元，已确认计划一年支付 12 次，预算金额就是 125 × 12 = 1,500 元。如果只确认一次付款，其余月份续订未确定，就不应把 1,500 元记录为已经发生的支出。",
        "再考虑预付款的现金压力：年付在第一天就支付 900 元，月付只支付 100 元；即使预计十个月使用使年付更便宜，眼前可用现金和未来支出安排仍可能改变选择。"
      ],
      [
        "期限与取消条款可能改变结论",
        "若年付合同明确允许提前取消并按剩余完整月份退款，或者月付实际需要提前一个月通知、存在最低承诺期，前面的比较便需要用合同确认的净支出重新计算。免费试用、续费涨价、自动续订日期和取消生效日期也可能改变实际计费次数。美国 FTC 消费指南提醒读者弄清试用到期和自动续订条件，留存取消记录；具体权利以所在地法律及合同为准。",
        "写下相同服务的每次付款金额、确认的计费次数、最低期限、取消或退款规则、首笔扣款日和续订日。不要将营销文案当作退款承诺，也不要为了已经付出的不可退费用继续使用不需要的服务。"
      ],
      [
        "可以自己复算的公开例子",
        "Fundlix 当前公开源码的合成回归使用 100 元月费、900 元年费、六个月预期使用，得到 600.00 与 900.00；九个月平局，十二个月年付较低。另一个年度账单合成回归明确只乘输入金额与付款次数，以 125 元和十二次得出 1,500 元，不预测实际支付。这是公开源代码的教学证据，不能证明这些能力已经通过线上产品验收。"
      ]
    ],
    "en": [
      [
        "Fundlix · Wealth & life",
        "How can I tell whether a monthly or annual subscription is cheaper?",
        "A 25% annual discount does not always save money. Start with how many months you actually need."
      ],
      [
        "Save CNY 300 or spend CNY 300 more?",
        "Imagine a fictional service costing CNY 100 per month or CNY 900 prepaid for one year. Assume equal service scope, currency and other fees, monthly cancellation effective at month-end without a penalty, and no annual refund or credit. Compare only the first 12 months, not next year’s renewal price.",
        "For a full year the monthly plan costs 100 × 12 = CNY 1,200. Annual prepayment costs 900, saving 300, or 25% of the full-year monthly cost. If used for six months, monthly payments cost 600 and prepayment still costs 900: the initial discount instead costs an extra CNY 300."
      ],
      [
        "Break-even is not the advertised average monthly price",
        "Divide 900 by 100 and the break-even is nine months. At nine months both plans cost CNY 900. Monthly costs less below that duration; annual costs less above it within 12 months. Months here are whole billed months, not days spent using the service.",
        "Another example costs CNY 20 per month or CNY 150 per year. The breakpoint is 7.5 months. When billed in whole months, seven cost 140 and eight cost 160. Rounding the breakpoint to eight months does not make eight a tie."
      ],
      [
        "An annual budget is not a payment prediction",
        "A fixed service fee of CNY 125 planned for 12 confirmed payments totals 125 × 12 = CNY 1,500. If only one payment is confirmed and subsequent renewals are uncertain, do not record 1,500 as spending already incurred.",
        "Prepayment also uses cash earlier: the annual plan requires 900 immediately, while a monthly plan starts with 100. Even if ten months of expected use makes annual cheaper, available cash and future obligations may change the decision."
      ],
      [
        "Term and cancellation conditions can change the answer",
        "If the annual contract explicitly refunds remaining whole months on early cancellation, or the monthly contract requires a month of notice or a minimum commitment, recalculate using confirmed contractual net costs. Trial expiry, renewal prices, automatic renewals and the effective cancellation date may all change billed months. US FTC consumer guidance explains how to check trial and renewal terms and retain cancellation records; local rights depend on the applicable law and contract.",
        "List equivalent services, each payment amount, confirmed billing frequency, minimum term, cancellation and refund rules, first charge date and renewal date. Marketing language is not a refund promise. A non-refundable past payment alone is not a reason to keep using something you no longer need."
      ],
      [
        "A public example you can reproduce",
        "The current public Fundlix source includes synthetic regressions with a 100 monthly price, 900 annual price and six months of expected use, returning 600.00 and 900.00; nine months tie and twelve favor annual. A separate recurring-bill regression multiplies only the supplied amount and count: 125 × 12 = 1,500, not a prediction of actual payments. These public source tests are educational evidence, not live-product qualification."
      ]
    ]
  },
  {
    "slug": "household-saving-rate",
    "nextSlug": "cash-calendar",
    "references": [
      {
        "url": "https://www.bea.gov/data/income-saving/personal-saving-rate",
        "zh": "美国经济分析局 · 个人储蓄率（宏观统计口径）",
        "en": "U.S. Bureau of Economic Analysis · Personal Saving Rate (macroeconomic measure)"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/c59b1074deea8eb7adf93b7531a0baa98e780fdc/src/household/facts.mts",
        "zh": "Fundlix · 家庭现金流单月统计口径",
        "en": "Fundlix · Household monthly cash-flow definitions"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/c59b1074deea8eb7adf93b7531a0baa98e780fdc/src/household/cashflow-period.mts",
        "zh": "Fundlix · 家庭期间现金流汇总",
        "en": "Fundlix · Household cash-flow period aggregation"
      }
    ],
    "zh": [
      [
        "Fundlix · 财富与人生",
        "我每月还了贷款又转钱到理财账户，到底存下多少？",
        "把收入、消费、利息、偿还本金和内部转账分开，再算家庭储蓄率。"
      ],
      [
        "现金余额只增加五千，真的只存下五千吗？",
        "虚构家庭一月份实际到账的税后收入 20,000 元，生活消费 12,000 元，另有贷款利息 1,000 元、偿还本金 2,000 元。假设没有其他现金流。收入扣除消费和利息后的储蓄 = 20,000 − 12,000 − 1,000 = 7,000 元，储蓄率为 7,000 ÷ 20,000 = 35%。",
        "本金还款使现金减少 2,000 元，同时等额减少负债；它不是新增消费。在还本金以后，家庭当月现金净增加 5,000 元。忽略资产价格变化、费用等因素，偿还本金和剩余现金共同体现这 7,000 元储蓄。若将其中 3,000 元从自己的银行卡转到自己的理财现金账户，银行账户只增加 2,000 元，但合并两个账户后的现金仍增加 5,000 元。内部转账既不是新收入，也不是消费。"
      ],
      [
        "二月份收入变了，期间储蓄率该怎么算？",
        "二月税后收入 10,000 元，消费 7,000 元，贷款利息 1,000 元、偿还本金 2,000 元，忽略其他现金流。储蓄 2,000 元，储蓄率 20%，还本金后现金净增加为零。",
        "两个月的储蓄率不能直接取 (35% + 20%) ÷ 2 = 27.5% 当作期间储蓄率。实际合计收入为 30,000 元、储蓄为 9,000 元，所以期间储蓄率 = 9,000 ÷ 30,000 = 30%。27.5% 是两个等权月度比率的平均，各个月收入不同，回答的是另一件事。"
      ],
      [
        "分母没有收入时怎么办？",
        "如果三月暂时没有收入，但支付 5,000 元消费，不计其他项目，储蓄为 −5,000 元。这个月的储蓄率没有可用的正收入分母，不应写作 0% 或 −100%。完整已确认的零收入月份可以纳入更长期间金额汇总，只要期间总收入为正。若整个期间缺少必要收入或消费资料，应明确缺口，不能把未记录的金额当作零。"
      ],
      [
        "给自己做一张两种口径的表",
        "每月分别列税后实际收入、消费、利息、偿还本金、合并账户内的内部划转和仍缺的资料。计算储蓄金额 = 收入 − 消费 − 利息，偿还本金后现金净变化 = 储蓄 − 本金。本篇简化示例不计其他外部现金流、投资估值变动及税务调整；若实际有这些项目，要根据一致的定义另行核算。",
        "美国经济分析局公布的宏观个人储蓄率也以可支配收入为分母，不过其统计项目、权责发生制与家庭现金账并不完全相同。本篇不是把统计局指标直接套用到个人账单，也不提供普适的理想储蓄率。"
      ],
      [
        "公开产品代码如何处理？",
        "Fundlix 当前公开源码将收入、消费、利息、本金与内部转账列为不同项目，并分别计算储蓄与偿还本金后的余额；期间统计先汇总金额，再用正的合计收入作为分母，缺必要信息会标出未知。上述是独立家庭记录口径的可复算教学案例，不代表真实家庭的完整资产负债账或线上能力已经验收。"
      ]
    ],
    "en": [
      [
        "Fundlix · Wealth & life",
        "I repay debt and transfer money to an investment account. How much did I actually save?",
        "Separate income, spending, interest, principal payments and internal transfers before calculating household saving."
      ],
      [
        "If the cash balance grew by CNY 5,000, did I save only that much?",
        "A fictional household receives CNY 20,000 after tax in January, spends 12,000 on living costs, and pays 1,000 in loan interest and 2,000 in principal. Assume no other cash flows. Saving after consumption and interest is 20,000 − 12,000 − 1,000 = CNY 7,000. Its saving rate is 7,000 ÷ 20,000 = 35%.",
        "Repaying 2,000 in principal reduces cash but also reduces debt by the same amount; it is not new consumption. Cash increases by 5,000 after principal. Ignoring valuation changes and other charges, both principal reduction and the remaining cash reflect the 7,000 saved. If 3,000 is transferred from a bank account to the household’s own investment cash account, the bank balance increases by only 2,000, but consolidated cash still rises by 5,000. Internal transfers are neither new income nor consumption."
      ],
      [
        "How do we average the saving rate when income changes?",
        "February has after-tax income of 10,000, consumption of 7,000, interest of 1,000 and principal payment of 2,000, with no other cash flows. Saving is 2,000, the saving rate is 20%, and the cash increase after principal is zero.",
        "Do not treat (35% + 20%) ÷ 2 = 27.5% as the combined period saving rate. Total income across the two months is 30,000 and saving is 9,000, so the period saving rate is 9,000 ÷ 30,000 = 30%. The 27.5% is an equal-weight average of two monthly ratios; because monthly incomes differ, it answers a different question."
      ],
      [
        "What if there is no income?",
        "If March has no income and CNY 5,000 in consumption with no other items, saving is −5,000. The saving rate for that month has no positive income denominator; do not report 0% or −100%. A complete, confirmed zero-income month may be included in longer-period amount totals provided total period income is positive. If the necessary income or spending evidence is missing, disclose the gaps instead of treating unrecorded amounts as zero."
      ],
      [
        "Make a monthly table with both measures",
        "List actual after-tax income, consumption, interest, principal repayments, transfers within the consolidated household and missing evidence. Saving = income − consumption − interest; cash change after principal = saving − principal. These simplified examples omit other external cash flows, investment valuation changes and tax adjustments; where present, reconcile them separately with consistent definitions.",
        "The US Bureau of Economic Analysis uses disposable income as the denominator for its macroeconomic personal saving rate, but its statistical components and accrual-based conventions differ from a household cash ledger. This lesson does not apply that aggregate statistic directly to individual bank statements or prescribe a universal ideal saving rate."
      ],
      [
        "How does the public product code approach this?",
        "Current public Fundlix source records income, spending, interest, principal and internal transfers separately and calculates saving and balances after principal. Period aggregation sums amounts before dividing by positive total income and marks missing required information as unknown. These synthetic calculations illustrate a consistent household-record measure, not a full household balance sheet or proof of live-product qualification."
      ]
    ]
  },
  {
    "slug": "fund-share-class-costs",
    "nextSlug": "account-returns",
    "references": [
      {
        "url": "https://www.csrc.gov.cn/shenzhen/c105614/c1575407/content.shtml",
        "zh": "深圳证监局 · 基金的手续费是如何计算的？",
        "en": "CSRC Shenzhen · How are fund fees calculated? (Chinese)"
      },
      {
        "url": "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/mutual-fund-and-etf-fees-and-expenses-investor-bulletin",
        "zh": "美国 SEC 投资者教育 · 共同基金与 ETF 费用（英文）",
        "en": "Investor.gov · Mutual Fund and ETF Fees and Expenses – Investor Bulletin"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix-data/blob/c9c16aae88d1220f58a573c17a87fdd8dbbeb096/test/fund-fee-notice.test.mjs",
        "zh": "Fundlix Data · 年度基金费率公告合成测试",
        "en": "Fundlix Data · Synthetic fund fee-notice tests"
      }
    ],
    "zh": [
      [
        "Fundlix · 金融知识",
        "同一只基金，A 类和 C 类哪个持有成本更低？",
        "从买入、持续持有到赎回，把不同收费阶段放到同一张账上，避免费用重复扣除。"
      ],
      [
        "免申购费，就一定更便宜吗？",
        "假设有两种虚构基金份额，底层投资组合相同。你准备投入 10,000 元，两类份额的共同管理费、托管费及其他成本暂时一致。A 类买入时一次性支付 30 元申购费；C 类不收申购费，但额外按每年 0.20% 计提销售服务费。",
        "先假设两类均免赎回费，投资期间平均计费资产都近似为 10,000 元，暂不计资金时间价值、市场波动和复利差异。下文比较的是两类之间的差异成本，并非所有费用。"
      ],
      [
        "持有半年与两年，哪一类的差异成本更低？",
        "持有半年，A 类已支付 30 元；C 类的额外持续费用估算为 10,000 × 0.20% × 0.5 = 10 元。在这些假设下，C 类少支付约 20 元。",
        "仅在假设连续计费两年的模型中，C 类这项费用约为 10,000 × 0.20% × 2 = 40 元，A 类反而少支付约 10 元。两类差异成本的近似交叉点为 30 ÷ 20 = 1.5 年。",
        "若第二年已停止计费，就不会出现这个交叉点。上述交叉点只适用于连续收费的教学假设，并非适用于所有基金的经验规则。实际前端申购费如果从申购金额中扣除，会减少投资本金；持续费用按照真实基金资产、净值变化及合同规则计提。精确比较需要考虑市场回报以及两类份额实际净值路径。"
      ],
      [
        "如果赎回也要收费呢？",
        "再假设六个月时 A 类免赎回费，而 C 类根据虚构合同需额外支付 30 元赎回费。C 类差异成本变成 10 + 30 = 40 元，高于 A 类的 30 元。仅凭申购费和持续费计算的交叉点还不足以确定真实成本。",
        "份额的赎回费可能与持有期限、确认日期有关。还要核对真实销售渠道的申购折扣、最低费用及转换业务规则。A、C 等字母并不保证固定收费模式，应以该份额适用的基金合同、招募说明书和有效公告为准。"
      ],
      [
        "为什么不能从基金实际收益再扣一次管理费？",
        "深圳证监局的投资者教育资料说明，基金管理费、托管费和销售服务费从基金资产中计提，已公布的基金净值体现这些费用。根据实际基金净值算历史回报时，不能把已经计入净值的费用再减一次；真实账户另付的交易费用则应按实际金额另计。",
        "如果从尚未扣持续费用的未来收益假设开始测算，则可按适用规则估计未来费用和结果。这两种计算起点不同，不能混用。"
      ],
      [
        "费率还可能变化",
        "Fundlix Data 的公开合成测试中，某个虚构份额原先公布的管理费率为每年 0.50%，后来公告改为 0.40%，之后更正为 0.45%。选择哪一个费率取决于具体份额、费用类型、生效日期和当时能够知道的公告版本。",
        "该公开源码只选择适用的年度费率证据，不计算真实投资者的申购、赎回成本或账户节省金额。上述 10,000 元计算是独立教学示例，不是产品报价，不证明线上业务已经验收，也不推荐任何具体份额。下次看见免申购费，先问持有多久，买入、持有和退出有哪些费用，以及这些费用是否已经反映在所用的净值中。"
      ]
    ],
    "en": [
      [
        "Fundlix · Finance",
        "Which share class costs less: Class A or Class C?",
        "Compare buying, holding and redeeming on the same basis without deducting ongoing fund charges twice."
      ],
      [
        "Does a fund with no purchase charge necessarily cost less?",
        "Imagine two fictional share classes investing in the same portfolio. You are prepared to invest CNY 10,000. Assume their common management, custody and other charges are identical. Class A incurs a one-time purchase charge of CNY 30; Class C has no purchase charge but an additional annual sales-service fee of 0.20%.",
        "Initially assume no redemption charges, average fee-assessed assets of approximately CNY 10,000 for both classes, and ignore the time value of money, market fluctuations and compounding differences. We compare the differential costs between classes, not every expense."
      ],
      [
        "How do the differential costs change over six months and two years?",
        "Over six months, Class A pays CNY 30; Class C’s additional ongoing charge is approximately 10,000 × 0.20% × 0.5 = CNY 10. Under these assumptions, Class C incurs approximately CNY 20 less.",
        "Only if the fee accrues for both full years does it reach approximately 10,000 × 0.20% × 2 = CNY 40, and Class A incurs about CNY 10 less. The approximate crossover is 30 ÷ 20 = 1.5 years.",
        "If charging stops after year one there is no crossover. This crossover applies only to the fictional fees and approximate average assessment base used here. It is not a universal rule for choosing share classes. If an upfront fee is deducted from the subscription amount, it reduces investment principal; ongoing fees depend on actual fund assets, NAV changes and contractual rules. A precise comparison must account for market returns and each class’s actual NAV path."
      ],
      [
        "What if redemption also incurs a charge?",
        "Suppose Class A has no redemption charge after six months but Class C incurs another CNY 30 under the fictional contract. Class C’s differential costs become 10 + 30 = CNY 40, exceeding Class A’s 30. A crossover based solely on purchase and ongoing charges is insufficient.",
        "Redemption charges may depend on holding period and confirmation dates. Verify distribution-channel discounts, minimum fees and conversion rules. Letters such as A and C do not guarantee a fixed price structure; check the applicable contract, prospectus and effective disclosures for the particular share class."
      ],
      [
        "Why should I not deduct management fees twice?",
        "Investor education published by the Shenzhen office of the China Securities Regulatory Commission explains that management, custody and sales-service charges accrue against fund assets and are reflected in published NAV. When calculating historical returns from actual fund NAV, do not deduct those same charges a second time; transaction charges paid directly by the account should be accounted for separately as actually incurred.",
        "When projecting from hypothetical future returns before ongoing charges, estimate future expenses and outcomes using applicable rules. The two calculations start from different bases and must not be mixed."
      ],
      [
        "Fee rates may change, too",
        "Fundlix Data’s public synthetic tests show an imaginary share class originally reporting a management fee of 0.50% per year, announcing a reduction to 0.40%, and then correcting that disclosure to 0.45%. Choosing a rate depends on the exact share class, fee type, effective date and disclosure version known at the time.",
        "The public implementation selects applicable annual-rate evidence. It does not calculate an investor’s purchase or redemption charges or account-level savings. The CNY 10,000 illustration is independent educational material, not a product quote, evidence of live business qualification or a recommendation for a specific share class. When a fund advertises no purchase charge, ask how long you expect to hold it, which charges apply when buying, holding and selling, and which are already reflected in the NAV."
      ]
    ]
  },
  {
    "slug": "medical-deductible",
    "nextSlug": "insurance-policy-records",
    "references": [
      {
        "url": "https://education.ia.org.hk/en/product/medical-insurance.html",
        "zh": "香港保监局 · 医疗保险产品（英文）",
        "en": "Hong Kong Insurance Authority · Insurance products: Medical insurance"
      },
      {
        "url": "https://www.ia.org.hk/en/medical_insurance/tips_on_making_claims.html",
        "zh": "香港保监局 · 医疗保险理赔注意事项（英文）",
        "en": "Hong Kong Insurance Authority · Tips on making claims"
      },
      {
        "url": "https://www.healthcare.gov/glossary/deductible/",
        "zh": "HealthCare.gov · Deductible（免赔额）",
        "en": "HealthCare.gov · Deductible"
      },
      {
        "url": "https://www.healthcare.gov/glossary/co-insurance/",
        "zh": "HealthCare.gov · Coinsurance（共同保险）",
        "en": "HealthCare.gov · Coinsurance"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/c59b1074deea8eb7adf93b7531a0baa98e780fdc/test/deductible-balance.test.mjs",
        "zh": "Fundlix · 剩余免赔额合成测试",
        "en": "Fundlix · Synthetic deductible-balance tests"
      }
    ],
    "zh": [
      [
        "Fundlix · 财富与人生",
        "医疗险免赔额只剩 800 元，怎么还是没全赔？",
        "分别检查已获认可的免赔金额、当次医疗费用资格、赔付比例与限额。"
      ],
      [
        "明明快过了免赔门槛，为什么还要自己付钱？",
        "假设一份虚构报销型医疗保险，合同规定每个保单年度累计免赔额为 2,000 元。在同一保单年度，保险公司已经确认有 1,200 元可计入这项免赔额。所以剩余免赔额 = max(0, 2,000 − 1,200) = 800 元。",
        "看起来好像接下来只需要再付 800 元，其他医疗开支就能由保险公司报销。但这个 800 元只回答了一个问题：指定的累计免赔门槛还剩多少。"
      ],
      [
        "账单金额不等于符合保障条件的金额",
        "假设同一虚构家庭又收到一张 3,000 元医疗账单。其中保险公司确认 2,200 元符合这份合同的报销条件，其余 800 元不符合。",
        "再假设剩余免赔额为 800 元；扣完免赔额后保险公司承担符合条件金额的 80%；本次适用的剩余保险给付限额为 1,000 元；合同规定按上述次序计算，不考虑其他保障或费用项目。",
        "先从符合条件的 2,200 元扣除剩余免赔额 800 元，得到 1,400 元。按 80% 赔付计算为 1,400 × 80% = 1,120 元。本次剩余给付限额为 1,000 元，所以在这个虚构合同假设下，保险公司赔付 1,000 元，家庭承担 3,000 − 1,000 = 2,000 元。剩余免赔额不是家庭自付金额的上限。"
      ],
      [
        "哪些钱可以计入免赔额？",
        "不能仅凭过去花掉的医疗费自动计算。若此前实际支付医疗费 1,500 元，但保险公司仅确认其中 1,200 元可计入这项免赔额，累计金额应为获确认的 1,200 元，而不是全部实际花费。",
        "还需要核对保单年度、被保险人及免赔额适用范围。年度累计免赔额与每次事故、每次住院或不同保障项目的免赔规则不能混算。若保险合同、理赔资格或已确认累计金额尚未核实，应明确保留未知，不能因为数字看起来合理就补全结果。"
      ],
      [
        "免赔额变为零，也不意味着所有医疗费用都能获赔",
        "香港保险业监管局的医疗保险资料提醒读者核对保障范围、各项赔偿限额、赔偿方式及免赔额，并说明医疗支出并非必然符合合同条件。美国 HealthCare.gov 对 deductible 和 coinsurance 的定义也说明，达到免赔门槛之后仍可能有按比例承担的费用。",
        "不同国家和地区的保险规则可能不同。本篇特意给出虚构合同的计算顺序与限额，不是任何真实保单条款的解释，不意味着所有医疗险都采用相同计算顺序或具有这种赔付限额。"
      ],
      [
        "Fundlix 的公开小工具能确认哪一步？",
        "Fundlix 当前公开 deductible-balance 的合成例输入年度免赔额 2,000 元及已确认累计金额 1,200 元，输出剩余 800 元；累计认可金额达到或超过年度额时，剩余额为零。",
        "工具计算的是免赔额余额，不负责判断医疗费用是否符合保障条件，不审核理赔，也不计算实际保险赔付。这是合成代码测试，不代表线上保险业务已验收。做预算时，把免赔额范围、已获确认累计额、当次费用资格、赔付比例和可用限额分别记录，向保险公司核实未知部分。真实赔付以保险合同及保险公司的正式审查结果为准。"
      ]
    ],
    "en": [
      [
        "Fundlix · Wealth & life",
        "Only CNY 800 remains on my medical deductible. Why is the rest not fully reimbursed?",
        "Distinguish deductible credits, eligibility for the current bill, the reimbursement proportion and applicable limits."
      ],
      [
        "Why am I still paying when the deductible is nearly met?",
        "Imagine a fictional reimbursement-based medical policy with a CNY 2,000 cumulative deductible for each policy year. During the same policy year the insurer has confirmed that CNY 1,200 counts towards satisfying this deductible. The remaining deductible is max(0, 2,000 − 1,200) = CNY 800.",
        "It may sound as though, once another 800 is paid, every remaining medical expense will be reimbursed. But CNY 800 answers only how much of the specified cumulative deductible remains unsatisfied."
      ],
      [
        "A medical bill is not the same as covered eligible expenses",
        "Suppose the same fictional household receives another CNY 3,000 medical bill. The insurer confirms that 2,200 qualifies under the contract and 800 does not.",
        "Assume the remaining deductible is 800; after that deductible, the insurer covers 80% of eligible expenses; the applicable remaining insurer payment limit is 1,000; the fictional contract uses this calculation order, and no other benefits or charges apply.",
        "First subtract the remaining deductible of 800 from eligible expenses of 2,200, leaving 1,400. At an 80% reimbursement rate, 1,400 × 80% = CNY 1,120. Only 1,000 of the insurer payment limit remains, so under these fictional contractual assumptions the insurer pays 1,000 and the household pays 3,000 − 1,000 = CNY 2,000. A remaining deductible is not a ceiling on total household out-of-pocket costs."
      ],
      [
        "Which expenses count towards the deductible?",
        "Do not automatically add up previous medical bills. If the household previously paid 1,500 for medical care but the insurer confirmed that only 1,200 qualifies towards this deductible, use the credited 1,200 rather than total past expenditure.",
        "Check the policy year, insured person and scope of the deductible. An annual cumulative deductible is not interchangeable with a per-incident, per-admission or item-specific deductible. If the contract, claim eligibility or credited amount is unverified, report the unknown rather than guessing."
      ],
      [
        "A zero remaining deductible does not mean every expense is reimbursable",
        "Hong Kong’s Insurance Authority encourages consumers to examine coverage, benefit limits, reimbursement arrangements and deductibles, and notes that not all medical expenses necessarily qualify under contractual conditions. HealthCare.gov’s definitions of deductible and coinsurance also explain why percentage cost-sharing can remain after a deductible is met.",
        "Insurance rules differ across jurisdictions. This lesson uses a deliberately specified fictional contract with its own calculation sequence and benefit limit, not an interpretation of actual policy terms or a claim that all medical insurance contracts use this sequence or limit."
      ],
      [
        "What can Fundlix’s public calculation establish?",
        "The current public Fundlix deductible-balance synthetic example takes a CNY 2,000 annual deductible and 1,200 already credited, returning CNY 800 remaining. When credited amounts reach or exceed the annual amount, the balance is zero.",
        "The tool calculates the deductible balance only. It does not determine medical eligibility, adjudicate claims or calculate actual insurance reimbursement. The synthetic source test does not establish live insurance business qualification. For budgeting, record deductible scope, confirmed credits, current eligible expenses, reimbursement proportion and available limits separately, and confirm unknowns with the insurer. Actual claims depend on the insurance contract and the insurer’s formal assessment."
      ]
    ]
  },
  {
    "slug": "real-purchasing-power",
    "nextSlug": "financial-independence",
    "references": [
      {
        "url": "https://www.stats.gov.cn/zs/tjws/zytjzbqs/jmxxggzs/202409/t20240910_1956353.html",
        "zh": "国家统计局 · CPI 的含义及货币购买力",
        "en": "National Bureau of Statistics of China · CPI and purchasing power (Chinese)"
      },
      {
        "url": "https://www.stats.gov.cn/zs/tjws/zytjzbqs/jmxxggzs/202411/t20241127_1957589.html",
        "zh": "国家统计局 · CPI 的篮子与权数",
        "en": "National Bureau of Statistics of China · CPI baskets and weights (Chinese)"
      },
      {
        "url": "https://fred.stlouisfed.org/blog/2022/05/constructing-ex-ante-real-interest-rates-on-fred/",
        "zh": "圣路易斯联储 FRED · 实际利率的精确公式与预期、实际通胀",
        "en": "Federal Reserve Bank of St. Louis · The exact real-rate formula and expected versus realized inflation"
      },
      {
        "url": "https://www.bls.gov/cpi/factsheets/averages-and-individual-experiences-differ.htm",
        "zh": "美国劳工统计局 · 为什么家庭的价格体验不同于总体 CPI",
        "en": "U.S. Bureau of Labor Statistics · Why individual inflation experiences differ"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/docs/plan/retirement-scenarios.zh-CN.md#计算约定",
        "zh": "Fundlix v2.3.2 · 退休情景试算及名义收支口径",
        "en": "Fundlix v2.3.2 · Retirement scenario and nominal cash-flow conventions (Chinese)"
      }
    ],
    "zh": [
      [
        "Fundlix · 金融知识",
        "账户涨了 3%，东西贵了 5%，为什么财富反而少了？",
        "用同一笔钱比较名义收益率与实际购买力，再把家庭消费结构和未来支出放进财富计划。"
      ],
      [
        "多了 300 元，为什么还是少了？",
        "假设你起初有 10,000 元，一年后账户增至 10,300 元，没有追加或取走资金。这一年名义净收益率为 3%。但去年同样的生活物品今年要花 10,500 元才能买齐。",
        "现在的 10,300 元还能买到原来整篮子的多少？10,300 ÷ 10,500 ≈ 98.10%。若按起初的价格来衡量，账户只相当于 9,809.52 元。名义上多了 300 元，原有消费篮子中的购买力却少了约 190.48 元。",
        "这里的 3% 和 5% 都是假设，不是当前利率、实际通胀数据或某种产品承诺。假定净收益已经扣除适用费用和税费，所有金额为人民币。"
      ],
      [
        "实际收益率究竟怎样算？",
        "名义收益率告诉我们钱变成了多少；实际收益率回答这些钱按同一起点价格能换来多少商品和服务。要让分子和分母采用同一个价格尺度，应该把资产增长倍数除以价格增长倍数。",
        "设名义收益率为 r，同一期间的价格涨幅为 π，则实际收益率 = (1+r) ÷ (1+π) − 1。本例为 1.03 ÷ 1.05 − 1 ≈ −1.90%。常见的 3% − 5% = −2% 只是近似，低利率、低通胀时通常比较接近，不能把它当成精确公式。",
        "计算历史实际收益，要使用对应资产计价货币、消费口径和同一期间已经观测到的价格变化。拿未来通胀的假设算出的实际收益只是情景估计；不能把一年的收益与某个单月环比直接相比。"
      ],
      [
        "为什么同样的通胀数据，有人觉得压力更大？",
        "国家统计局的 CPI 依据有代表性的商品和服务、以及居民消费支出权重来刻画总体价格变化。总体 CPI 并非每个家庭的精确生活成本指数。",
        "想象两个家庭，各有一个初始价值 10,000 元的消费篮子。两类消费的假设价格变化相同：第一类涨 6%，第二类不变；假设原有购买数量与品质都不变。",
        "甲在第一类花 7,000 元、第二类花 3,000 元；保持原消费需要 7,000 × 1.06 + 3,000 = 10,420 元，涨 4.20%。乙分别花 2,000 元和 8,000 元；现在要 10,120 元，涨 1.20%。",
        "若两人的钱都从 10,000 元增为 10,300 元，按各自消费篮子计算，甲的实际收益约为 −1.15%，乙约为 +1.78%。同样的名义回报，对不同家庭可能有不同的购买力结果。",
        "实际支出提高还可能是数量、品质或消费习惯变了。用支出金额的增长代替固定消费量的价格变化，会把生活方式变化混进通胀。上述两类篮子只是家庭预算敏感度练习，不是官方 CPI 的编制方法。"
      ],
      [
        "把今天的目标写进十年后的计划",
        "假设一个家庭现在每月需要 5,000 元基本生活费，养老金假设固定为每月 3,000 元，不随物价调整。今天每月需要从资产领取 2,000 元。",
        "如果基本生活费每年上涨 5%，第二年的同等生活水平需要 5,250 元，从资产领取 2,250 元。十年后，同样的消费需要 5,000 × 1.05^10 ≈ 8,144.47 元；固定养老金仍为 3,000 元，名义月缺口约为 5,144.47 元。",
        "这不是未来十年的物价或养老金预测。它提醒我们，对于长期目标，先明确金额表示今天的购买力还是未来支付的名义金额。养老金可能按政策调整、家庭开支也会变化，应该在假设里分别记录，而非简单套用同一涨幅。"
      ],
      [
        "用同一种货币尺度试算，不要重复扣通胀",
        "可以做一张未来名义现金流表：每年调整需要的生活费，资产用名义净收益率增长，固定收入保持名义金额。另一种表达是把所有未来收入、支出与资产都折算成今天的价格，用相应实际收益率计算。忽略舍入差异时，两种尺度描述的是同一个情景。",
        "不能在名义生活费已经随通胀上调的表里，再把名义资产收益率直接改成扣过同一通胀的实际收益率；那会重复计入一遍价格变化。也不能把十年前的工资和今天的账单当作同一购买力尺度。",
        "Fundlix v2.3.2 的公开退休情景计算器采用第一种表达：根据给定的 annualInflationBps 每个年龄年调整一次基本生活费，固定工资、养老金和储蓄额不会自动调涨，收益按名义数值结算。它不自动获取家庭自己的物价涨幅，也不推断养老金政策或未来市场回报。源码的命令行试算只核对显式输入情景，不代表线上账户连接。"
      ],
      [
        "下次查账户时，多做一个小检查",
        "在电子表格中，把当前余额、未来余额和对应价格指数写在三列。例如 A2=10000、B2=10300、C2=1.05。用 =B2/C2 得到起点价格的余额约 9809.52，再用 =B2/(A2*C2)-1 得到实际收益率约 −1.90%。",
        "如果为一个明确目标存钱，比如预计十年后维持今天每月 5,000 元的生活水平，再把消费、固定收入、价格假设、时间和税费分别列出。用多个合理假设比较，不必先猜一个精准的未来通胀率。",
        "购买力没有增长不等于这笔钱不值得持有：短期支付能力、资金安全与流动性也有价值。关键是先知道要保住的是余额、生活水平，还是某个有日期的支付目标，再选择合适的比较口径。"
      ]
    ],
    "en": [
      [
        "Fundlix · Finance",
        "My account gained 3%, but prices rose 5%. Why did I become poorer in real terms?",
        "Compare nominal returns and purchasing power using the same money, then bring household spending patterns and future expenses into a wealth plan."
      ],
      [
        "An extra CNY 300, yet less to spend",
        "Imagine you start with CNY 10,000 and finish the year with 10,300, with no deposits or withdrawals. Your annual nominal net return is 3%. But the same collection of goods and services that cost 10,000 last year now costs 10,500.",
        "What proportion of that original basket can 10,300 buy today? 10,300 ÷ 10,500 ≈ 98.10%. At the initial price level, your account is worth only CNY 9,809.52. The cash balance grew by 300, but its purchasing power over the original basket fell by about 190.48 in initial-price yuan.",
        "Both rates are fictional assumptions, not today's interest rates, observed inflation or a product promise. Assume the nominal net return already accounts for applicable fees and taxes. All amounts are in CNY."
      ],
      [
        "How do you calculate the real return?",
        "A nominal return tells you how much money you have. A real return measures what it can buy at a common price level. Put the asset and the price level on the same basis by dividing the asset's growth factor by the price growth factor.",
        "Let r denote the nominal return and π the price increase over the same period. Real return = (1+r) ÷ (1+π) − 1. Here, 1.03 ÷ 1.05 − 1 ≈ −1.90%. Subtracting 5% from 3% gives −2%; this is a useful approximation at relatively low rates, not the exact formula.",
        "For a historical real return, use observed price changes matching the asset's denomination, consumption basis and time window. A forecast of future inflation instead gives a conditional scenario. Do not compare a full year's return directly with one month's price change."
      ],
      [
        "Why can households experience different price increases?",
        "China's National Bureau of Statistics measures broad consumer price changes using representative goods and services with household expenditure weights. An aggregate CPI is not an exact cost-of-living index for any individual family.",
        "Imagine two households, each with an initial CNY 10,000 consumption basket. In the same fictional price environment, the first category rises 6% and the second stays flat. Keep the original quantities and quality unchanged.",
        "A spends 7,000 on the first category and 3,000 on the second. The same basket now costs 7,000 × 1.06 + 3,000 = 10,420, up 4.20%. B spends 2,000 and 8,000 respectively; its basket now costs 10,120, up 1.20%.",
        "If both accounts grow from 10,000 to 10,300, their real returns relative to their own baskets are about −1.15% for A and +1.78% for B. The same nominal return can produce different purchasing-power outcomes.",
        "Actual expenditure can also grow because quantities, quality or buying habits change. Using the increase in total expenditure as inflation would mix spending choices with the prices of unchanged quantities. The two-category example is a household budget sensitivity exercise, not an official CPI methodology."
      ],
      [
        "Put today's spending goal ten years into the future",
        "Consider a household that currently needs 5,000 a month for basic living expenses, with an assumed fixed pension of 3,000 a month that does not adjust to prices. The current amount required from assets is 2,000 a month.",
        "If basic living costs rise 5% annually, the second year's equivalent expenses are 5,250, requiring 2,250 from assets. Ten years later the same consumption costs 5,000 × 1.05^10 ≈ 8,144.47; with the pension still fixed at 3,000, the nominal monthly gap is about 5,144.47.",
        "This is neither a ten-year inflation forecast nor a pension forecast. For long-term goals, clarify whether an amount describes today's purchasing power or nominal future payments. Pensions may be adjusted under applicable policy and household expenses may change; model those assumptions separately rather than imposing the same growth rate on both."
      ],
      [
        "Use one consistent price basis; don't subtract inflation twice",
        "One option is a future nominal cash-flow schedule: adjust living expenses each year, grow assets using nominal net returns and keep fixed nominal income unchanged. Another is to restate every future income, expense and asset amount in today's prices, using the corresponding real return. Ignoring rounding differences, these express the same scenario.",
        "If nominal living expenses already rise with inflation, do not also replace the nominal asset return with the real return adjusted for the same inflation. That counts the price change twice. Nor should you compare wages from ten years ago with today's bills as if prices were unchanged.",
        "Fundlix v2.3.2's public retirement scenario calculator uses the first representation. The supplied annualInflationBps adjusts basic monthly living costs each age-year; fixed salaries, pensions and savings contributions do not automatically rise. Returns are settled in nominal terms. It does not automatically retrieve a household-specific inflation rate or infer pension policy or future market returns. The source CLI checks explicitly supplied scenarios; it does not establish a live account connection."
      ],
      [
        "One more check for your next account review",
        "In a spreadsheet, use three cells for the initial balance, final balance and corresponding price growth factor. Enter A2=10000, B2=10300 and C2=1.05. =B2/C2 restates the balance at initial prices (about 9809.52); =B2/(A2*C2)-1 gives a real return of about −1.90%.",
        "If saving for a specific goal, such as maintaining today's 5,000 monthly living standard ten years from now, list spending, fixed income, price assumptions, timing and taxes or fees separately. Compare reasonable scenarios instead of requiring a perfectly accurate inflation forecast.",
        "A balance that loses purchasing power is not necessarily pointless to hold: near-term payment needs, safety and liquidity also have value. First decide whether the goal is a cash balance, a standard of living or a particular dated payment, then choose a consistent basis for comparison."
      ]
    ]
  },
  {
    "slug": "rental-offer-cost",
    "nextSlug": "cash-calendar",
    "references": [
      {
        "url": "https://xzfg.moj.gov.cn/front/law/detail?LawID=1774",
        "zh": "国家行政法规库 · 《住房租赁条例》第十条（2025 年 9 月 15 日施行）",
        "en": "China's national administrative regulations database · Housing Rental Regulations, Article 10 (effective September 15, 2025)"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/fixtures/wealth-life/rental-offers.json",
        "zh": "Fundlix v2.3.2 · 合成租约比较输入",
        "en": "Fundlix v2.3.2 · Synthetic rental comparison inputs"
      },
      {
        "url": "https://github.com/hpoenixf/fundlix/blob/9cbf2137308c24e94372832ccf6863f05dc2e1f2/src/finance/planning/rental-offers-cli.mts",
        "zh": "Fundlix v2.3.2 · 可离线复算的租约比较 CLI",
        "en": "Fundlix v2.3.2 · Offline rental comparison CLI"
      }
    ],
    "zh": [
      [
        "Fundlix · 财富与人生",
        "免租一个月，全年少花 600 元，为什么入住还要多拿 5,200 元？",
        "把房租、押金和一次性费用拆开，看看哪个方案更省钱，哪个方案更容易负担。"
      ],
      [
        "拿到两份租房报价",
        "假设你准备在同一座城市租一年。两套房在地段、面积和生活条件上对你一样合适。A 月租 4,000 元，首月免租；还要交 8,000 元可退押金，以及 1,000 元不可退的一次性费用。B 月租 3,800 元，没有免租，也没有押金和一次性费用。两份租约都在每月月初付租。金额为虚构示例，不代表市场报价。",
        "乍看 A 标价更高，但它免了一个月。B 不必交押金，入住便宜很多。哪份租约是真的便宜？"
      ],
      [
        "第一笔账：住满一年花多少钱？",
        "假设押金按约全额退还、不考虑资金时间价值，A 的租金是 11 × 4,000 = 44,000 元，加上 1,000 元费用，合计 45,000 元，平均每月 3,750 元。B 的全年租金是 12 × 3,800 = 45,600 元，平均每月 3,800 元。按不可退成本比较，A 省 600 元。",
        "押金不是已经消耗掉的房租，也不是免费的东西。它是暂时不能拿来付其他账单、最终还可能无法全额收回的一笔钱。只看平均月租，容易忘掉这笔资金占用。"
      ],
      [
        "第二笔账：搬进去那天要掏多少钱？",
        "A 首月租金为零，但押金和一次性费用都要交，入住需 9,000 元。B 首月就要付 3,800 元。省 600 元的 A，签约入住时反而需要多准备 5,200 元。",
        "假设手头只有 6,000 元可用于搬家（已排除其他必要存款），不考虑其他搬家支出。A 当天差 3,000 元，B 仍余 2,200 元。这个差别与租金总额无关。如果还要等旧房押金退回，实际到账日期也要记入现金日历。"
      ],
      [
        "第三笔账：如果押金没有全退？",
        "保持其他条件不变。如果 A 在退租时依法或依约少退 600 元，那么它的最终成本变成 45,600 元，刚好与 B 一样。少退 1,000 元，则成本变成 46,000 元，反而贵 400 元。若全额退还但到账较晚，名义成本不变，可动用的资金仍要等。这里只是对退款金额的情景计算，不是在预测违约或允许随意扣款。",
        "中国《住房租赁条例》第十条要求，收取押金时在适用的住房租赁合同中明确押金金额、退还时间和可以扣减的情形；除约定情形外，无正当理由不得扣减。签合同前核对这三项，并保存付款凭据、交接清单和退租记录。具体争议还需要按合同及适用规则处理。"
      ],
      [
        "把两份报价放进同一张表",
        "给每份租约写下期限、每月实付房租（免租月份填零）、支付日期、可退押金和不可退费用。分别算全年不可退成本，以及签约入住时的现金支出。再做一次部分扣减或退款延迟的情景检查；水电、物业、搬家、通勤及提前退租的违约责任等也应按自己的真实合同和生活情况补上。",
        "Fundlix v2.3.2 已公开离线租约比较器。安装该版本源码的锁定依赖后，从仓库根目录运行 node src/finance/planning/rental-offers-cli.mts --example，即可复算上面的两份 12 个月合成报价。它比较同期限、人民币、逐月房租、首日现金需求和全额退押金假设下的不可退成本；不会预测押金能否收回、处理贷款或代你核验合同。部分扣减情景可以用纸笔补算。",
        "决定前先问自己两个问题：一年总共花多少？第一天能不能付得起？最便宜的合同，不一定是眼下最容易承受的合同。"
      ]
    ],
    "en": [
      [
        "Fundlix · Wealth & life",
        "A rent-free month saves CNY 600 a year. Why does moving in cost CNY 5,200 more?",
        "Separate rent, deposits and one-time fees to see which lease costs less and which is easier to afford."
      ],
      [
        "Two offers for the same year",
        "Imagine renting for twelve months in the same city, with both homes equally suitable in location, size and living conditions. A costs CNY 4,000 a month with the first month free. It requires a refundable deposit of CNY 8,000 and a non-refundable one-time fee of CNY 1,000. B costs CNY 3,800 a month with no free month, deposit or one-time fee. Rent is due at the start of each month. The offers are fictional, not market quotes.",
        "A has the higher headline rent, but one month is free. B has no deposit and is much cheaper to move into. Which lease actually costs less?"
      ],
      [
        "First calculation: what does a whole year cost?",
        "Assume the deposit is returned in full as agreed and ignore the time value of money. A costs 11 × 4,000 = 44,000 in rent plus 1,000 in fees, totaling CNY 45,000, or CNY 3,750 a month on average. B costs 12 × 3,800 = CNY 45,600, or CNY 3,800 a month. A saves CNY 600 in non-refundable costs.",
        "A deposit is not rent you have consumed, but neither is it free. You cannot use that money for other bills while it is held, and the full sum may not come back. Average rent can hide this financial commitment."
      ],
      [
        "Second calculation: how much cash is due at move-in?",
        "A has zero rent due for the first month, but both the deposit and fee are payable at move-in, requiring CNY 9,000. B requires the first month's rent of CNY 3,800. A saves CNY 600 over the lease but needs CNY 5,200 more on day one.",
        "Suppose you have only CNY 6,000 available for the move after excluding other earmarked savings, with no other moving expenses. A is CNY 3,000 short on day one, while B leaves CNY 2,200. That difference is unrelated to total rent. If you depend on a deposit refund from your old home, put its actual payment date on your cash calendar."
      ],
      [
        "Third calculation: what if the full deposit does not come back?",
        "Keep everything else unchanged. If CNY 600 is lawfully or contractually deducted from A's deposit at the end of the lease, its final cost is CNY 45,600, equal to B. A CNY 1,000 deduction leaves a final cost of CNY 46,000, or CNY 400 more than B. A delayed full refund changes when the money is available, not the nominal cost. These are hypothetical refund amounts, not predictions of misconduct or permission for arbitrary deductions.",
        "Article 10 of China's Housing Rental Regulations requires relevant rental contracts to specify the deposit amount, when it is returned and the circumstances permitting deductions. Arbitrary deductions without proper reason outside contractual provisions are not allowed. Check all three items before signing, and retain payment receipts, move-in inventories and handover records. A specific dispute must be assessed under the actual contract and applicable rules."
      ],
      [
        "Compare both quotes on one sheet",
        "Write down the lease term, actual rent for each month (zero in free months), payment dates, refundable deposit and non-refundable fees. Calculate the total non-refundable cost and cash due at move-in separately. Check a partial refund or a late refund scenario as well. Include utilities, property charges, moving costs, commuting and early termination obligations as appropriate to your actual contract and circumstances.",
        "Fundlix v2.3.2 includes a public offline rental comparison tool. After installing that source version's locked dependencies, run node src/finance/planning/rental-offers-cli.mts --example from the repository root to reproduce these two synthetic 12-month offers. It compares equal-term CNY offers, monthly rent, cash due at move-in and non-refundable costs assuming full deposit repayment. It cannot predict refunds, arrange loans or verify your contract. Calculate partial deductions separately on paper.",
        "Before deciding, ask two questions: what will it cost over the whole year, and can I afford the first day? The cheapest lease need not be the easiest one to afford right now."
      ]
    ]
  }
]
