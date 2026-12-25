import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { blank, keyOf, sane, type Move, type State } from './core'
import { demoState } from './demo'
import { dateText, guess, localeOf, makeT, type Lang, type T } from './i18n'
import { moneyIn, type Money } from './text'

const KEY = 'kes', DEMO = 'kes.demo'
/** The demo lives in its own place, for this tab only: the real accounts are never read nor written while it is open. */
const readDemo = (): State | undefined => { try { const x = sessionStorage.getItem(DEMO); return x ? sane(JSON.parse(x)) : undefined } catch { return undefined } }
const fresh = (s: State) => demoState(makeT(s.lang as Lang), s.lang as Lang, s.dark, keyOf(Date.now()))
const load = (): State => { try { const x = localStorage.getItem(KEY); if (x) { const s = sane(JSON.parse(x)); if (s) return s; localStorage.setItem(`${KEY}.broken`, x) } } catch { /* no storage */ } return blank() }
const read = (): State => { const s = load(); return s.lang ? s : { ...s, lang: guess() } }
const start = (): { s: State; demo: boolean } => { const q = new URLSearchParams(location.search).has('demo'), s = read(), d = q ? fresh(s) : readDemo(); if (q) { history.replaceState(null, '', '/'); try { sessionStorage.setItem(DEMO, JSON.stringify(d)) } catch { /* shown all the same */ } } return d ? { s: d, demo: true } : { s, demo: false } }
/** What the entry window opens with: a movement to change, or a few fields already filled. */
export type Draft = Partial<Move> & { pot?: string; debt?: string }
interface Ctx { s: State; demo: boolean; openDemo: () => void; closeDemo: () => void; set: (f: (s: State) => State) => void; t: T; lang: Lang; today: string; msg: string; toast: (m: string) => void; /** A change that can be undone from the message that announces it. */ act: (f: (s: State) => State, m: string) => void; back?: State; num: (n: number, d?: number) => string; money: Money; /** Never masked: for files. */ plain: Money; date: (k: string, o?: Parameters<typeof dateText>[2]) => string; draft?: Draft; setDraft: (d?: Draft) => void; win: string; setWin: (id: string) => void }
const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)
export function AppProvider({ children }: { children: ReactNode }) {
  const [{ s, demo }, setAll] = useState(start), [msg, setMsg] = useState(''), [back, setBack] = useState<State>(), toast = useCallback((m: string) => { setBack(undefined); setMsg(m) }, []), [today, setToday] = useState(() => keyOf(Date.now())), [draft, setDraft] = useState<Draft>(), [win, setWin] = useState(''), lang = s.lang as Lang
  const set = useCallback((f: (s: State) => State) => setAll(o => { const n = f(o.s); try { if (o.demo) sessionStorage.setItem(DEMO, JSON.stringify(n)); else localStorage.setItem(KEY, JSON.stringify(n)) } catch (e) { console.error(e); toast(makeT(lang)('Sauvegarde impossible : la mémoire du navigateur est pleine.', 'Could not save: the browser storage is full.', 'No se pudo guardar: la memoria del navegador está llena.', 'Pa ka sove: memwa navigatè a plen.')) } return { ...o, s: n } }), [lang, toast])
  const openDemo = useCallback(() => setAll(o => { const d = fresh(o.s); try { sessionStorage.setItem(DEMO, JSON.stringify(d)) } catch (e) { console.error(e) } return { s: d, demo: true } }), []), closeDemo = useCallback(() => setAll(o => { sessionStorage.removeItem(DEMO); return { s: { ...read(), lang: o.s.lang, dark: o.s.dark }, demo: false } }), [])
  useEffect(() => { const h = (e: StorageEvent) => { if (e.key === KEY) setAll(o => o.demo ? o : { s: read(), demo: false }) }; addEventListener('storage', h); return () => removeEventListener('storage', h) }, [])
  useEffect(() => { const f = () => setToday(keyOf(Date.now())), h = setInterval(f, 20000); document.addEventListener('visibilitychange', f); return () => { clearInterval(h); document.removeEventListener('visibilitychange', f) } }, [])
  useEffect(() => { const h = document.documentElement; h.lang = lang; h.dataset.theme = s.dark ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', s.dark ? '#08191F' : '#E4ECEC') }, [lang, s.dark])
  useEffect(() => { if (!msg) return; const h = setTimeout(() => toast(''), back ? 7000 : 4500); return () => clearTimeout(h) }, [msg, back, toast])
  const v = useMemo<Ctx>(() => ({ s, demo, openDemo, closeDemo, set, t: makeT(lang), lang, today, msg, toast, back, act: (f, m) => { set(f); setMsg(m); setBack(s) }, num: (n, d = 0) => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 0, maximumFractionDigits: d }).format(n), money: moneyIn(s, lang, s.hide), plain: moneyIn(s, lang), date: (k, o) => dateText(k, lang, o), draft, setDraft, win, setWin }), [s, demo, openDemo, closeDemo, set, lang, today, msg, back, toast, draft, win])
  return <C.Provider value={v}>{children}</C.Provider>
}
