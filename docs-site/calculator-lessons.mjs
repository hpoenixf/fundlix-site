// The five existing lessons retain their URLs and include a hands-on walkthrough.
export const walkthroughs = {
  'cash-calendar': {
    zh: ['先用备用金计算器筛一遍',
      '打开计算器，先保留示例里的 6 万元现金。两万元学费已经定了用途，填入预留金额。如果每月必要开支 11,000 元，另有 2,000 元稳定收入，净支出填 9,000 元。',
      '四万元够付四个整月，还余 4,000 元。把目标从六个月改成四个月，缺口变成零。假如那笔稳定收入也会暂停，就把净支出改成 11,000 元，可覆盖时间会缩到三个月。',
      '再拿出日历。若学费已经从可用现金里扣过，别在每月开支中再扣一遍。把各笔钱实际到账、到期的日期标出来，看余额哪天最低。'],
    en: ['Start with the emergency fund calculator',
      'Keep the ¥60,000 example balance and earmark ¥20,000 for tuition. Monthly essentials of ¥11,000 less ¥2,000 in reliable income leave ¥9,000 of net expenses.',
      'The remaining ¥40,000 funds four full months with ¥4,000 left over. Change the target from six months to four and the shortfall disappears. If that income also stops, enter ¥11,000. Coverage drops to three months.',
      'Now mark the actual due dates. Leave tuition out of recurring expenses once you have reserved the money. Look for the lowest cash balance between paydays.']
  },
  'fund-share-class-costs': {
    zh: ['把持有月数和计费月数分开填',
      '用计算器的 1 万元示例，A 类申购费填实际支付的 30 元，C 类额外年费率填 0.20。持有半年、计费半年，两类都免赎回费，结果为 C 类少花 20 元。',
      '把持有期改成 18 个月。如果只有前 12 个月计费，计费月数填 12。C 类多付的销售服务费约为 20 元，仍比 A 类少 10 元。再按第 18 个月适用的条款核对赎回费。',
      '中国证监会自 2026 年 1 月 1 日起施行的规定明确，持有期限超过一年的基金份额（货币市场基金除外）不再收取销售服务费。核对自己的份额、起算日和合同，跨费率档位或分批申购时逐笔计算。'],
    en: ['Enter the holding period and fee period separately',
      'Keep the ¥10,000 example. Enter ¥30 as the actual A purchase charge and 0.20 for the extra annual percentage on C. With six months held and billed and no exit fees, C costs ¥20 less.',
      'Change the holding period to 18 months. If only the first 12 are billed, enter 12 chargeable months. C costs about ¥20, still ¥10 less than A. Check both exit charges for month 18.',
      'Under the Chinese public fund sales fee rules effective January 1, 2026, sales service fees stop after one year of holding, except for money market funds. Verify the share class, start date and contract. Calculate separate purchases and rate periods individually.']
  },
  'retirement-available-principal': {
    zh: ['用退休缺口计算器做两次预算',
      '先填可用于养老的 36 万元，每月再存 3,000 元，十年后退休。届时按每月支出 1 万元、养老金 2,000 元估算，退休后十年要动用 96 万元本金，手上只有 72 万元，缺口 24 万元。',
      '若晚两年退休，但仍计划覆盖到同一年龄，把距退休年数改成 12，退休后年数改成 8。届时本金 79.2 万元，需要 76.8 万元。只改前一格，就把计划结束的年龄也推迟了。',
      '这个简化版本假设退休首月起就有养老金，金额始终不变，未计通胀和投资收益。若养老金晚五年才到，按每月 2,000 元算，还得为这五年另备 12 万元。'],
    en: ['Run two retirement budgets',
      'Enter ¥360,000 of retirement savings and save ¥3,000 a month for ten years. Spending ¥10,000 with a ¥2,000 monthly pension requires ¥960,000 over the following ten years. Savings reach ¥720,000, leaving ¥240,000 to fund.',
      'To retire two years later at the same end age, change years to retirement to 12 and years to cover to 8. Savings reach ¥792,000 against ¥768,000 of withdrawals. Changing only the first field also moves the end age.',
      'This assumes fixed amounts, no investment growth or inflation, and an immediate pension. A five-year delay in a ¥2,000 monthly pension adds ¥120,000 to the amount you need.']
  },
  'account-returns': {
    zh: ['把账单粘进 XIRR 计算器',
      '打开示例，每一行都是日期和金额。钱从银行卡进入投资账户，用负号。取回的钱用正号。最后一行用估值日和账户总额，包含尚未提走的现金。换仓时没有钱进出账户，就不用另加一行。',
      '把示例最后一行的 189 改成 209，年化收益率随之从 −7.27% 变为约 6.01%。想核对半年的账，可以依次填 2025-03-31 的 −4000、2025-06-30 的 −7800 和 2025-09-29 的 12600，输入时用半角减号。年化约 21.62%，这 182 天的等效回报是 10.25%。',
      '如果先取出又再次转入，按日合并后现金流可能多次变号。此时可能有多个解，工具会提示检查记录。保留真实交易，别为了得到一个数而删掉提款。'],
    en: ['Paste a statement into the XIRR calculator',
      'Use one date and amount per line. Enter money paid into the investment account as negative and withdrawals as positive. Finish with the valuation date and the total balance including cash. A trade inside the account creates no external cash flow.',
      'Change the last amount from 189 to 209. XIRR moves from −7.27% to about 6.01%. For a shorter example, enter -4000 on 2025-03-31, -7800 on 2025-06-30 and 12600 on 2025-09-29. The annualized figure is 21.62%. Over those 182 days the equivalent return is 10.25%.',
      'A withdrawal followed by another deposit can produce multiple sign changes after daily netting. There may be several solutions. Keep the actual records even if the calculator flags this pattern.']
  },
  'compound-returns': {
    zh: ['用复利计算器核对两种平均数',
      '先填本金 100 元、期限 2 年、年收益率 5。结果是 110.25 元。再把 5 改成 -5.13，结果约为 90 元。这里用的是四舍五入后的复合收益率，最后几分钱可能略有出入。',
      '点“恢复示例”，回到 1 万元按年增长 5% 的十年情景。把年数从 10 改成 20，余额会从约 16,289 元变为 26,533 元。后十年的增量更大，因为前十年的收益也在参与增长。',
      '如果每月还要追加本金，不能把所有投入当成第一天存入。按每笔钱留在账户里的时间计算，才能正确比较。'],
    en: ['Check both averages with the compound interest calculator',
      'Enter 100 for two years at 5%. The balance is 110.25. Now replace 5 with -5.13. The result is close to 90 because the compound rate was rounded.',
      'Reset the example to ¥10,000 at 5% for ten years. Change the term from 10 to 20. The balance rises from roughly ¥16,289 to ¥26,533. The second decade adds more because the first decade’s gains stay invested.',
      'If you contribute monthly, each deposit has a different amount of time to grow. Treating all of them as a single initial deposit overstates their exposure.']
  }
}

