import { useEffect, useRef } from 'react'
import { useApp } from '../lib/app'
import { Btn } from './kit'
import { calm, Scene } from './Scene'
export const canMoment = (flat?: boolean) => !flat && !calm()
/** A savings goal is complete. It leaves by itself. */
export function Moment() {
  const { s, t, win, setWin } = useApp(), ref = useRef<HTMLDialogElement>(null), p = s.pots.find(x => x.id === win), out = () => setWin('')
  useEffect(() => { const d = ref.current!; d.showModal(); const h = setTimeout(() => setWin(''), 5200); return () => { clearTimeout(h); d.close() } }, [setWin])
  return <dialog ref={ref} className="moment" aria-labelledby="moment" onCancel={e => { e.preventDefault(); out() }} onClick={out}><Scene name="prize" data={{ look: p?.look ?? 'coins', part: 1, win: true }} /><h2 id="moment">{t('Somme complète', 'Amount complete', 'Suma completa', 'Kantite a konplè')}</h2><p>{p?.name}</p><Btn autoFocus onClick={out}>{t('Continuer', 'Continue', 'Continuar', 'Kontinye')}</Btn></dialog>
}
