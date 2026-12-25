import { conv, type Slip, type State } from './core'
import type { T } from './i18n'
import type { Money } from './text'
interface Say { t: T; money: Money; date: (k: string, o?: { short?: boolean }) => string }
const words = (t: T) => ({ paid: t('Payé', 'Paid', 'Pagado', 'Peye'), left: t('Reste à payer', 'Left to pay', 'Falta pagar', 'Rete pou peye'), total: 'Total', late: t('en retard', 'late', 'atrasado', 'an reta'), none: t('Rien à payer', 'Nothing to pay', 'Nada que pagar', 'Pa gen anyen pou peye') })
/** The receipt as a message. */
export function slipText(x: Slip, title: string, { t, money, date }: Say): string {
  const W = words(t); return [`Kès · ${title}`, '', ...(x.lines.length ? x.lines.map(l => `${l.state === 'paid' ? '✓' : '☐'} ${date(l.at, { short: true })} · ${l.name} : ${money(l.n, l.cur)}${l.state === 'late' ? ` (${W.late})` : ''}`) : [W.none]), '', `${W.total} : ${money(x.total)}`, `${W.paid} : ${money(x.paid)}`, `${W.left} : ${money(x.left)}`].join('\n')
}
/** The receipt on a narrow page, as long as its lines. */
export async function slipPdf(s: State, x: Slip, title: string, { t, money, date }: Say): Promise<Uint8Array> {
  const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib'), doc = await PDFDocument.create(), f = await doc.embedFont(StandardFonts.Helvetica), b = await doc.embedFont(StandardFonts.HelveticaBold), W = words(t), w = 320, M = 26, n = Math.max(1, x.lines.length), h = 206 + n * 32, set = new Set(f.getCharacterSet()), INK = rgb(.05, .16, .2), GREY = rgb(.4, .46, .48), HOT = rgb(.66, .42, .04), GREEN = rgb(.05, .45, .32), RED = rgb(.7, .16, .26)
  const clean = (v: string) => [...v.replace(/[\u202f\u00a0\u2009]/g, ' ')].filter(c => set.has(c.codePointAt(0)!)).join(''), p = doc.addPage([w, h]); let y = h - 40
  const cut = (v: string, font: typeof f, size: number, max: number) => { let z = clean(v); if (font.widthOfTextAtSize(z, size) <= max) return z; while (z && font.widthOfTextAtSize(`${z}...`, size) > max) z = z.slice(0, -1); return `${z}...` }
  const left = (v: string, size: number, font = f, color = INK, max = w - 2 * M) => p.drawText(cut(v, font, size, max), { x: M, y, size, font, color }), right = (v: string, size: number, font = f, color = INK) => { const z = clean(v), l = font.widthOfTextAtSize(z, size); p.drawText(z, { x: w - M - l, y, size, font, color }); return l }
  const rule = () => p.drawLine({ start: { x: M, y }, end: { x: w - M, y }, thickness: .8, color: GREY, dashArray: [3, 3] })
  doc.setTitle(`Kès - ${title}`); doc.setCreator('Kès'); left('KÈS', 11, b, HOT); y -= 22; left(title, 14, b); y -= 16; rule(); y -= 20
  if (!x.lines.length) { left(W.none, 11, f, GREY); y -= 32 }
  for (const l of x.lines) { const r = right(money(l.n, l.cur), 11, b); left(l.name, 11, f, INK, w - 2 * M - r - 12); y -= 13; left(`${date(l.at, { short: true })} · ${l.state === 'paid' ? W.paid : l.state === 'late' ? W.late : t('à payer', 'to pay', 'por pagar', 'pou peye')}${l.cur !== s.cur ? ` · ${money(conv(s, l.n, l.cur))}` : ''}`, 8.5, f, l.state === 'paid' ? GREEN : l.state === 'late' ? RED : GREY); y -= 19 }
  rule(); y -= 20; for (const [k, v, big] of [[W.total, x.total, 0], [W.paid, x.paid, 0], [W.left, x.left, 1]] as const) { if (big) y -= 5; left(k, big ? 13 : 10.5, big ? b : f); right(money(v), big ? 15 : 10.5, b, big && !v ? GREEN : INK); y -= big ? 0 : 19 }
  return doc.save()
}
