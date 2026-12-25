/** Every figure the app shows is computed here. No text, so it can be tested alone. */
export const KINDS = ['cash', 'bank', 'mobile', 'card', 'save', 'trading'] as const
export type Kind = typeof KINDS[number]
export const CURS = ['HTG', 'USD', 'EUR', 'CAD', 'DOP', 'MXN', 'GBP', 'CHF', 'BRL', 'CLP', 'XOF', 'XAF'] as const
export type Cur = typeof CURS[number]
export const LOOKS = ['console', 'screen', 'trip', 'book', 'sport', 'coins', 'gift'] as const
export type Look = typeof LOOKS[number]
/** `off`: this money is not for daily spending (savings, trading). */
export interface Account { id: string; name: string; kind: Kind; cur: Cur; start: number; off?: boolean }
/** Built-in categories have no name of their own: it follows the language. */
export interface Cat { id: string; name?: string; icon: string; t: 'out' | 'in'; budget?: number; need?: boolean; trade?: boolean; gone?: boolean }
/** Loans and refunds change the balance, but they are neither income nor spending. */
export const DEBT = 'debt'
export interface Move { id: string; at: string; t: 'out' | 'in' | 'swap'; amount: number; acc: string; to?: string; got?: number; cat?: string; note: string; bill?: string }
export const EVERY = ['week', 'two', 'month', 'year'] as const
export type Every = typeof EVERY[number]
export interface Bill { id: string; name: string; t: 'out' | 'in'; amount: number; acc: string; cat: string; every: Every; next: string; day: number; sub?: boolean }
export interface Pay { id: string; at: string; n: number }
export interface Debt { id: string; who: string; dir: 'owe' | 'lent'; amount: number; cur: Cur; at: string; by?: string; note: string; pays: Pay[] }
export interface Pot { id: string; name: string; look: Look; goal: number; cur: Cur; at: string; by?: string; puts: Pay[]; got?: string }
export interface Sheet { id: string; kind: 'list' | 'note'; title: string; text: string; at: string; items: { id: string; text: string; price?: number; done?: boolean }[] }
/** A prop firm challenge: what it cost, how it ended, what it paid. */
export const STAGES = ['run', 'funded', 'failed'] as const
export type Stage = typeof STAGES[number]
export interface Prop { id: string; firm: string; size: string; cost: number; cur: Cur; at: string; stage: Stage; end?: string; pays: Pay[] }
/** Something wanted, left to cool for a few days before deciding. */
export interface Want { id: string; name: string; price: number; cur: Cur; at: string; wait: number; out?: 'bought' | 'dropped' | 'saved'; end?: string }
/** `cat`: no expense in a category; `zero`: a number of days without spending; `save`: an amount put aside. */
export interface Dare { id: string; kind: 'cat' | 'zero' | 'save'; cat?: string; goal: number; from: string; days: number }
export interface State {
  v: 1; ready: boolean; lang?: string; dark: boolean; flat?: boolean; hide?: boolean; name: string; cur: Cur; /** One unit of a currency, in the main one. */ rates: Partial<Record<Cur, number>>
  accounts: Account[]; cats: Cat[]; moves: Move[]; bills: Bill[]; debts: Debt[]; pots: Pot[]; sheets: Sheet[]; props: Prop[]; wants: Want[]; dares: Dare[]; /** Days marked as « nothing spent ». */ zero: string[]; saved?: string
}
export const CATS: Cat[] = [
  { id: 'food', icon: 'basket', t: 'out', need: true }, { id: 'eat', icon: 'eat', t: 'out' }, { id: 'home', icon: 'home', t: 'out', need: true }, { id: 'power', icon: 'power', t: 'out', need: true }, { id: 'phone', icon: 'phone', t: 'out', need: true }, { id: 'ride', icon: 'ride', t: 'out', need: true }, { id: 'health', icon: 'health', t: 'out', need: true }, { id: 'family', icon: 'family', t: 'out', need: true }, { id: 'wear', icon: 'wear', t: 'out' }, { id: 'fun', icon: 'fun', t: 'out' }, { id: 'subs', icon: 'subs', t: 'out' }, { id: 'learn', icon: 'learn', t: 'out' }, { id: 'prop', icon: 'trade', t: 'out', trade: true }, { id: 'other', icon: 'other', t: 'out' },
  { id: 'job', icon: 'job', t: 'in' }, { id: 'side', icon: 'side', t: 'in' }, { id: 'payout', icon: 'trade', t: 'in', trade: true }, { id: 'help', icon: 'gift', t: 'in' }, { id: 'more', icon: 'other', t: 'in' }]
