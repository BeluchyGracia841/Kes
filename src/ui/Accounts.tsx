import { CURS, KINDS, newId, type Account, type Cur, type Kind } from '../lib/core'
import { Trash2 } from 'lucide-react'
import { useApp } from '../lib/app'
import { kindName, SYM } from '../lib/text'
import { Btn, Check, Field, Num } from './kit'
export const CurPick = ({ value, onChange, label, disabled, only }: { value: Cur; onChange: (c: Cur) => void; label: string; disabled?: boolean; only?: readonly Cur[] }) => <select aria-label={label} disabled={disabled} value={value} onChange={e => onChange(e.target.value as Cur)}>{(only ?? CURS).map(c => <option key={c} value={c}>{c}</option>)}</select>
export const newAccount = (name: string, kind: Kind, cur: Cur): Account => ({ id: newId(), name, kind, cur, start: 0, ...(kind === 'save' || kind === 'trading' ? { off: true } : {}) })
/** One line per account. `bal` is what it holds now: typing another figure corrects it. */
export function AccountRow({ a, bal, onChange, onDrop, lock }: { a: Account; bal: number; onChange: (x: Partial<Account>, bal?: number) => void; onDrop?: () => void; lock?: boolean }) {
  const { t } = useApp()
  return <li className="edit-row"><Field label={t('Nom du compte', 'Account name', 'Nombre de la cuenta', 'Non kont lan')}><input maxLength={40} defaultValue={a.name} onChange={e => { const v = e.target.value.trim(); if (v) onChange({ name: v }) }} onBlur={e => { if (!e.target.value.trim()) e.target.value = a.name }} /></Field>
    <Field label={t('Type', 'Type', 'Tipo', 'Kalite')}><select value={a.kind} onChange={e => { const kind = e.target.value as Kind; onChange({ kind, off: kind === 'save' || kind === 'trading' ? true : undefined }) }}>{KINDS.map(k => <option key={k} value={k}>{kindName(t)[k]}</option>)}</select></Field>
    <Field label={t('Monnaie', 'Currency', 'Moneda', 'Lajan')}><CurPick label={t('Monnaie', 'Currency', 'Moneda', 'Lajan')} value={a.cur} disabled={lock} onChange={cur => onChange({ cur })} /></Field>
    <Field label={t('Contient', 'Holds now', 'Contiene', 'Genyen ladan')}><Num value={bal} onChange={n => onChange({}, n ?? 0)} unit={SYM[a.cur]} /></Field>
    {onDrop ? <Btn kind="quiet" icon={Trash2} aria-label={`${t('Supprimer', 'Delete', 'Eliminar', 'Efase')} : ${a.name}`} onClick={onDrop} /> : <span />}
    <Check checked={!a.off} onChange={v => onChange({ off: v ? undefined : true })}>{t('J’y puise pour vivre au quotidien', 'I use it for daily life', 'Lo uso para el día a día', 'Mwen pran ladan pou lavi chak jou')}</Check></li>
}
/** Exchange rates typed by the person: the app never guesses them. */
export function RateRow({ c, main, value, onChange }: { c: Cur; main: Cur; value?: number; onChange: (n?: number) => void }) {
  const { t } = useApp(), flip = !!value && value < .5
  return <div className="form"><Field label={`1 ${c} =`}><Num min={0} required value={value ? Number(value.toPrecision(7)) : undefined} onChange={n => onChange(n && n > 0 ? n : undefined)} unit={main} /></Field><Field label={`1 ${main} =`} hint={flip ? undefined : t('Remplis l’un ou l’autre.', 'Fill in either one.', 'Rellena uno u otro.', 'Ranpli youn oswa lòt.')}><Num min={0} value={value ? Number((1 / value).toPrecision(7)) : undefined} onChange={n => onChange(n && n > 0 ? 1 / n : undefined)} unit={c} /></Field></div>
}
