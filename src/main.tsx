import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { CalendarClock, ChartPie, ChartCandlestick, Hourglass, House, Lightbulb, Menu, NotebookPen, PiggyBank, Play, Plus, ReceiptText, Settings as Gear, WalletCards } from 'lucide-react'
import '@fontsource-variable/bricolage-grotesque/index.css'
import '@fontsource-variable/onest/index.css'
import './styles.css'
import { AppProvider, useApp } from './lib/app'
import { LANGS } from './lib/i18n'
import { Entry } from './ui/Entry'
import { Btn, Modal } from './ui/kit'
import { Mark, Rose } from './ui/Mark'
import { Moment } from './ui/Moment'
import { Scene } from './ui/Scene'
import { Start } from './ui/Start'
import { ThemeBtn } from './ui/Theme'
import Home from './pages/Home'

const Moves = lazy(() => import('./pages/Moves')), Budgets = lazy(() => import('./pages/Budgets')), Bills = lazy(() => import('./pages/Bills')), Pots = lazy(() => import('./pages/Pots')), Book = lazy(() => import('./pages/Book')), Advice = lazy(() => import('./pages/Advice')), Trading = lazy(() => import('./pages/Trading')), Wants = lazy(() => import('./pages/Wants')), Analysis = lazy(() => import('./pages/Analysis')), Settings = lazy(() => import('./pages/Settings'))
function Toast() {
  const { msg, back, set, toast, t, draft } = useApp(), ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = ref.current!; if (el.matches(':popover-open')) el.hidePopover(); if (msg) el.showPopover() }, [msg, back, draft])
  return <div ref={ref} popover="manual" role="status" className="toast"><span>{msg}</span>{back && <button type="button" onClick={() => { set(() => back); toast('') }}>{t('Annuler', 'Undo', 'Deshacer', 'Anile')}</button>}</div>
}
function Tools() {
  const { s, set, t, lang } = useApp()
  return <div className="tools"><select aria-label={t('Langue', 'Language', 'Idioma', 'Lang')} value={lang} onChange={e => set(o => ({ ...o, lang: e.target.value }))}>{LANGS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select><ThemeBtn dark={s.dark} label={s.dark ? t('Mode clair', 'Light mode', 'Modo claro', 'Mòd klè') : t('Mode sombre', 'Dark mode', 'Modo oscuro', 'Mòd nwa')} onToggle={() => { document.documentElement.dataset.theme = s.dark ? 'light' : 'dark'; set(o => ({ ...o, dark: !o.dark })) }} /></div>
}
function App() {
  const { s, demo, openDemo, closeDemo, t, draft, setDraft, win } = useApp(), nav = useNavigate(), at = useLocation().pathname, [more, setMore] = useState(false); useEffect(() => { setMore(false); scrollTo(0, 0) }, [at])
  if (!s.ready) return <><header className="lone"><span className="brand"><Mark /><b>Kès</b></span><Tools /></header><main className="sign"><div><h1>{t('Combien peux-\u2060tu dépenser aujourd’hui ?', 'How much can you spend today?', '¿Cuánto puedes gastar hoy?', 'Konbyen ou ka depanse jodi a?')}</h1><p>{t('Kès répond à cette question chaque matin. Il retient tes factures, met ton épargne à l’abri et te dit ce qui reste. Tout reste sur ton appareil.', 'Kès answers that question every morning. It remembers your bills, protects your savings and tells you what is left. Everything stays on your device.', 'Kès responde a esa pregunta cada mañana. Recuerda tus facturas, protege tu ahorro y te dice lo que queda. Todo queda en tu dispositivo.', 'Kès reponn kesyon sa a chak maten. Li sonje bòdwo ou yo, pwoteje epay ou epi di w sa k rete. Tout bagay rete sou aparèy ou.')}</p><Btn icon={Play} onClick={() => { openDemo(); nav('/'); scrollTo(0, 0) }}>{t('Explorer la démo', 'Explore the demo', 'Explorar la demo', 'Eksplore demo a')}</Btn>{s.flat ? <Rose v={[]} /> : <Scene name="jar" data={{ part: .72 }} />}</div><section className="card"><Start /></section></main><Toast /></>
  const L = [['/', t('Accueil', 'Home', 'Inicio', 'Akèy'), House], ['/moves', t('Mouvements', 'Movements', 'Movimientos', 'Mouvman'), ReceiptText], ['/budgets', 'Budgets', WalletCards], ['/advice', t('Conseils', 'Advice', 'Consejos', 'Konsèy'), Lightbulb], ['/bills', t('Factures', 'Bills', 'Facturas', 'Bòdwo'), CalendarClock], ['/pots', t('Épargne', 'Savings', 'Ahorro', 'Epay'), PiggyBank], ['/book', t('Carnet', 'Notebook', 'Cuaderno', 'Kanè'), NotebookPen], ['/wants', t('Envies et défis', 'Wants and dares', 'Deseos y retos', 'Anvi ak defi'), Hourglass], ['/trading', 'Trading', ChartCandlestick], ['/analysis', t('Analyse', 'Analysis', 'Análisis', 'Analiz'), ChartPie], ['/settings', t('Réglages', 'Settings', 'Ajustes', 'Paramèt'), Gear]] as const
  const link = ([to, l, I]: typeof L[number], side?: boolean) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `${side ? 'side' : ''} ${isActive ? 'active' : ''}`}><I size={20} aria-hidden /><span>{l}</span></NavLink>
  return <div className="shell"><aside><NavLink to="/" className="brand"><Mark /><b>Kès</b></NavLink><nav aria-label={t('Principale', 'Main', 'Principal', 'Prensipal')}>{L.map((x, i) => link(x, i > 3))}<button type="button" className="only-m" aria-haspopup="dialog" onClick={() => setMore(true)}><Menu size={20} aria-hidden /><span>{t('Plus', 'More', 'Más', 'Plis')}</span></button></nav><Btn kind="primary" icon={Plus} className="note-btn" onClick={() => setDraft({})}>{t('Noter', 'Record', 'Anotar', 'Note')}</Btn><Tools /></aside>
    <main>{demo && <div className="demo" role="note"><span>{t('Démo : Sam et ses chiffres sont inventés. Touche à tout, rien n’est gardé.', 'Demo: Sam and these figures are invented. Touch anything, nothing is kept.', 'Demo: Sam y sus cifras son inventados. Toca todo, nada se guarda.', 'Demo: Sam ak chif li yo envante. Manyen tout bagay, anyen pa rete.')}</span><Btn kind="primary" onClick={() => { closeDemo(); nav('/'); scrollTo(0, 0) }}>{t('Quitter la démo', 'Leave the demo', 'Salir de la demo', 'Kite demo a')}</Btn></div>}<Suspense fallback={<div className="page" aria-busy="true" />}><Routes><Route path="/moves" element={<Moves />} /><Route path="/budgets" element={<Budgets />} /><Route path="/advice" element={<Advice />} /><Route path="/bills" element={<Bills />} /><Route path="/pots" element={<Pots />} /><Route path="/book" element={<Book />} /><Route path="/wants" element={<Wants />} /><Route path="/trading" element={<Trading />} /><Route path="/analysis" element={<Analysis />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<Home />} /></Routes></Suspense></main>
    {at !== '/settings' && <Btn kind="primary" icon={Plus} className="fab" aria-label={t('Noter un mouvement', 'Record a movement', 'Anotar un movimiento', 'Note yon mouvman')} onClick={() => setDraft({})} />}{more && <Modal title={t('Plus', 'More', 'Más', 'Plis')} onClose={() => setMore(false)}><nav className="more">{L.slice(4).map(x => link(x))}</nav></Modal>}{draft && <Entry />}{win && !draft && <Moment />}<Toast /></div>
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter>)

// A new version can replace a page while the app is open: load it, once a minute at most.
addEventListener('vite:preloadError', () => { const k = 'kes.reload', last = Number(sessionStorage.getItem(k) ?? 0); if (navigator.onLine && Date.now() - last > 60000) { sessionStorage.setItem(k, String(Date.now())); location.reload() } })
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { /* the app works without it, only not offline */ })
