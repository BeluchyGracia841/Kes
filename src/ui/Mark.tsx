import { useMemo } from 'react'
/** The till: a jar and the coin about to fall into it. */
export function Mark({ size = 32 }: { size?: number }) { return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="mark"><ellipse cx="32" cy="10" rx="9.500" ry="6.500" fill="currentColor" /><path fill="none" stroke="currentColor" strokeWidth="5.500" strokeLinejoin="round" strokeLinecap="round" d="M20 22.500h24M21.500 23v4C16 29.500 13 33 13 38.500V51c0 4.500 3 7.500 7.500 7.500h23c4.500 0 7.500-3 7.500-7.500V38.500C51 33 48 29.500 42.500 27v-4" /><path fill="currentColor" d="M19.500 42.500h25V50a3 3 0 0 1-3 3h-19a3 3 0 0 1-3-3z" /></svg> }
/** Banknote engraving drawn from real days: each petal is a day, as long as its spending. */
export function Rose({ v }: { v: number[] }) {
  const d = useMemo(() => { const w = v.length > 3 ? v : [.5, .8, .4, .9, .6, .7, .5, .75, .45], n = w.length, day = (a: number) => { const x = a / Math.PI / 2 * n % n, i = Math.floor(x), e = (1 - Math.cos((x - i) * Math.PI)) / 2; return w[i] * (1 - e) + w[(i + 1) % n] * e }
    return Array.from({ length: 14 }, (_, k) => { const u = k / 13, N = 420; return 'M' + Array.from({ length: N + 1 }, (_, i) => { const a = i / N * Math.PI * 2, r = 42 + u * 46 + day(a % (Math.PI * 2 - .0001)) * (.25 + .75 * Math.abs(Math.cos(a * n / 2 + u * Math.PI))) * (32 + u * 74); return `${(200 + Math.sin(a) * r).toFixed(1)} ${(200 - Math.cos(a) * r).toFixed(1)}` }).join('L') + 'Z' }) }, [v.join()])
  return <svg className="rose" viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".7">{d.map((p, i) => <path key={i} d={p} opacity={1 - i * .045} />)}</svg>
}
