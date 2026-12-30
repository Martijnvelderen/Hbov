import { useState } from 'react'
import { deel, lessen, term, termen, woorddelen } from '../inhoud'
import type { TermT } from '../inhoud/schema'
import { foutenVan, isSom, kiesTermen } from '../opslag/model'
import { bewaarAntwoord, nu, wijzigProfiel } from '../opslag/winkel'
import { geluid } from '../ui/geluid'
import { Bron, Feedback, Klaar, Leeg, SpelKop } from '../ui/ui'

export const husselen = <T,>(x: T[]) => x.map(v => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(v => v[1])
export function kiesVoor(keuze: string, n: number) {
  const a = nu().antwoorden
  const ids = keuze === 'fouten' ? foutenVan(a).filter(x => !isSom(x) && term(x.item)).map(x => x.item) : termen.filter(t => keuze === 'alles' || t.les === keuze).map(t => t.id)
  return kiesTermen(ids, a, n).map(id => term(id)!)
}
export const terugVan = (keuze: string) => keuze === 'fouten' ? 'oefenen' : lessen.some(l => l.id === keuze && l.thema === 'medische-taal') ? `leren/medische-taal/${keuze}` : 'leren/medische-taal'
export const onthoudSpel = (pad: string) => { if (!pad.endsWith('/fouten')) wijzigProfiel(p => ({ ...p, laatsteSpel: pad })) }

type Vraag = { t: TermT; soort: 'bouw'; blokjes: string[] } | { t: TermT; soort: 'betekenis'; opties: TermT[] }
function maakVragen(keuze: string): Vraag[] {
  return kiesVoor(keuze, 8).map((t, i) => {
    if (i % 3 === 2) {
      const zelfde = termen.filter(x => x.id !== t.id && x.delen.some(d => t.delen.includes(d))), rest = termen.filter(x => x.id !== t.id && !zelfde.includes(x))
      return { t, soort: 'betekenis', opties: husselen([t, ...[...husselen(zelfde), ...husselen(rest)].slice(0, 3)]) }
    }
    // Afleiders betekenen altijd iets anders dan de goede stukjes, zodat er maar één goed antwoord is.
    const goed = t.delen.map(deel), afleiders = husselen(woorddelen.filter(d => !goed.some(g => g.betekenis === d.betekenis || g.vorm === d.vorm))).slice(0, 6 - goed.length)
    return { t, soort: 'bouw', blokjes: husselen([...goed, ...afleiders]).map(d => d.id) }
  })
}

export function Woordlab({ keuze }: { keuze: string }) {
  const [vragen, zetVragen] = useState(() => maakVragen(keuze)), [i, zetI] = useState(0), [gelegd, zetGelegd] = useState<string[]>([]), [gekozen, zetGekozen] = useState<string | null>(null), [goedTot, zetGoed] = useState(0)
  const terug = terugVan(keuze)
  if (!vragen.length) return <Leeg titel="Niets te oefenen" tekst="Er staan geen woorden klaar." knop="Terug" pad={terug} />
  if (i >= vragen.length) return <Klaar goed={goedTot} totaal={vragen.length} terug={terug} opnieuw={() => { zetVragen(maakVragen(keuze === 'fouten' && !kiesVoor('fouten', 1).length ? 'alles' : keuze)); zetI(0); zetGoed(0); zetGelegd([]); zetGekozen(null) }} />
  const v = vragen[i], t = v.t, af = gekozen !== null, goed = gekozen === t.id
  const antwoord = (g: string) => {
    if (af) return
    const ok = g === t.id
    if (i === 0) onthoudSpel(`spel/woordlab/${keuze}`)
    zetGekozen(g); if (ok) zetGoed(goedTot + 1); geluid(ok ? 'goed' : 'fout')
    bewaarAntwoord({ item: t.id, thema: 'medische-taal', spel: 'woordlab', goed: ok })
    if (i === vragen.length - 1) geluid('klaar')
  }
  const controleer = () => antwoord(gelegd.map(d => deel(d).vorm).join('') === t.term ? t.id : 'fout')
  const verkeerd = v.soort === 'bouw' ? gelegd.filter(d => !t.delen.includes(d)) : []
  return <div className="spel"><SpelKop naam="Woordlab" nu={i + (af ? 1 : 0)} totaal={vragen.length} terug={terug} extra={<span className="telling">{i + 1}/{vragen.length}</span>} />
    {v.soort === 'bouw' ? <>
      <p className="opdracht">Bouw het woord voor</p><h2 className="vraag">{t.betekenis}</h2>
      <div className="bouwplek" aria-label="Jouw woord">{gelegd.length ? gelegd.map((d, n) => <button key={d} disabled={af} aria-label={`Haal ${deel(d).vorm} weg`} className={af ? (t.delen[n] === d ? 'blok juist' : 'blok mis') : 'blok'} onClick={() => zetGelegd(gelegd.filter(x => x !== d))}>{deel(d).vorm}</button>) : <span>Tik {t.delen.length} stukjes aan, in de goede volgorde</span>}</div>
      {!af && <><div className="blokjes">{v.blokjes.map(d => <button key={d} className="blok" disabled={gelegd.includes(d) || gelegd.length >= t.delen.length} onClick={() => zetGelegd([...gelegd, d])}>{deel(d).vorm}</button>)}</div>
        <button className="knop groot" disabled={gelegd.length < t.delen.length} onClick={controleer}>Controleer</button></>}
    </> : <>
      <p className="opdracht">Wat betekent</p><h2 className="vraag">{t.term}</h2>
      <div className="opties">{v.opties.map(o => <button key={o.id} disabled={af} className={af ? (o.id === t.id ? 'optie juist' : o.id === gekozen ? 'optie mis' : 'optie') : 'optie'} onClick={() => antwoord(o.id)}>{o.betekenis}{af && (o.id === t.id ? <em>Goede antwoord</em> : o.id === gekozen ? <em>Jouw antwoord</em> : null)}</button>)}</div>
    </>}
    {af && <><Feedback goed={goed}>
      <p className="opbouw">{t.delen.map(d => <span key={d}><b>{deel(d).vorm}</b> {deel(d).betekenis}</span>)}</p>
      <p><b>{t.term}</b> = {t.betekenis}. {t.weetje}</p>
      {v.soort === 'bouw' ? <>{!goed && !verkeerd.length && <p>Je had de goede stukjes, maar in een andere volgorde.</p>}<p className="waarom"><b>{goed ? 'De andere stukjes pasten niet' : 'Waarom de andere stukjes niet passen'}:</b> {v.blokjes.filter(d => !t.delen.includes(d)).map(d => `${deel(d).vorm} = ${deel(d).betekenis}`).join('; ')}.</p></>
        : <p className="waarom"><b>De andere betekenissen horen bij:</b> {v.opties.filter(o => o.id !== t.id).map(o => `${o.term} (${o.betekenis})`).join('; ')}.</p>}
      <Bron x={t} /></Feedback>
      <button className="knop groot" autoFocus onClick={() => { zetI(i + 1); zetGelegd([]); zetGekozen(null); scrollTo(0, 0) }}>{i === vragen.length - 1 ? 'Bekijk je score' : 'Volgende'}</button></>}
  </div>
}
