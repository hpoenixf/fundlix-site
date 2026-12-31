// Reuse the exact decimal arithmetic exported by the public cash ledger.
import { cents, money } from './local-address.js'

function amount(value) {
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d{1,2})?$/.test(value)) value = value.replaceAll(',', '')
  return cents(value, 'amount')
}
function positive(value) {
  if (value <= 0n) throw Error('positive value required')
  return value
}
function count(value, min, max) {
  if (!/^(0|[1-9]\d{0,2})$/.test(value) || Number(value) < min || Number(value) > max) throw Error('invalid period')
  return BigInt(value)
}
const floorZero = n => n < 0n ? 0n : n
const yuan = n => (n < 0n ? '-¥' : '¥') + money(n < 0n ? -n : n).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const percent = n => money(n).replace(/\.?0+$/, '') + '%'
function holdings(text) {
  const weights = new Map()
  let total = 0n
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue
    const match = /^([a-z0-9._:-]{1,32})(?:\s*[,，]\s*|\s+)(\d+(?:\.\d{1,2})?)%?$/i.exec(line.trim())
    if (!match) throw Error('invalid holding')
    const id = match[1].toUpperCase()
    const weight = positive(cents(match[2], 'weight'))
    if (weights.has(id)) throw Error('duplicate holding')
    weights.set(id, weight)
    total += weight
  }
  if (!total || total > 10000n) throw Error('invalid total')
  return { weights, total }
}

// Projection inputs use hundredths of a percent. Round to cents only for display.
function projected(n) {
  if (!Number.isSafeInteger(Math.round(n)) || n < 0) throw Error('projection out of range')
  return BigInt(Math.round(n))
}
function ratio(numerator, denominator) {
  if (numerator < 0n) return -ratio(-numerator, denominator)
  return (numerator * 10000n + denominator / 2n) / denominator
}

function datedReturns(text) {
  const flows = new Map()
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue
    const entry = /^(\d{4}-\d\d-\d\d)(?:\s*[,，]\s*|\s+)([+-]?\d+(?:\.\d{1,2})?)$/.exec(line.trim())
    if (!entry) throw Error('expected ISO date and amount')
    const date = new Date(entry[1] + 'T00:00:00Z')
    if (date.toISOString().slice(0, 10) !== entry[1]) throw Error('invalid date')
    const day = date.getTime() / 86400000
    flows.set(day, (flows.get(day) ?? 0n) + cents(entry[2].replace(/^\+/, ''), 'cash flow', true))
  }
  const rows = [...flows].filter(([, value]) => value !== 0n).sort(([a], [b]) => a - b)
  const pivot = rows.findIndex(([, value]) => value > 0n)
  if (pivot <= 0 || rows.slice(pivot).some(([, value]) => value < 0n)) throw Error('need a single sign change')
  // Shift the valuation date between payments and receipts. This preserves the
  // root and gives a strictly decreasing balance even for uneven time intervals.
  const midpoint = (rows[pivot - 1][0] + rows[pivot][0]) / 2
  const terms = rows.map(([day, amount]) => [(midpoint - day) / 365, Number(amount)])
  const balance = logRate => terms.reduce((net, [time, value]) => net + value * Math.exp(time * logRate), 0)
  let low = -12, high = 12
  if (balance(low) < 0 || balance(high) > 0) throw Error('rate out of range')
  for (let i = 0; i < 72; i++) {
    const mid = (low + high) / 2
    if (balance(mid) > 0) low = mid
    else high = mid
  }
  const days = rows.at(-1)[0] - rows[0][0]
  const format = logRate => {
    const bp = Math.round(Math.expm1(logRate) * 10000)
    if (!Number.isSafeInteger(bp) || bp <= -10000) throw Error('rate out of display range')
    return percent(BigInt(bp))
  }
  return [format(high), format(high * days / 365), yuan(rows.reduce((n, [,v]) => n + v, 0n)), String(days)]
}