export const calculatorLessons = [
  {
    slug:'fund-overlap',nextSlug:'fund-share-class-costs',
    zh:[
      ['Fundlix · 金融知识','两只基金都买了同一只股票，重合度怎么算？','用两张持仓表算一遍。再删掉一行，看看为什么只披露前十大持仓时，最多只能确认重合下限。'],
      ['先把两张表放在同一天','假设两只基金各买了两只股票。甲持有 AAA 60%、BBB 40%，乙持有 AAA 40%、BBB 60%。看名字，两只股票完全相同。看每 100 元买了多少，两张表就有差别。','打开持仓重合度计算器。左边每行输入一个代码和它占基金净资产的百分比，例如 AAA 60。右边使用同一报告日、同一种代码格式。不要把公告发布日期当成报告日。'],
      ['为什么结果是 80%？','甲的 60 元 AAA 里，只有 40 元可以在乙里找到相同持仓。BBB 也能配上 40 元。每只证券取较小权重再相加，合计 80%。两只基金仍各有 20 元投向不同。','把右边改成 AAA 60 和 BBB 40，结果变为 100%。再把右边两行换成 CCC 60 和 DDD 40，结果就是零。'],
      ['只公布前十大，该怎么填？','恢复示例，删掉左边的 BBB 40。现在能确认的只有 AAA 的 40%。左边已填权重是 60%，剩余的 40% 还不知道买了什么。把 AAA 除以 60% 凑成满仓，会改变原来的问题。','真实披露里，若同一只股票在甲占 3.25%、乙占 1.80%，这一行只能贡献 1.80 个百分点。把两份报告都列出的证券算完，记下两边已覆盖多少，再决定要不要等完整持仓。'],
      ['代码相同，含义也得相同','保留证券代码前导零和交易所后缀。同一家公司的 A 股和 H 股可能使用不同代码。工具按证券匹配多头仓位，不能据此判断两只基金未来涨跌是否一致，也没有把你的实际买入金额纳入计算。']
    ],
    en:[
      ['Fundlix · Finance','Both funds own the same stocks. How much do they overlap?','Compare two portfolios, then remove a row to see why partial disclosures give only a lower bound.'],
      ['Match the reporting dates','Fund A holds 60% AAA and 40% BBB. Fund B holds 40% AAA and 60% BBB. The names match perfectly, yet each ¥100 buys a different mix.','Open the overlap calculator. Put a ticker and a percentage of net assets on each line, such as AAA 60. Use identical identifiers and the same reporting date on both sides. Publication dates may differ.'],
      ['Where 80% comes from','Of the ¥60 in AAA on the left, only ¥40 matches on the right. BBB contributes another ¥40. Adding the smaller weight for each shared security gives 80%. The two funds allocate their remaining ¥20 differently.','Change the right side to AAA 60 and BBB 40 to reach 100%. Replace both names with CCC and DDD to reach zero.'],
      ['When only the top holdings are public','Reset the example and remove BBB 40 from the left. The confirmed overlap falls to 40%. The left list covers 60% of assets. The missing 40% might still overlap. Scaling AAA up to 100% would change the portfolio.','A position of 3.25% on one side and 1.80% on the other contributes 1.80 percentage points. Record how much of each fund is disclosed alongside the result.'],
      ['Match securities carefully','Keep leading zeros and exchange suffixes. Different listings of one company can use different codes. The calculation compares long positions by security. It cannot predict correlation or account for the amounts you invested in each fund.']
    ]
  },
  {
    slug:'monthly-investment',nextSlug:'account-returns',
    zh:[
      ['Fundlix · 金融知识','每月定投 1,000 元，十年后的钱有多少是收益？','用定投计算器把本金和收益拆开，再试一次零收益和一次亏损，看看哪些数字是自己能确定的。'],
      ['先数自己存了多少钱','每月工资到账后留出 1,000 元，连续投十年。只要一次没落下，总投入就是 1,000 × 12 × 10 = 120,000 元。看到期末余额 15 万多元，先减掉这 12 万，才知道投资赚了多少。'],
      ['在计算器里改三个数','每月金额填 1,000，年数填 10，假设年收益率填 5。工具假定月底投入，期末余额约 154,363.16 元，累计收益约 34,363.16 元。','把年收益率改成 0，余额恰好是 120,000 元。再试 -3，期末就会低于本金。固定投入并不能保证回本。'],
      ['为什么不能把 12 万元一次算十年？','第一笔钱在第一个月末才投入，能增长 119 个月，最后一笔刚到账就结算。月收益率按 1.05 的十二次方根减 1 计算，约为 0.4074%。逐月用上月余额乘以月增长倍数，再加 1,000 元，就能复算。','把期限改为五年，余额约 67,813.74 元。两个这样的五年相加仍比连续十年少，因为第一段积累的钱在第二段还在增长。'],
      ['拿到账单后换一种算法','这张表假设每个月都按同一速度增长，现实中的净值会波动。若你跳过几个月、追加过一大笔，或想知道过去实际赚了多少，请按真实日期列出转账和期末总资产，用 XIRR 复核。']
    ],
    en:[
      ['Fundlix · Finance','How much of ten years of monthly investing is actually growth?','Separate contributions from investment gains. Then try zero and negative returns to see which part of the balance you control.'],
      ['Start with your deposits','Set aside ¥1,000 each payday for ten years. If you make every payment, you contribute ¥1,000 × 12 × 10 = ¥120,000. Deduct that amount from the ending balance to find the gain.'],
      ['Try three rates','Enter 1,000 per month, 10 years and 5 for the annual return. With month-end deposits the balance reaches about ¥154,363.16, of which ¥34,363.16 is growth.','Set the rate to zero and the balance returns to ¥120,000. Enter -3 and you finish below your contributions. Regular investing can still lose money.'],
      ['Why the first and last payments differ','The first payment grows for 119 months. The last arrives just as the calculation ends. Take the twelfth root of 1.05 and subtract one for a monthly rate near 0.4074%. Each month grow the existing balance, then add ¥1,000.','At 5% over five years the balance is about ¥67,813.74. Doubling this falls short of the ten-year value because the first five years of deposits remain invested.'],
      ['When you have actual statements','Real prices vary. If you missed deposits or added a lump sum, use the actual transfer dates and ending assets to measure your historical money-weighted return with XIRR.']
    ]
  },
  {
    slug:'financial-independence',nextSlug:'retirement-sequence',
    zh:[
      ['Fundlix · 财富与人生','每月花一万元，财务自由一定需要 300 万元吗？','从家庭每月真正需要从资产里取出的钱算起，比较不同稳定收入和首年提取率下的本金目标。'],
      ['先问每月由谁来付','一家人每月花 1 万元，其中有 2,000 元来自离开工作后仍能持续的收入。若其余都靠投资账户，首年要从账户里拿出 8,000 × 12 = 96,000 元。先确认这笔收入何时开始，不能把五年后才有的钱算进今年。'],
      ['把四个数填进计算器','每月开支填 10,000，稳定收入填 2,000，首年提取率先用 4%，可投资本金填 150 万。把 96,000 元除以 4%，得到目标本金 240 万元。现有本金按同一比例只能提取 6 万元，第一年还有 3.6 万元开支没着落。','页面上的 90 万元是目标本金与现有本金之差。3.6 万元是第一年现金缺口，两者不能相加。把稳定收入改成零，目标才变成 300 万元。'],
      ['只改一个假设','恢复示例，把 4 改成 3。首年还是要取 96,000 元，目标却升到 320 万元。两个假设相差一个百分点，目标相差 80 万元。提取率描述第一年打算从本金中取多少，不能当成年收益率。'],
      ['目标达到了，还要检查什么？','把准备自住的房产、已经预留的学费和应急金剔除，再看实际能动用的资产。遇到退休头几年市场下跌、医疗开支增加或通胀持续时，这笔钱能撑多久，需要另做逐年预算。这里的 3% 和 4% 都只是试算条件。']
    ],
    en:[
      ['Fundlix · Wealth & life','Does spending ¥10,000 a month mean you need ¥3 million?','Estimate the amount your assets must actually provide. Then change reliable income and the first-year withdrawal rate separately.'],
      ['Who will pay the bills?','Suppose ¥2,000 of monthly income continues after work stops. Spending ¥10,000 leaves ¥8,000 for the portfolio to cover each month, or ¥96,000 in year one. Leave out any pension that starts five years later.'],
      ['Enter the four numbers','Use 10,000 of spending, 2,000 of income, a 4% first-year withdrawal rate and ¥1.5 million of savings. Dividing ¥96,000 by 4% gives a target of ¥2.4 million. Existing savings provide ¥60,000 at that rate, leaving ¥36,000 of first-year bills uncovered.','The ¥900,000 shown as the savings gap compares two balances. The ¥36,000 gap covers one year of bills. Adding them would count the same need twice. Set income to zero to see the ¥3 million target.'],
      ['Change one assumption','Reset and replace 4 with 3. The same ¥96,000 now requires ¥3.2 million, an increase of ¥800,000. The withdrawal rate describes spending in the first year. It tells you nothing about what the portfolio will earn.'],
      ['Look beyond the target','Exclude your home if you intend to stay there, tuition already set aside and emergency cash. A year-by-year plan can test an early market fall, medical costs and inflation. Neither example rate guarantees that savings will last.']
    ]
  },
  {
    slug:'drawdown-recovery',nextSlug:'compound-returns',
    zh:[
      ['Fundlix · 金融知识','基金亏了 30%，为什么涨 30% 还差 900 元？','先看每次涨跌用的是哪笔钱，再用回本计算器比较回到历史高点和回到个人成本的差别。'],
      ['同一个百分比，乘的本金变了','账户从 1 万元跌了 30%，损失 3,000 元。第二天即使涨 30%，也只能按剩下的 7,000 元计算，涨回来 2,100 元。两天后有 9,100 元，还差 900 元。'],
      ['用计算器倒着算','下跌前金额填 10,000，跌幅填 30。要补足 3,000 元，得用 3,000 除以现在的 7,000，约为 42.86%。把跌幅改成 50，剩下 5,000 元，必须翻倍才能回到原值。','设跌幅为 d，剩下的比例是 1 − d，所需涨幅就是 d ÷ (1 − d)。如果本金全部损失，分母为零，已经没有能继续上涨的本金。'],
      ['回到哪条线？','同一只基金从净值 1.00 跌到 0.70，你可能是在 0.80 才买入。回到 1.00 需要涨 42.86%，回到你的成本只需涨约 14.29%。试着把起点改为 8,000 元，跌幅改为 12.5%，看看结果。'],
      ['什么时候要改看账户流水？','分红会改变净值，追加资金也会改变账户余额。先用含分红的可比价格判断基金回撤。若想知道几次买卖之后自己是否回本，另列现金流、费用和剩余资产。回本涨幅无法告诉你还要等多久。']
    ],
    en:[
      ['Fundlix · Finance','Why does a 30% rebound still leave you ¥900 short?','Trace how the base changes after a loss. Compare the gain needed to recover a market peak with the gain needed to recover your cost.'],
      ['The same percentage applies to less money','A 30% loss on ¥10,000 costs ¥3,000. A 30% gain on the remaining ¥7,000 brings back just ¥2,100. Your balance is ¥9,100, still ¥900 short.'],
      ['Work backward in the calculator','Enter 10,000 and a decline of 30. Divide the missing ¥3,000 by today’s ¥7,000 to get about 42.86%. Change the decline to 50. With half the starting value left, you need a 100% gain.','For a loss fraction d, the remaining fraction is 1 − d. Divide d by that remainder. At a total loss the denominator is zero and no finite gain can restore the original balance.'],
      ['Which level are you trying to reach?','A fund falls from 1.00 to 0.70. You bought at 0.80. Returning to the peak requires 42.86%, but returning to your cost takes about 14.29%. Try 8,000 as the starting amount with a 12.5% decline.'],
      ['When to use statements','Distributions affect unit prices and new deposits affect balances. Use comparable values including distributions for fund performance. For a personal result, reconcile cash flows, charges and remaining assets. The required percentage cannot tell you how long recovery will take.']
    ]
  }
]
