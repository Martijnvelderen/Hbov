import { useState } from 'react'
import { lessen, themas, vraag, vragen } from '../inhoud'
import { foutenVan, kiesTermen } from '../opslag/model'
import { bewaarAntwoord, nu } from '../opslag/winkel'
import { geluid } from '../ui/geluid'
import { Bron, Feedback, Klaar, Leeg, SpelKop } from '../ui/ui'
import { husselen, onthoudSpel } from './Woordlab'

const PER_POTJE = 8
/** De keuze is een les, een heel thema of je fouten. */
function maakPotje(keuze: string) {
  const a = nu().antwoorden
  const ids = keuze === 'fouten' ? foutenVan(a).filter(x => vraag(x.item)).map(x => x.item) : vragen.filter(v => v.les === keuze || v.thema === keuze).map(v => v.id)
  return kiesTermen(ids, a, PER_POTJE).map(id => { const v = vraag(id)!; return { v, opties: husselen([v.goed, ...v.fout.map(f => f.tekst)]) } })
}
const terugVan = (keuze: string) => {
  if (keuze === 'fouten') return 'oefenen'
  const les = lessen.find(l => l.id === keuze)
  return les ? `leren/${les.thema}/${les.id}` : themas.some(t => t.id === keuze) ? `leren/${keuze}` : 'leren'
}

export function WeetJeHet({ keuze }: { keuze: string }) {
  const [potje, zetPotje] = useState(() => maakPotje(keuze)), [i, zetI] = useState(0), [gekozen, zetGekozen] = useState<string | null>(null), [goedTot, zetGoed] = useState(0)
  const terug = terugVan(keuze)
  if (!potje.length) return <Leeg titel="Niets te oefenen" tekst={keuze === 'fouten' ? 'Je hebt al je foute vragen goed gemaakt.' : 'Er staan hier geen vragen klaar.'} knop="Terug" pad={terug} />
  if (i >= potje.length) return <Klaar goed={goedTot} totaal={potje.length} terug={terug} opnieuw={() => { zetPotje(maakPotje(keuze)); zetI(0); zetGoed(0); zetGekozen(null) }} />
  const { v, opties } = potje[i], af = gekozen !== null, goed = gekozen === v.goed
  const antwoord = (tekst: string) => {
    if (af) return
    const ok = tekst === v.goed
    if (i === 0) onthoudSpel(`spel/weet/${keuze}`)
    zetGekozen(tekst); if (ok) zetGoed(goedTot + 1); geluid(ok ? 'goed' : 'fout')
    bewaarAntwoord({ item: v.id, thema: v.thema, spel: 'weet', goed: ok })
    if (i === potje.length - 1) geluid('klaar')
  }
  // Eerst de fout die jij koos, daarna de andere twee.
  const waarom = [...v.fout].sort((x, y) => Number(y.tekst === gekozen) - Number(x.tekst === gekozen))
  return <div className="spel"><SpelKop naam="Weet je het?" nu={i + (af ? 1 : 0)} totaal={potje.length} terug={terug} extra={<span className="telling">{i + 1}/{potje.length}</span>} />
    <p className="opdracht">{lessen.find(l => l.id === v.les)?.titel}</p><h2 className="vraag kennis">{v.vraag}</h2>
    <div className="opties">{opties.map(o => <button key={o} disabled={af} className={af ? (o === v.goed ? 'optie juist' : o === gekozen ? 'optie mis' : 'optie') : 'optie'} onClick={() => antwoord(o)}>{o}{af && (o === v.goed ? <em>Goede antwoord</em> : o === gekozen ? <em>Jouw antwoord</em> : null)}</button>)}</div>
    {af && <><Feedback goed={goed}><p>{v.uitleg}</p>
      <p className="waarom"><b>Waarom de andere antwoorden niet kloppen:</b></p>
      <ul className="waarom">{waarom.map(f => <li key={f.tekst}><b>{f.tekst}</b>: {f.waarom}</li>)}</ul>
      <Bron x={v} /></Feedback>
      <button className="knop groot" autoFocus onClick={() => { zetI(i + 1); zetGekozen(null); scrollTo(0, 0) }}>{i === potje.length - 1 ? 'Bekijk je score' : 'Volgende'}</button></>}
  </div>
}