export function calculate(tool, v) {
  switch (tool) {
    case 'xirr': return datedReturns(v.flows)
    case 'monthly-investment':
    case 'compound-interest': {
      const years = count(v.years, 1, 100)
      const rate = cents(v.rate, 'annual return', true)
      if (rate < -9900n || rate > 10000n) throw Error('annual return out of range')
      if (tool === 'compound-interest') {
        const principal = positive(amount(v.principal))
        const factor = (10000n + rate) ** years
        const scale = 10000n ** years
        const end = (principal * factor + scale / 2n) / scale
        return [yuan(end), yuan(principal), yuan(end - principal), percent(ratio(factor - scale, scale))]
      }
      const monthly = positive(amount(v.monthly))
      const invested = monthly * years * 12n
      const growth = Math.log1p(Number(rate) / 10000)
      const end = rate === 0n ? invested : projected(
        Number(monthly) * Math.expm1(growth * Number(years)) / Math.expm1(growth / 12)
      )
      return [yuan(end), yuan(invested), yuan(end - invested), String(years * 12n)]
    }
    case 'financial-independence': {
      const annual = 12n * floorZero(amount(v.spending) - amount(v.income))
      const rate = positive(cents(v.rate, 'withdrawal rate'))
      if (rate > 10000n) throw Error('invalid withdrawal rate')
      const target = (annual * 10000n + rate - 1n) / rate
      const capital = amount(v.capital)
      return [yuan(target), yuan(floorZero(target - capital)), yuan(annual), yuan(capital * rate / 10000n)]
    }
    case 'drawdown-recovery': {
      const peak = positive(amount(v.peak))
      const loss = cents(v.loss, 'loss')
      if (loss >= 10000n) throw Error('total loss')
      const lost = (peak * loss + 5000n) / 10000n
      return [percent(ratio(loss, 10000n - loss)), yuan(peak - lost), yuan(lost), yuan(peak)]
    }
    case 'emergency-fund': {
      const available = amount(v.reserve) - amount(v.earmarked)
      if (available < 0n) throw Error('earmarked exceeds reserve')
      const expense = positive(amount(v.expense))
      const target = expense * count(v.months, 1, 120)
      return [String(available / expense), yuan(floorZero(target - available)), yuan(available), yuan(target)]
    }
    case 'fund-fees': {
      const rate = cents(v.rate, 'percentage')
      if (rate > 10000n) throw Error('invalid rate')
      const months = count(v.months, 1, 600)
      const charged = v.charged ? count(v.charged, 0, 600) : months > 12n ? 12n : months
      if (charged > months) throw Error('charged months exceed holding period')
      const accrued = positive(amount(v.principal)) * rate * charged
      // Basis points per year times months. Round the total service charge to the nearest cent.
      const a = amount(v.upfront) + amount(v.exitA)
      const c = (accrued + 60000n) / 120000n + amount(v.exitC)
      return [a === c ? '=' : a < c ? 'A' : 'C', yuan(a > c ? a - c : c - a), yuan(a), yuan(c)]
    }
    case 'fund-overlap': {
      const left = holdings(v.left), right = holdings(v.right)
      let overlap = 0n, common = 0
      for (const [id, a] of left.weights) {
        const b = right.weights.get(id)
        if (b === undefined) continue
        common++
        overlap += a < b ? a : b
      }
      return [percent(overlap), String(common), percent(left.total), percent(right.total)]
    }
    case 'retirement-gap': {
      const saved = amount(v.capital) + amount(v.saving) * count(v.years, 0, 100) * 12n
      const net = floorZero(amount(v.cost) - amount(v.income))
      const needed = net * count(v.span, 1, 100) * 12n
      return [yuan(floorZero(needed - saved)), yuan(saved), yuan(needed), yuan(net)]
    }
    default: throw Error('unknown calculator')
  }
}

function mount(panel) {
  const inputs = [...panel.querySelectorAll('[data-field]')]
  const outputs = [...panel.querySelectorAll('dd')]
  const warning = panel.querySelector('[role="alert"]')
  function update() {
    const values = Object.fromEntries(inputs.map(input => [input.dataset.field, input.value.trim()]))
    let result
    try { result = calculate(panel.dataset.calculator, values) }
    catch {
      warning.hidden = false
      for (const output of outputs) output.textContent = '—'
      return
    }
    warning.hidden = true
    outputs.forEach((output, i) => { output.textContent = result[i] })
  }
  function reset() {
    for (const input of inputs) input.value = input.defaultValue
    update()
  }
  panel.addEventListener('input', update)
  panel.querySelector('button').addEventListener('click', reset)
  window.addEventListener('pageshow', event => { if (event.persisted) reset() })
  reset()
  panel.querySelector('[data-controls]').hidden = false
  panel.querySelector('[data-fallback]').hidden = true
}
if (typeof document !== 'undefined') document.querySelectorAll('[data-calculator]').forEach(mount)
