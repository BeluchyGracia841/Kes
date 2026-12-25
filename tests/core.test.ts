import { expect, it } from 'vitest'
import { advise } from '../src/lib/advice'
import { demoState } from '../src/lib/demo'
import { makeT } from '../src/lib/i18n'
import { csv, report } from '../src/lib/report'
import { moneyIn } from '../src/lib/text'
import { dropMove, forecast, balances, blank, budgets, coming, dates, DEBT, habit, health, lastDay, month, monthBack, plan, plus, potAt, runway, sane, setMain, settle, usual, wealth, yearly, type Bill, type Move, type State } from '../src/lib/core'
let n = 0
const mv = (at: string, amount: number, o: Partial<Move> = {}): Move => ({ id: String(n++), at, t: 'out', amount, acc: 'a', cat: 'food', note: '', ...o })
const base = (o: Partial<State> = {}): State => ({ ...blank(), ready: true, cur: 'HTG', rates: { USD: 130 }, accounts: [{ id: 'a', name: 'Poche', kind: 'cash', cur: 'HTG', start: 10000 }, { id: 'u', name: 'Banque', kind: 'bank', cur: 'USD', start: 100 }, { id: 't', name: 'Broker', kind: 'trading', cur: 'USD', start: 500, off: true }], ...o })
const bill = (o: Partial<Bill> = {}): Bill => ({ id: 'b', name: 'Loyer', t: 'out', amount: 3000, acc: 'a', cat: 'home', every: 'month', next: '2027-01-31', day: 31, ...o })
it('keeps the day of a monthly bill through short months', () => { expect(plus('2027-01-31', 1)).toBe('2027-02-28'); expect(dates(bill(), '2027-05-31')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']); expect(lastDay('2028-02')).toBe('2028-02-29'); expect(monthBack('2027-01', 1)).toBe('2026-12'); expect(yearly(bill({ every: 'two', amount: 10 }))).toBe(260) })
it('computes balances, transfers between currencies and debts', () => {
  const s = base({ moves: [mv('2027-01-02', 500), mv('2027-01-02', 1300, { t: 'swap', to: 'u', got: 10 }), mv('2027-01-03', 20, { t: 'in', acc: 'u', cat: 'job' })] }); expect(balances(s)).toEqual({ a: 8200, u: 130, t: 500 })
  const d = { ...s, debts: [{ id: 'd', who: 'Ana', dir: 'owe' as const, amount: 1000, cur: 'HTG' as const, at: '2027-01-01', note: '', pays: [{ id: 'p', at: '2027-01-02', n: 400 }] }] }; expect(wealth(d).owe).toBe(600); expect(wealth(d).net).toBe(8200 + 630 * 130 - 600)
  expect(month({ ...s, moves: [...s.moves, mv('2027-01-04', 999, { cat: DEBT })] }, '2027-01')).toMatchObject({ out: 500, in: 2600, n: 2 })
})
it('shares what is left between the days before the next income', () => {
  const s = base({ accounts: [base().accounts[0]] }), p = plan(s, '2027-01-22'); expect(p).toMatchObject({ days: 10, free: 10000, allow: 1000, left: 1000, pay: false })
  const b = { ...s, bills: [bill({ next: '2027-01-25', day: 25 }), bill({ id: 'c', t: 'in', amount: 9000, next: '2027-01-27', day: 27, cat: 'job' })] }; expect(plan(b, '2027-01-22')).toMatchObject({ end: '2027-02-26', days: 36, inc: 9000, due: 6000, free: 13000, pay: true }); expect(plan(b, '2027-01-22').allow).toBeCloseTo(13000 / 36)
  // When the money at hand is the tighter limit, it wins: an income still to come never lets the account go under.
  const c = { ...b, accounts: [{ ...b.accounts[0], start: 3500 }] }; expect(plan(c, '2027-01-22')).toMatchObject({ days: 5, inc: 0, due: 3000, free: 500, allow: 100 })
  const m = { ...c, moves: [mv('2027-01-22', 40)] }; expect(plan(m, '2027-01-22')).toMatchObject({ allow: 100, left: 60 })
  expect(plan({ ...c, accounts: [{ ...b.accounts[0], start: 5500 }], pots: [{ id: 'p', name: 'x', look: 'gift', goal: 5000, cur: 'HTG', at: '2027-01-01', puts: [{ id: '1', at: '2027-01-02', n: 2000 }] }] }, '2027-01-22').allow).toBe(100)
  expect(plan({ ...b, bills: [bill({ amount: 20000, next: '2027-01-20', day: 20 })] }, '2027-01-22')).toMatchObject({ free: -10000, allow: 0, left: 0 })
  const paid = settle(c, 'b', '2027-01-22'); expect(paid.bills[0].next).toBe('2027-02-25'); expect(plan(paid, '2027-01-22').allow).toBe(100)
})
it('keeps trading apart from daily life', () => { const s = base({ moves: [mv('2027-01-05', 100, { acc: 'u', cat: 'prop' }), mv('2027-01-06', 40, { t: 'in', acc: 'u', cat: 'payout' }), mv('2027-01-06', 700)] }); expect(month(s, '2027-01')).toMatchObject({ out: 700, tOut: 13000, tIn: 5200, net: 5200 - 13700 }) })
it('knows usual costs, months of safety and budgets', () => {
  const s = base({ moves: [mv('2026-10-01', 3000), mv('2026-11-10', 5000), mv('2026-12-10', 4000), mv('2027-01-02', 2000)], cats: blank().cats.map(c => c.id === 'food' ? { ...c, budget: 4000 } : c) }); expect(usual(s, '2027-01-10')).toBe(4000); expect(runway(s, '2027-01-10')).toBeCloseTo((10000 - 14000 + 13000) / 4000)
  expect(budgets(s, '2027-01-10')[0]).toMatchObject({ spent: 2000, part: .5, left: 2000 }); expect(budgets(s, '2027-01-10')[0].pace).toBeCloseTo(6200); expect(usual(base(), '2027-01-10')).toBeUndefined(); expect(usual(base({ moves: [mv('2027-01-08', 50)] }), '2027-01-10')).toBeUndefined()
  const f = { ...s, moves: [mv('2027-01-01', 3000, { bill: 'b' })] }; expect(budgets(f, '2027-01-02')[0].pace).toBe(3000)
})
it('counts the habit, and scores only what is known', () => { const s = base({ moves: [mv('2027-01-08', 1), mv('2027-01-10', 1)], zero: ['2027-01-09'] }); expect(habit(s, '2027-01-10')).toBe(3); expect(habit(s, '2027-01-11')).toBe(3); expect(habit(s, '2027-01-12')).toBe(0); expect(health(base(), '2027-01-10')).toBeUndefined() })
it('follows savings', () => { const p = { id: 'p', name: 'Switch', look: 'console' as const, goal: 450, cur: 'USD' as const, at: '2027-01-01', by: '2027-03-01', puts: [{ id: '1', at: '2027-01-01', n: 100 }, { id: '2', at: '2027-01-15', n: 60 }] }; expect(potAt(p, '2027-01-31')).toMatchObject({ have: 160, left: 290, eta: '2027-06-25', late: false }); expect(potAt(p, '2027-03-02').late).toBe(true) })
it('changes the main currency without changing the money', () => { const s = base({ cats: blank().cats.map(c => c.id === 'food' ? { ...c, budget: 13000 } : c) }), u = setMain(s, 'USD', 130); expect(u.rates.HTG).toBeCloseTo(1 / 130); expect(u.cats[0].budget).toBe(100); expect(wealth(u).net * 130).toBeCloseTo(wealth(s).net) })
it('refuses a broken save', () => { expect(sane(base({ moves: [mv('2027-01-01', 1)] }))).toBeDefined(); for (const x of [{ v: 2 }, { cur: 'X' }, { rates: { USD: 0 } }, { moves: [{ id: '1' }] }, { moves: [mv('2027-02-30', 1)] }, { pots: [{}] }, { bills: [bill({ day: 0 })] }, { zero: [3] }]) expect(sane({ ...base(), ...x }), JSON.stringify(x)).toBeUndefined(); expect(sane(null)).toBeUndefined() })
it('lists what is coming in order', () => { const s = base({ bills: [bill(), bill({ id: 'c', every: 'week', next: '2027-01-20', day: 20 })] }); expect(coming(s, '2027-02-01').map(x => x.at)).toEqual(['2027-01-20', '2027-01-27', '2027-01-31']) })
it('lets savings accounts cover the savings goals first', () => { const p = [{ id: 'p', name: 'x', look: 'gift' as const, goal: 9000, cur: 'HTG' as const, at: '2027-01-01', puts: [{ id: '1', at: '2027-01-02', n: 3000 }] }], a = [base().accounts[0], { id: 'v', name: 'Épargne', kind: 'save' as const, cur: 'HTG' as const, start: 2000, off: true }]; expect(plan(base({ accounts: a, pots: p }), '2027-01-22')).toMatchObject({ have: 10000, pots: 1000, free: 9000 }) })
it('forecasts the money at hand and removes a repayment with its movement', () => {
  const s = base({ accounts: [base().accounts[0]], bills: [bill({ next: '2027-01-20', day: 20 }), bill({ id: 'c', t: 'in', amount: 9000, next: '2027-01-27', day: 27, cat: 'job' })] }), f = forecast(s, '2027-01-22', 10); expect(f.map(x => x.v)).toEqual([7000, 7000, 7000, 7000, 7000, 16000, 16000, 16000, 16000, 16000, 16000])
  const d = { ...s, moves: [mv('2027-01-02', 400, { id: 'k', cat: DEBT })], debts: [{ id: 'd', who: 'Ana', dir: 'owe' as const, amount: 1000, cur: 'HTG' as const, at: '2027-01-01', note: '', pays: [{ id: 'k', at: '2027-01-02', n: 400 }] }] }, r = dropMove(d, 'k'); expect(r.moves).toHaveLength(0); expect(r.debts[0].pays).toHaveLength(0)
})
it('fills the demo, its advice and its report in every language', () => { for (const l of ['fr', 'en', 'es', 'ht'] as const) { const t = makeT(l), s = demoState(t, l, true, '2027-01-19'), say = { t, lang: l, money: moneyIn(s, l), num: (x: number) => String(x) }, r = report(s, '2027-01', '2027-01-19', say); expect(sane(JSON.parse(JSON.stringify(s)))).toBeDefined(); expect(advise(s, '2027-01-19', say).length).toBeGreaterThan(3); expect(r.sections.length).toBeGreaterThan(5); expect(JSON.stringify([r, advise(s, '2027-01-19', say)])).not.toMatch(/undefined|NaN|Infinity/); expect(Object.values(balances(s)).every(v => v >= 0), JSON.stringify(balances(s))).toBe(true); expect(csv(s, t).split('\r\n').length).toBe(s.moves.length + 1) } })
