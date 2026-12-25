import { useState } from 'react'
export interface Bar { label: string; text: string; bars: { v: number; c: 'in' | 'out' | 'bad' | 'low' }[] }
/** Bars whose exact figure is written below: by pointer, by finger or with the keyboard. */
export function Chart({ items, label, rest, axis }: { items: Bar[]; label: string; rest?: string; axis?: string[] }) {
  const [i, setI] = useState<number>(), x = i === undefined ? undefined : items[i]
  return <div><div className="chart" role="group" aria-label={label} onPointerLeave={() => setI(undefined)}>{items.map((b, k) => <button key={k} type="button" aria-label={`${b.label} : ${b.text}`} onPointerEnter={() => setI(k)} onFocus={() => setI(k)} onBlur={() => setI(undefined)}>{b.bars.map((z, j) => <i key={j} className={`c-${z.c}`} style={{ height: `${Math.max(0, Math.min(1, z.v)) * 100}%`, animationDelay: `${Math.min(k * 14, 300)}ms` }} />)}</button>)}</div>{axis && <div className="axis" aria-hidden>{axis.map(x => <span key={x}>{x}</span>)}</div>}<p className="small muted num">{x ? `${x.label} : ${x.text}` : rest ?? '\u00a0'}</p></div>
}
