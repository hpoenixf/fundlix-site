// Each translation starts with [topic, headline, standfirst], then [heading, ...paragraphs].
export const articles = [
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
  }
]