export const blank = (): State => ({ v: 1, ready: false, dark: true, name: '', cur: 'USD', rates: {}, accounts: [], cats: CATS, moves: [], bills: [], debts: [], pots: [], sheets: [], props: [], wants: [], dares: [], zero: [] })
export const newId = () => crypto.randomUUID()
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

// ---- Dates, written 2027-01-31.
const two = (n: number) => String(n).padStart(2, '0'), utc = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) }, un = (ms: number) => new Date(ms).toISOString().slice(0, 10)
export const keyOf = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` }
export const add = (k: string, n: number) => un(utc(k) + n * 864e5)
export const diff = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5)
export const dow = (k: string) => new Date(utc(k)).getUTCDay()
export const isKey = (k: unknown): k is string => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && un(utc(k)) === k
export const range = (a: string, b: string) => Array.from({ length: Math.max(0, diff(a, b) + 1) }, (_, i) => add(a, i))
/** The same day some months later, or the last day of a shorter month. */
export const plus = (k: string, n: number, day = Number(k.slice(8))) => { const [y, m] = k.split('-').map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate(); return un(Date.UTC(y, m - 1 + n, Math.min(day, last))) }
export const ym = (k: string) => k.slice(0, 7)
export const first = (m: string) => `${m}-01`
export const lastDay = (m: string) => add(plus(first(m), 1), -1)
export const monthBack = (m: string, n: number) => ym(plus(first(m), -n))

// ---- Money.
export const rate = (s: State, c: Cur) => c === s.cur ? 1 : s.rates[c] ?? 0
export const conv = (s: State, n: number, c: Cur) => n * rate(s, c)
export const accOf = (s: State, id?: string) => s.accounts.find(a => a.id === id)
export const catOf = (s: State, id?: string) => s.cats.find(c => c.id === id)
const curOf = (s: State, id?: string) => accOf(s, id)?.cur ?? s.cur
/** A movement in the main currency. */
export const worth = (s: State, m: { amount: number; acc: string }) => conv(s, m.amount, curOf(s, m.acc))
export function balances(s: State): Record<string, number> {
  const b = Object.fromEntries(s.accounts.map(a => [a.id, a.start])); for (const m of s.moves) { if (m.acc in b) b[m.acc] += m.t === 'in' ? m.amount : -m.amount; if (m.t === 'swap' && m.to && m.to in b) b[m.to] += m.got ?? m.amount }
  for (const k in b) b[k] = r2(b[k]); return b
}
export const paid = (l: Pay[]) => r2(l.reduce((n, p) => n + p.n, 0))
export const leftOf = (d: Debt) => Math.max(0, r2(d.amount - paid(d.pays)))
/** Changes the main currency: `r` is what one unit of the new one is worth in the old one. */
export function setMain(s: State, c: Cur, r: number): State {
  if (c === s.cur || !(r > 0)) return s
  const rates: State['rates'] = { [s.cur]: 1 / r }; for (const k of CURS) if (k !== c && k !== s.cur && s.rates[k]) rates[k] = s.rates[k]! / r
  return { ...s, cur: c, rates, cats: s.cats.map(x => x.budget ? { ...x, budget: r2(x.budget / r) } : x) }
}

export const step = (b: Pick<Bill, 'every' | 'day'>, k: string) => b.every === 'week' ? add(k, 7) : b.every === 'two' ? add(k, 14) : plus(k, b.every === 'month' ? 1 : 12, b.day)
export const yearly = (b: Bill) => b.amount * { week: 52, two: 26, month: 12, year: 1 }[b.every]
/** Every date a bill falls on until `to`, starting with the one still unpaid. */
export function dates(b: Bill, to: string) { const out: string[] = []; for (let k = b.next; k <= to && out.length < 400; k = step(b, k)) out.push(k); return out }
export const coming = (s: State, to: string, t?: 'out' | 'in') => s.bills.filter(b => !t || b.t === t).flatMap(b => dates(b, to).map((at, i) => ({ at, b, now: i === 0 }))).sort((x, y) => x.at.localeCompare(y.at))
/** Records a bill as paid and moves it to its next date. `o`: what was really paid, and whether it becomes the usual amount. */
export const settle = (s: State, id: string, today: string, o: { amount?: number; acc?: string; keep?: boolean } = {}): State => { const b = s.bills.find(x => x.id === id); return b ? { ...s, moves: [...s.moves, { id: newId(), at: today, t: b.t, amount: o.amount ?? b.amount, acc: o.acc ?? b.acc, cat: b.cat, note: b.name, bill: b.id }], bills: s.bills.map(x => x.id === id ? { ...x, next: step(x, x.next), ...(o.keep && o.amount ? { amount: o.amount } : {}) } : x) } : s }
export const monday = (k: string) => add(k, -((dow(k) + 6) % 7))
/** One line of a receipt. `bill`: can be paid from here. `move`: the payment already recorded. */
export interface SlipLine { key: string; name: string; at: string; n: number; cur: Cur; state: 'paid' | 'due' | 'late'; bill?: string; debt?: string; move?: string }
export interface Slip { a: string; b: string; lines: SlipLine[]; paid: number; left: number; total: number }
/** What had to be paid between two dates: payments made then, and what is still owed. What was missed before joins the receipt that holds today. */
export function slip(s: State, a: string, b: string, today: string): Slip {
  const from = a <= today && today <= b ? '' : a, st = (at: string) => at < today ? 'late' as const : 'due' as const, L: SlipLine[] = []
  for (const m of s.moves) if (m.bill && m.t === 'out' && m.at >= a && m.at <= b) L.push({ key: m.id, name: m.note, at: m.at, n: m.amount, cur: curOf(s, m.acc), state: 'paid', move: m.id })
  for (const x of coming(s, b, 'out')) if (x.at >= from) L.push({ key: x.b.id + x.at, name: x.b.name, at: x.at, n: x.b.amount, cur: curOf(s, x.b.acc), state: st(x.at), ...(x.now ? { bill: x.b.id } : {}) })
  for (const d of s.debts) if (d.dir === 'owe') { for (const p of d.pays) if (p.at >= a && p.at <= b) L.push({ key: p.id, name: d.who, at: p.at, n: p.n, cur: d.cur, state: 'paid', debt: d.id, ...(s.moves.some(m => m.id === p.id) ? { move: p.id } : {}) }); if (d.by && d.by <= b && d.by >= from && leftOf(d)) L.push({ key: d.id, name: d.who, at: d.by, n: leftOf(d), cur: d.cur, state: st(d.by), debt: d.id }) }
  const add2 = (l: SlipLine[]) => r2(l.reduce((n, x) => n + conv(s, x.n, x.cur), 0)), done = add2(L.filter(x => x.state === 'paid')), left = add2(L.filter(x => x.state !== 'paid'))
  return { a, b, lines: L.sort((x, y) => x.at.localeCompare(y.at) || x.name.localeCompare(y.name)), paid: done, left, total: r2(done + left) }
}
/** What a bill really cost, newest first. */
export function track(s: State, id: string, today: string) { const l = s.moves.filter(m => m.bill === id).sort((a, b) => b.at.localeCompare(a.at)), y = l.filter(m => m.at > plus(today, -12)), n = y.map(m => worth(s, m)); return { l, year: n.reduce((a, b) => a + b, 0), mean: n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0 } }

export interface Plan { have: number; /** Incomes expected in the period kept. */ inc: number; pots: number; due: number; free: number; end: string; pay: boolean; days: number; today: number; allow: number; left: number }
/** What can be spent today: the highest daily amount that holds up to every coming payday, this one and the next.
    A full account three days before payday is therefore not an invitation to empty it. Savings accounts cover the savings goals first. */
export function plan(s: State, today: string): Plan {
  const B = balances(s), open = new Set(s.accounts.filter(a => !a.off).map(a => a.id)), have = s.accounts.reduce((n, a) => n + (a.off ? 0 : conv(s, B[a.id], a.cur)), 0), asked = s.pots.reduce((n, p) => n + (p.got ? 0 : Math.max(0, conv(s, paid(p.puts), p.cur))), 0), cover = s.accounts.reduce((n, a) => n + (a.off && a.kind !== 'trading' ? Math.max(0, conv(s, B[a.id], a.cur)) : 0), 0), pots = Math.max(0, asked - cover)
  const spent = s.moves.reduce((n, m) => n + (m.at === today && m.t === 'out' && !m.bill && m.cat !== DEBT && open.has(m.acc) ? worth(s, m) : 0), 0), far = add(today, 62), all = coming(s, far).filter(x => open.has(x.b.acc)), ins = all.filter(x => x.b.t === 'in' && x.at > today), ends = [...new Set(ins.map(x => add(x.at, -1)))], pay = ends.length > 0; if (!pay) ends.push(lastDay(ym(today)))
  return ends.map(end => { const add2 = (l: typeof all) => l.reduce((n, x) => n + (x.at <= end ? worth(s, x.b) : 0), 0), inc = add2(ins), due = add2(all.filter(x => x.b.t === 'out')), free = have + inc - pots - due, days = diff(today, end) + 1, rate = (free + spent) / days, allow = Math.max(0, rate); return { rate, p: { have, inc, pots, due, free, end, pay, days, today: spent, allow, left: allow - spent } } }).reduce((a, b) => b.rate < a.rate ? b : a).p
}
/** How full the till is: what is still free, against what this period started with. */
export function fill(s: State, today: string) { const p = plan(s, today), from = s.moves.reduce((a, m) => m.t === 'in' && m.bill && m.at > a ? m.at : a, first(ym(today))), used = s.moves.reduce((n, m) => n + (m.t === 'out' && !m.bill && m.cat !== DEBT && m.at >= from ? worth(s, m) : 0), 0); return p.free > 0 ? Math.max(.04, p.free / (p.free + used)) : 0 }
/** The money at hand day by day, if only the recorded bills and incomes happen. Late ones count today. */
export function forecast(s: State, today: string, n = 30) { let v = plan(s, today).have; const c = coming(s, add(today, n)); return range(today, add(today, n)).map((at, i) => { for (const x of c) if (x.at === at || !i && x.at < today) if (!accOf(s, x.b.acc)?.off) v += worth(s, x.b) * (x.b.t === 'in' ? 1 : -1); return { at, v } }) }
/** Removes a movement, and the debt payment recorded with it. */
export const dropMove = (s: State, id: string): State => ({ ...s, moves: s.moves.filter(m => m.id !== id), debts: s.debts.map(d => unpay(d, id)), props: s.props.map(d => unpay(d, id)) })
const unpay = <V extends { pays: Pay[] }>(d: V, id: string): V => d.pays.some(p => p.id === id) ? { ...d, pays: d.pays.filter(p => p.id !== id) } : d
/** Saves a movement, and keeps the notebook line recorded with it in step. */
export function saveMove(s: State, m: Move): State {
  const cur = curOf(s, m.acc), fix = <V extends { pays: Pay[]; cur: Cur }>(d: V): V => d.cur === cur && d.pays.some(p => p.id === m.id) ? { ...d, pays: d.pays.map(p => p.id === m.id ? { ...p, n: m.amount, at: m.at } : p) } : d
  return { ...s, moves: s.moves.some(x => x.id === m.id) ? s.moves.map(x => x.id === m.id ? m : x) : [...s.moves, m], zero: m.t === 'out' ? s.zero.filter(z => z !== m.at) : s.zero, debts: s.debts.map(fix), props: s.props.map(p => fix(p.id === m.id && p.cur === cur ? { ...p, cost: m.amount } : p)) }
}
/** One person paid for several: only their own share is spending, the rest is lent. */
export function share(s: State, m: Move, who: string[]): State {
  const names = who.map(x => x.trim()).filter(Boolean); if (!names.length) return saveMove(s, m)
  const part = Math.floor(m.amount / (names.length + 1) * 100 + 1e-6) / 100, cur = curOf(s, m.acc), L: Debt[] = names.map(x => ({ id: newId(), who: x, dir: 'lent', amount: part, cur, at: m.at, note: m.note, pays: [] }))
  const o = saveMove(s, { ...m, amount: r2(m.amount - part * names.length) }); return part > 0 ? { ...o, debts: [...o.debts, ...L], moves: [...o.moves, ...L.map((d): Move => ({ id: d.id, at: m.at, t: 'out', amount: part, acc: m.acc, cat: DEBT, note: d.who }))] } : o
}
export interface Desk { cost: number; back: number; net: number; run: number; funded: number; failed: number; paid: number; last?: string }
export function desk(s: State): Desk {
  const o: Desk = { cost: 0, back: 0, net: 0, run: 0, funded: 0, failed: 0, paid: 0 }; for (const p of s.props) { o.cost += conv(s, p.cost, p.cur); o.back += conv(s, paid(p.pays), p.cur); o[p.stage]++; if (p.pays.length) o.paid++; if (p.stage === 'failed' && p.end && (!o.last || p.end > o.last)) o.last = p.end }
  o.net = o.back - o.cost; return o
}
export const ripe = (w: Want, today: string) => Math.max(0, diff(today, add(w.at, w.wait)))
export interface DareNow { have: number; left: number; state: 'run' | 'won' | 'lost'; end: string }
export function dareAt(s: State, d: Dare, today: string): DareNow {
  const end = add(d.from, d.days - 1), to = today < end ? today : end, left = Math.max(0, diff(today, end) + 1), M = s.moves.filter(m => m.t === 'out' && !m.bill && m.cat !== DEBT && m.at >= d.from && m.at <= to)
  if (d.kind === 'cat') { const hit = M.filter(m => m.cat === d.cat).map(m => m.at).sort()[0]; return { have: hit ? diff(d.from, hit) : diff(d.from, to) + (left ? 0 : 1), left, state: hit ? 'lost' : left ? 'run' : 'won', end } }
  if (d.kind === 'zero') { const spent = new Set(M.map(m => m.at)), have = range(d.from, to).filter(k => !spent.has(k) && (k < today || s.zero.includes(k))).length; return { have, left, state: have >= d.goal ? 'won' : have + diff(to, end) + (left && !s.zero.includes(today) && !spent.has(today) ? 1 : 0) < d.goal ? 'lost' : 'run', end } }
  const have = Math.max(0, s.pots.reduce((n, p) => n + conv(s, p.puts.reduce((a, x) => a + (x.at >= d.from && x.at <= end ? x.n : 0), 0), p.cur), 0)); return { have, left, state: have >= d.goal ? 'won' : left ? 'run' : 'lost', end }
}
/** Seven days against the seven before. */
export function week(s: State, today: string) { const a = sum(s, add(today, -6), today), b = sum(s, add(today, -13), add(today, -7)), top = Object.keys(a.by).filter(k => !catOf(s, k)?.trade).sort((x, y) => a.by[y] - a.by[x])[0]; return { now: a.out, before: b.out, known: (since(s) ?? today) <= add(today, -13), calm: range(add(today, -6), today).filter(k => !a.days[k] && (k < today || s.zero.includes(k)) && k >= (since(s) ?? today)).length, top, topN: top ? a.by[top] : 0 } }
/** The usual monthly amount of each category, to propose a budget. */
export function habits(s: State, today: string) { const from = since(s), M = from ? [1, 2, 3].map(n => monthBack(ym(today), n)).filter(m => first(m) >= from).map(m => month(s, m)) : [], o: Record<string, number> = {}; for (const m of M) for (const k in m.by) o[k] = (o[k] ?? 0) + m.by[k] / M.length; return o }
export interface Month { in: number; out: number; need: number; tIn: number; tOut: number; by: Record<string, number>; inBy: Record<string, number>; days: Record<string, number>; n: number; net: number }
/** Income and spending between two dates. Trading is counted apart from daily life. */
export function sum(s: State, a: string, b: string): Month {
  const o: Month = { in: 0, out: 0, need: 0, tIn: 0, tOut: 0, by: {}, inBy: {}, days: {}, n: 0, net: 0 }
  for (const m of s.moves) {
    if (m.at < a || m.at > b || m.t === 'swap' || m.cat === DEBT) continue
    const w = worth(s, m), c = catOf(s, m.cat), id = m.cat ?? 'other'; o.n++
    if (m.t === 'in') { o[c?.trade ? 'tIn' : 'in'] += w; o.inBy[id] = (o.inBy[id] ?? 0) + w } else { o[c?.trade ? 'tOut' : 'out'] += w; o.by[id] = (o.by[id] ?? 0) + w; if (!c?.trade) { o.days[m.at] = (o.days[m.at] ?? 0) + w; if (c?.need) o.need += w } }
  }
  o.net = o.in + o.tIn - o.out - o.tOut; return o
}
export const month = (s: State, m: string) => sum(s, first(m), lastDay(m))
export const since = (s: State) => s.moves.reduce<string | undefined>((a, m) => !a || m.at < a ? m.at : a, undefined)
/** Usual living costs for a month: the last three full months, or the pace of the days recorded so far. */
export function usual(s: State, today: string): number | undefined {
  const from = since(s); if (!from) return
  const full = [1, 2, 3].map(n => monthBack(ym(today), n)).filter(m => first(m) >= from || (m === ym(from) && Number(from.slice(8)) <= 5)).map(m => month(s, m).out).filter(n => n > 0)
  if (full.length) return full.reduce((a, b) => a + b, 0) / full.length
  const n = diff(from, today) + 1, x = sum(s, from, today).out; return n >= 7 && x > 0 ? x / n * 30.4 : undefined
}
/** Months that can be lived without any income. Money kept for trading does not count. */
export function runway(s: State, today: string): number | undefined { const u = usual(s, today), B = balances(s); return u ? Math.max(0, s.accounts.reduce((n, a) => n + (a.kind === 'trading' ? 0 : conv(s, B[a.id], a.cur)), 0)) / u : undefined }
export function wealth(s: State) { const B = balances(s), acc = s.accounts.reduce((n, a) => n + conv(s, B[a.id], a.cur), 0), lent = s.debts.reduce((n, d) => n + (d.dir === 'lent' ? conv(s, leftOf(d), d.cur) : 0), 0), owe = s.debts.reduce((n, d) => n + (d.dir === 'owe' ? conv(s, leftOf(d), d.cur) : 0), 0); return { acc, lent, owe, net: acc + lent - owe } }
export interface Budget { c: Cat; spent: number; part: number; /** Where the month will end at this pace. */ pace: number; left: number; day: number }
export function budgets(s: State, today: string): Budget[] {
  const x = month(s, ym(today)), n = Number(lastDay(ym(today)).slice(8)), d = Number(today.slice(8)), fixed = (id: string) => s.moves.reduce((a, m) => a + (m.bill && m.cat === id && ym(m.at) === ym(today) && m.t === 'out' ? worth(s, m) : 0), 0)
  // A rent paid on the first day does not come back every day: only the rest follows the pace.
  return s.cats.filter(c => c.t === 'out' && c.budget && !c.gone).map(c => { const spent = x.by[c.id] ?? 0, f = fixed(c.id), left = c.budget! - spent; return { c, spent, part: spent / c.budget!, pace: f + (spent - f) / d * n, left, day: Math.max(0, left) / (n - d + 1) } })
}
/** Days in a row with a movement, or marked as « nothing spent ». Today may still be empty. */
export function habit(s: State, today: string) { const on = new Set([...s.moves.map(m => m.at), ...s.zero]); let n = 0, k = on.has(today) ? today : add(today, -1); while (on.has(k)) { n++; k = add(k, -1) } return n }
export interface Health { total: number; parts: { id: 'runway' | 'save' | 'budget' | 'bills' | 'debt'; got: number; max: number }[] }
/** Out of 100. What cannot be judged yet is left out. */
export function health(s: State, today: string): Health | undefined {
  const parts: Health['parts'] = [], run = runway(s, today), put = (id: Health['parts'][number]['id'], got: number, max: number) => parts.push({ id, got: Math.max(0, Math.min(max, got)), max })
  if (run !== undefined) put('runway', run / 6 * 30, 30)
  const x = sum(s, add(today, -89), today), inn = x.in + x.tIn; if (inn > 0) put('save', x.net / inn / .2 * 25, 25)
  const B = budgets(s, today); if (B.length) put('budget', B.filter(b => b.part <= 1).length / B.length * 20, 20)
  const out = s.bills.filter(b => b.t === 'out'); if (out.length) put('bills', (1 - out.filter(b => b.next < today).length / out.length) * 15, 15)
  const w = wealth(s); if (s.debts.some(d => d.dir === 'owe')) put('debt', w.owe ? (w.acc > 0 ? 1 - w.owe / (w.acc + w.owe) : 0) * 10 : 10, 10)
  const max = parts.reduce((n, p) => n + p.max, 0); return max >= 40 ? { total: Math.round(parts.reduce((n, p) => n + p.got, 0) / max * 100), parts } : undefined
}
export interface PotNow { have: number; left: number; part: number; full: boolean; month?: number; eta?: string; late: boolean }
export function potAt(p: Pot, today: string): PotNow {
  const have = Math.max(0, paid(p.puts)), left = Math.max(0, r2(p.goal - have)), full = left === 0, age = diff(p.at, today), made = p.puts.filter(x => x.at > p.at).reduce((n, x) => n + x.n, 0), wait = age >= 14 && made > 0 && left ? Math.ceil(left / (made / age)) : undefined
  return { have, left, part: Math.min(1, have / p.goal), full, month: left && p.by && p.by >= today ? Math.min(left, left / ((diff(today, p.by) + 1) / 30.4)) : undefined, eta: wait && wait < 3000 ? add(today, wait) : undefined, late: !full && !!p.by && p.by < today }
}

/** Reads a saved state and refuses what the app could not open. */
export function sane(x: unknown): State | undefined {
  const s = x as State, arr = Array.isArray, obj = (v: unknown) => !!v && typeof v === 'object' && !arr(v), str = (v: unknown): v is string => typeof v === 'string', num = Number.isFinite, opt = (v: unknown) => v === undefined || isKey(v), pays = (l: unknown) => arr(l) && l.every(p => obj(p) && str(p.id) && num(p.n) && isKey(p.at)), cur = (c: unknown) => CURS.includes(c as Cur)
  if (!obj(s) || s.v !== 1 || !str(s.name) || !cur(s.cur) || !obj(s.rates) || !Object.entries(s.rates).every(([k, v]) => cur(k) && num(v) && v > 0)) return
  if (![s.accounts, s.cats, s.moves, s.bills, s.debts, s.pots, s.sheets, s.zero].every(arr)) return
  if (!s.accounts.every(a => obj(a) && str(a.id) && str(a.name) && KINDS.includes(a.kind) && cur(a.cur) && num(a.start)) || !s.cats.every(c => obj(c) && str(c.id) && str(c.icon) && (c.name === undefined || str(c.name)) && ['out', 'in'].includes(c.t) && (c.budget === undefined || num(c.budget)))) return
  if (!s.moves.every(m => obj(m) && str(m.id) && isKey(m.at) && ['out', 'in', 'swap'].includes(m.t) && num(m.amount) && str(m.acc) && str(m.note) && (m.got === undefined || num(m.got)))) return
  if (!s.bills.every(b => obj(b) && str(b.id) && str(b.name) && ['out', 'in'].includes(b.t) && num(b.amount) && EVERY.includes(b.every) && isKey(b.next) && num(b.day) && b.day >= 1 && b.day <= 31)) return
  if (!s.debts.every(d => obj(d) && str(d.id) && str(d.who) && str(d.note) && ['owe', 'lent'].includes(d.dir) && num(d.amount) && cur(d.cur) && isKey(d.at) && opt(d.by) && pays(d.pays))) return
  if (!s.pots.every(p => obj(p) && str(p.id) && str(p.name) && LOOKS.includes(p.look) && num(p.goal) && p.goal > 0 && cur(p.cur) && isKey(p.at) && opt(p.by) && opt(p.got) && pays(p.puts))) return
  if (!s.sheets.every(n => obj(n) && str(n.id) && str(n.title) && str(n.text) && isKey(n.at) && ['list', 'note'].includes(n.kind) && arr(n.items) && n.items.every(i => str(i.text) && (i.price === undefined || num(i.price)))) || !s.zero.every(isKey)) return
  // Backups made before these pages existed do not have them.
  const P = s.props ?? [], W = s.wants ?? [], X = s.dares ?? []; if (![P, W, X].every(arr)) return
  if (!P.every(p => obj(p) && str(p.id) && str(p.firm) && str(p.size) && num(p.cost) && cur(p.cur) && isKey(p.at) && STAGES.includes(p.stage) && opt(p.end) && pays(p.pays)) || !W.every(x => obj(x) && str(x.id) && str(x.name) && num(x.price) && cur(x.cur) && isKey(x.at) && num(x.wait) && x.wait >= 0 && x.wait <= 400 && opt(x.end)) || !X.every(d => obj(d) && str(d.id) && ['cat', 'zero', 'save'].includes(d.kind) && num(d.goal) && d.goal > 0 && isKey(d.from) && num(d.days) && d.days >= 1 && d.days <= 400)) return
  return { ...blank(), ...s, props: P, wants: W, dares: X }
}
