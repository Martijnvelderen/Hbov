import { useState } from 'react'
import { deel, term, termen, vraag } from '../inhoud'
import { foutenVan, isSom } from '../opslag/model'
import { useWinkel } from '../opslag/winkel'
import { somVanId } from '../rekenen/sommen'
import { ga } from '../route'
import { Bron, Later, Leermiddel, Segment } from '../ui/ui'

const kaal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function Fouten() {
  const f = foutenVan(useWinkel().antwoorden), w = f.filter(x => !isSom(x) && term(x.item)), s = f.filter(x => isSom(x) && somVanId(x.item)), v = f.filter(x => vraag(x.item))
  return <>
    {!w.length && !s.length && !v.length ? <section className="kaart"><h2>Je foutenlijst is leeg</h2><p>Gaat er iets fout in een spel, dan komt het hier te staan. Heb je het daarna goed, dan verdwijnt het weer.</p><button className="knop" onClick={() => ga('leren')}>Kies een spel</button></section> : <>
      {w.length > 0 && <section className="kaart"><h2>Woorden ({w.length})</h2><ul className="woorden">{w.slice(0, 20).map(x => <li key={x.item}><b>{term(x.item)!.term}</b><span>{term(x.item)!.betekenis}</span></li>)}</ul><button className="knop groot" onClick={() => ga('spel/woordlab/fouten')}>Oefen deze woorden</button></section>}
      {v.length > 0 && <section className="kaart"><h2>Vragen ({v.length})</h2><ul className="woorden">{v.slice(0, 10).map(x => <li key={x.item}><span>{vraag(x.item)!.vraag}</span></li>)}</ul><button className="knop groot" onClick={() => ga('spel/weet/fouten')}>Oefen deze vragen</button></section>}
      {s.length > 0 && <section className="kaart"><h2>Sommen ({s.length})</h2><ul className="woorden">{s.slice(0, 10).map(x => <li key={x.item}><span>{somVanId(x.item)!.vraag}</span></li>)}</ul><button className="knop groot" onClick={() => ga('spel/stap/fouten')}>Maak deze sommen opnieuw</button></section>}</>}
    <section className="kaart"><h2>Slim herhalen <Later /></h2><p className="zacht">Dan komt moeilijke stof vanzelf vaker terug en bekende stof steeds later.</p></section>
  </>
}
function Begrippen() {
  const [q, zetQ] = useState(''), z = kaal(q.trim())
  const gevonden = termen.filter(t => kaal(`${t.term} ${t.betekenis} ${t.delen.map(d => deel(d).betekenis).join(' ')}`).includes(z)).sort((a, b) => a.term.localeCompare(b.term, 'nl'))
  return <><label className="zoek">Zoek een woord of betekenis<input type="search" value={q} onChange={e => zetQ(e.target.value)} placeholder="Bijvoorbeeld hart of -itis" autoComplete="off" /></label>
    <p className="zacht" role="status">{gevonden.length} van {termen.length} begrippen</p>
    {gevonden.map(t => <details key={t.id} className="begrip"><summary><b>{t.term}</b><span>{t.betekenis}</span></summary><ul>{t.delen.map(d => <li key={d}><b>{deel(d).vorm}</b> = {deel(d).betekenis}</li>)}</ul><p>{t.weetje}</p><Bron x={t} /></details>)}
    {!gevonden.length && <p>Niets gevonden. Probeer een korter stukje van het woord.</p>}</>
}
export function Oefenen() {
  const [w, zet] = useState<'fouten' | 'begrippen'>('fouten')
  return <><h1>Oefenen</h1><Segment label="Onderdeel" waarde={w} opties={[['fouten', 'Foutenlijst'], ['begrippen', 'Begrippenlijst']]} kies={zet} />{w === 'fouten' ? <Fouten /> : <Begrippen />}<Leermiddel /></>
}
