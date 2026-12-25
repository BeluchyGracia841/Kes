import type { ReactNode } from 'react'
import { ArrowLeftRight, HandCoins } from 'lucide-react'
import { useApp } from '../lib/app'
import { accOf, catOf, DEBT, type Move } from '../lib/core'
import { catText } from '../lib/text'
import { catIcon } from './icons'
/** One movement. It opens to be changed or deleted. */
export function Row({ m, day }: { m: Move; day?: boolean }) {
  const { s, t, money, date, setDraft } = useApp(), a = accOf(s, m.acc), c = catOf(s, m.cat), I = m.t === 'swap' ? ArrowLeftRight : m.cat === DEBT ? HandCoins : catIcon(c?.icon), cat = m.t === 'swap' ? t('Transfert', 'Transfer', 'Traspaso', 'Transfè') : catText(t, s, m.cat)
  const sub: ReactNode = [m.note ? cat : '', m.t === 'swap' ? `${a?.name ?? ''} → ${accOf(s, m.to)?.name ?? ''}` : a?.name, day ? date(m.at, { short: true }) : ''].filter(Boolean).join(' · ')
  return <button type="button" className="rowline" onClick={() => setDraft(m)}><span className={`ico ${m.t === 'in' ? 'in' : ''}`}><I size={19} aria-hidden /></span><span><strong>{m.note || cat}</strong><small>{sub}</small></span><span className={`num ${m.t === 'in' ? 'gain' : ''}`}>{m.t === 'in' ? '+' : m.t === 'out' ? '-' : ''}{money(m.amount, a?.cur)}{m.t === 'swap' && m.got !== undefined && <small>{money(m.got, accOf(s, m.to)?.cur)}</small>}</span></button>
}
