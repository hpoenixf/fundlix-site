import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import { calculateHouseholdTrial } from './public/local-address.js';
import { cashfloor } from '../agent-source/src/finance/cashfloor.mts';

const base = { savings: '2000', months: '3', expense: '4000', reserve: '20000' };
const run = change => calculateHouseholdTrial({ ...base, ...change });

test('separate missed deposits from living expenses; neither is deducted twice', () => {
  assert.deepEqual(run({}), { missed:'6000.00',spent:'12000.00',remaining:'8000.00',unfunded:'0.00' });
  assert.equal(run({savings:'0'}).remaining, '8000.00');
  assert.equal(run({expense:'0'}).missed,'6000.00');
  assert.deepEqual(run({months:'0'}), {missed:'0.00',spent:'0.00',remaining:'20000.00',unfunded:'0.00'});
  assert.deepEqual(run({months:'6'}), {missed:'12000.00',spent:'24000.00',remaining:'0.00',unfunded:'4000.00'});
});

test('reuse cashfloor month-end amounts and shortages exactly, including fractional cents and large balances', () => {
  for (const [reserve, expense, savings] of [['0.01','0.02','1.99'],['20000','4000','2000'],['9999999999999999.99','0.01','9999999999999999.99']]) {
    const ledger = (openingLiquidCash, amount) => cashfloor({
      currency:'CNY', openingLiquidCash,floor:'0',events:[{id:'monthly',month:'monthly',amount,status:'assumed'}]
    });
    const cash = ledger(reserve, '-' + expense);
    const saved = ledger('0', savings);
    for (let months = 1; months <= cash.horizonMonths; months++) {
      const actual = run({reserve,expense,savings,months:String(months)});
      const row = cash.months[months-1];
      assert.equal(actual.missed, saved.months[months-1].beforeAdditional);
      assert.equal(actual.remaining,row.beforeAdditional.startsWith('-')?'0.00':row.beforeAdditional);
      assert.equal(actual.unfunded,row.baselineShortfall);
    }
  }
  assert.deepEqual(run({savings:'9999999999999999.99',expense:'0.01',reserve:'0.03',months:'3'}),
    {missed:'29999999999999999.97',spent:'0.03',remaining:'0.00',unfunded:'0.00'});
});

test('blank, negative, invalid fractional and out-of-window input fails rather than assuming zero', () => {
  for (const key of ['savings','expense','reserve']) {
    for (const value of ['', '-1', '1.001','1e5','NaN','10000000000000000', null, 0])
      assert.throws(() => run({[key]:value}), key + ': ' + value);
  }
  for (const months of ['', '-1', '13', '1.5', '1e1','01',null,0]) assert.throws(() => run({months}), String(months));
});

test('accept conventional grouped CNY input without changing ledger precision', () => {
  assert.deepEqual(run({savings:'2,000',expense:'4,000',reserve:'20,000'}), run({}));
  assert.deepEqual(run({savings:'2,000.50',expense:'4,000.25',reserve:'20,000.75'}),
    run({savings:'2000.50',expense:'4000.25',reserve:'20000.75'}));
  assert.deepEqual(run({savings:'9,999,999,999,999,999.99',expense:'0.01',reserve:'0.03'}),
    run({savings:'9999999999999999.99',expense:'0.01',reserve:'0.03'}));
  for (const key of ['savings','expense','reserve']) {
    for (const value of ['1,00','10,00','1,000,00','1,,000','1000,000','0,001','01,000','1,000.001','1,000.','1,000e1','-1,000','+1,000','¥1,000','1.000,50','1 000','100,000,000,000,000,000','9,999,999,999,999,999.999'])
      assert.throws(() => run({[key]:value}), key + ': ' + value);
  }
  assert.throws(() => run({months:'1,000'}));
});

// This narrowly guards the white trial's two visual identification cues.
// Browser pixel validation verifies the actual rendered boundaries separately.
test('trial control boundaries and keyboard focus retain 3:1 contrast on white', () => {
  const css = readFileSync(new URL('public/docs.css', import.meta.url), 'utf8');
  const resolveColor = value => {
    const token = value.match(/^var\((--[a-z]+)\)$/)?.[1];
    const hex = token ? css.match(new RegExp(token+':(#[0-9a-f]{3,6})'))[1] : value;
    assert.match(hex, /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/);
    const rgb = (hex.length === 4 ? hex.slice(1).replace(/(.)/g,'$1$1') : hex.slice(1)).match(/../g);
    return rgb.map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
      .reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0);
  };
  const whiteContrast = value => 1.05/(resolveColor(value)+0.05);
  const inputRule = css.match(/\.household-fields input\{([^}]+)\}/)[1];
  const border = inputRule.match(/border:1px solid ([^;]+)/)[1];
  const focusRule = css.match(/\.household :focus-visible\{([^}]+)\}/)?.[1];
  const focus = focusRule?.match(/outline-color:([^;}]+)/)?.[1]
    ?? css.match(/:focus-visible[^}]+outline:3px solid (#[0-9a-f]{6})/)[1];
  assert.ok(whiteContrast(border)>=3,'input boundary needs 3:1 contrast against white');
  assert.ok(whiteContrast(focus)>=3,'focus indicator needs 3:1 contrast against white');
});
