import { accOf, leftOf, type Bill, type State } from './core'
import type { T } from './i18n'
import type { Money } from './text'
const esc = (x: string) => x.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), k = (d: string) => d.replaceAll('-', '')
/** Lines are cut at 75 bytes, as calendars require, without splitting a letter. */
const fold = (l: string) => { const out: string[] = []; let a = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out.push(a); a = ' '; n = 1 } a += c; n += b } return [...out, a].join('\r\n') }
/** A bill of the 31st falls on the last day of shorter months. */
const monthDay = (d: number) => d > 28 ? `BYMONTHDAY=${Array.from({ length: d - 27 }, (_, i) => 28 + i).join()};BYSETPOS=-1` : `BYMONTHDAY=${d}`
const rule = (b: Bill) => b.every === 'week' ? 'FREQ=WEEKLY' : b.every === 'two' ? 'FREQ=WEEKLY;INTERVAL=2' : b.every === 'month' ? `FREQ=MONTHLY;${monthDay(b.day)}` : 'FREQ=YEARLY'
/** Bills and dated debts for the phone's calendar, with an alarm the evening before. */
export function ics(s: State, t: T, money: Money): string {
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = (id: string, at: string, title: string, r?: string) => ['BEGIN:VEVENT', `UID:${id}@kes`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${k(at)}`, ...(r ? [`RRULE:${r}`] : []), `SUMMARY:${esc(title)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT']
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kes//Kes//FR', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:Kès`,
    ...s.bills.flatMap(b => ev(b.id, b.next, `${b.t === 'out' ? t('À payer', 'To pay', 'Por pagar', 'Pou peye') : t('À recevoir', 'To receive', 'Por recibir', 'Pou resevwa')} : ${b.name}, ${money(b.amount, accOf(s, b.acc)?.cur)}`, rule(b))),
    ...s.debts.filter(d => d.by && leftOf(d)).flatMap(d => ev(d.id, d.by!, `${d.dir === 'owe' ? t('À rembourser', 'To pay back', 'Por devolver', 'Pou ranbouse') : t('On me rembourse', 'To be paid back', 'Me devuelven', 'Yo ranbouse m')} : ${d.who}, ${money(leftOf(d), d.cur)}`)), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
