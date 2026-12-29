import type { ReactNode } from 'react'
import { app } from '../inhoud'
import type { BronT } from '../inhoud/schema'
import { useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from './Icoon'
import { Mascotte } from './Mascotte'

export const Later = () => <span className="later"><Icoon naam="klok" maat={14} /> Komt later</span>
export const Balk = ({ nu, doel, label }: { nu: number; doel: number; label: string }) => <div className="balk" role="progressbar" aria-label={label} aria-valuenow={nu} aria-valuemin={0} aria-valuemax={doel}><i style={{ width: `${Math.min(100, (nu / doel) * 100)}%` }} /></div>
export const Terug = ({ pad, naam }: { pad: string; naam: string }) => <a className="terug" href={`#/${pad}`}><Icoon naam="terug" maat={20} /> {naam}</a>
export const Leermiddel = () => <p className="leermiddel">{app.disclaimer}</p>
export const Leeg = ({ titel, tekst, knop, pad }: { titel: string; tekst: string; knop?: string; pad?: string }) => <section className="leeg"><Mascotte maat={88} /><h2>{titel}</h2><p>{tekst}</p>{knop && <button className="knop" onClick={() => ga(pad!)}>{knop}</button>}</section>
export const datumNl = (d: string) => d.split('-').reverse().map(Number).join('-')
export const Bron = ({ x }: { x: { bron: BronT; controledatum: string; status: string } }) => <p className="bron">Bron: <a href={x.bron.url} target="_blank" rel="noreferrer">{x.bron.naam}</a>, opgezocht op {datumNl(x.controledatum)}. Status: <b>{x.status}</b></p>

export function Segment<T extends string>({ label, waarde, opties, kies }: { label: string; waarde: T; opties: readonly (readonly [T, string])[]; kies: (w: T) => void }) {
  return <div className="segment" role="group" aria-label={label}>{opties.map(([w, n]) => <button key={w} aria-pressed={w === waarde} onClick={() => kies(w)}>{n}</button>)}</div>
}
export function Schakelaar({ label, uitleg, aan, zet }: { label: string; uitleg?: string; aan: boolean; zet: (b: boolean) => void }) {
  return <button className="schakelaar" role="switch" aria-checked={aan} onClick={() => zet(!aan)}><span><b>{label}</b>{uitleg && <small>{uitleg}</small>}</span><em>{aan ? 'Aan' : 'Uit'}</em><i /></button>
}
export function SpelKop({ naam, nu, totaal, terug, extra }: { naam: string; nu: number; totaal: number; terug: string; extra?: ReactNode }) {
  return <header className="spelkop"><button className="rond" aria-label="Stoppen. Wat je al deed, is bewaard." onClick={() => ga(terug)}><Icoon naam="fout" /></button><div><h1>{naam}</h1><Balk nu={nu} doel={totaal} label={`${nu} van ${totaal} gedaan`} /></div>{extra ?? <span className="telling">{Math.min(nu + 1, totaal)}/{totaal}</span>}</header>
}
export function Feedback({ goed, titel, children }: { goed: boolean; titel?: string; children: ReactNode }) {
  return <section className={goed ? 'feedback goed' : 'feedback fout'} role="status"><h2><Icoon naam={goed ? 'goed' : 'fout'} /> {titel ?? (goed ? 'Goed!' : 'Nog niet goed')}</h2>{children}</section>
}
export function Klaar({ goed, totaal, terug, opnieuw, children }: { goed: number; totaal: number; terug: string; opnieuw: () => void; children?: ReactNode }) {
  const { profiel } = useWinkel(), sterk = goed >= totaal * 0.8
  return (
    <section className="klaar">
      <Mascotte stemming={sterk ? 'juicht' : 'blij'} maat={profiel.instellingen.animaties ? 136 : 128} />
      <h1>{goed === totaal ? 'Alles goed!' : sterk ? 'Sterk gedaan!' : 'Klaar, goed geoefend!'}</h1>
      <p><b>{goed} van {totaal}</b> in één keer goed. Je krijgt {goed * 10 + (totaal - goed) * 2} XP.{goed < totaal && ' Wat fout ging, staat op je foutenlijst.'}</p>
      {children}
      <button className="knop groot" onClick={opnieuw}>Nog een potje</button>
      <button className="knop licht groot" onClick={() => ga(terug)}>Klaar</button>
      <Leermiddel />
    </section>
  )
}
export function Uitleg({ alineas, onthoud, knop, klaar }: { alineas: string[]; onthoud: string; knop: string; klaar: () => void }) {
  return <section className="uitleg"><Mascotte stemming="denkt" maat={84} />{alineas.map(x => <p key={x}>{x}</p>)}<p className="onthoud"><Icoon naam="lamp" /> <span><b>Onthoud:</b> {onthoud}</span></p><button className="knop groot" onClick={klaar}>{knop}</button></section>
}
