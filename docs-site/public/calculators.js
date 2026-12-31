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
const yuan = n => '¥' + money(n).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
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

export function calculate(tool, v) {
  switch (tool) {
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
      const accrued = positive(amount(v.principal)) * rate * count(v.months, 1, 600)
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
