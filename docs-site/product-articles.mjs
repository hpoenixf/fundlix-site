// Each translation starts with [topic, headline, standfirst], then [heading, ...paragraphs].
export const articles = [
  {
    slug: 'compound-returns',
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
      ['Check in a spreadsheet', 'Enter 50% and -40% in B2 and B3. Try =AVERAGE(B2:B3), =GEOMEAN(1+B2,1+B3)-1 and =STDEV.P(B2:B3). Expect 5%, about −5.13% and 45%. STDEV.S divides by 2 − 1 instead of 2, giving about 63.64%.']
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
  }
]
