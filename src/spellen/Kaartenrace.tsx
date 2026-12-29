import { useEffect, useState } from 'react'
import { deel, term } from '../inhoud'
import type { TermT } from '../inhoud/schema'
import { bewaarAntwoord, useWinkel } from '../opslag/winkel'
import { geluid } from '../ui/geluid'
import { Icoon } from '../ui/Icoon'
import { Bron, Klaar, Leeg, SpelKop } from '../ui/ui'
import { husselen, kiesVoor, onthoudSpel, terugVan } from './Woordlab'

const PER_RONDE = 4, TIJD = 45
type Ronde = { links: TermT[]; rechts: TermT[] }
const maak = (keuze: string): Ronde[] => { const w = kiesVoor(keuze, 8); return [w.slice(0, PER_RONDE), w.slice(PER_RONDE)].filter(r => r.length).map(r => ({ links: r, rechts: husselen(r) })) }

export function Kaartenrace({ keuze }: { keuze: string }) {
  const { klok } = useWinkel().profiel.instellingen, terug = terugVan(keuze)
  const [rondes, zetRondes] = useState(() => maak(keuze)), [r, zetR] = useState(0), [begonnen, zetBegonnen] = useState(false), [links, zetLinks] = useState<string | null>(null), [rechts, zetRechts] = useState<string | null>(null)
  const [af, zetAf] = useState<string[]>([]), [mis, zetMis] = useState<string[]>([]), [tijd, zetTijd] = useState(TIJD), [bericht, zetBericht] = useState<{ goed: boolean; tekst: string } | null>(null)
  const alle = rondes.flatMap(x => x.links), ronde = rondes[r], rondeKlaar = !!ronde && ronde.links.every(t => af.includes(t.id)), loopt = begonnen && klok && !rondeKlaar && tijd > 0 && !!ronde
  useEffect(() => { if (!loopt) return; const x = setInterval(() => zetTijd(t => Math.max(0, t - 1)), 1000); return () => clearInterval(x) }, [loopt])
  if (!alle.length) return <Leeg titel="Niets te oefenen" tekst="Er staan geen woorden klaar." knop="Terug" pad={terug} />
  const opnieuw = () => { zetRondes(maak(keuze)); zetR(0); zetAf([]); zetMis([]); zetTijd(TIJD); zetBericht(null); zetLinks(null); zetRechts(null) }
  if (!ronde) return <Klaar goed={alle.length - mis.length} totaal={alle.length} terug={terug} opnieuw={opnieuw}><div className="terugblik"><h2>Zo zit het</h2>{alle.map(t => <details key={t.id} className="begrip"><summary><b>{t.term} {mis.includes(t.id) && <small>nog eens oefenen</small>}</b><span>{t.betekenis}</span></summary><p>{t.delen.map(d => `${deel(d).vorm} = ${deel(d).betekenis}`).join('; ')}. {t.weetje}</p><Bron x={t} /></details>)}</div></Klaar>
  if (!begonnen) return <div className="spel"><SpelKop naam="Kaartenrace" nu={0} totaal={alle.length} terug={terug} /><section className="uitleg"><Icoon naam="kaarten" maat={56} /><p>Tik links een term aan en rechts de betekenis die erbij hoort.</p><p>{klok ? `Je hebt ${TIJD} seconden per ronde. Ben je te laat? Dan speel je gewoon door.` : 'De klok staat uit. Neem de tijd.'}</p><button className="knop groot" onClick={() => { zetBegonnen(true); onthoudSpel(`spel/kaartenrace/${keuze}`) }}>Start</button></section></div>
  const probeer = (l: string | null, m: string | null) => {
    zetLinks(l); zetRechts(m)
    if (!l || !m) return
    const a = term(l)!, b = term(m)!, ok = l === m
    zetLinks(null); zetRechts(null); geluid(ok ? 'goed' : 'fout')
    if (ok) { if (!mis.includes(l)) bewaarAntwoord({ item: l, thema: 'medische-taal', spel: 'kaartenrace', goed: true }); zetAf([...af, l]) }
    else if (!mis.includes(l)) { bewaarAntwoord({ item: l, thema: 'medische-taal', spel: 'kaartenrace', goed: false }); zetMis([...mis, l]) }
    const opbouw = a.delen.map(d => `${deel(d).vorm} = ${deel(d).betekenis}`).join(', ')
    zetBericht(ok ? { goed: true, tekst: `${a.term}: ${opbouw}.` } : { goed: false, tekst: `"${b.betekenis}" hoort bij ${b.term}. Kijk naar de stukjes van ${a.term}: ${opbouw}.` })
  }
  return <div className="spel"><SpelKop naam="Kaartenrace" nu={af.length} totaal={alle.length} terug={terug} extra={klok ? <span className={tijd ? 'telling' : 'telling op'} role="timer"><Icoon naam="klok" maat={16} /> {tijd ? tijd : 'Tijd om'}</span> : undefined} />
    <p className="opdracht">Ronde {r + 1} van {rondes.length}{klok && !tijd && !rondeKlaar ? '. De tijd is om, maar maak het rustig af.' : ''}</p>
    <div className="race"><div>{ronde.links.map(t => <button key={t.id} className="racekaart" disabled={af.includes(t.id)} aria-pressed={links === t.id} onClick={() => probeer(links === t.id ? null : t.id, rechts)}>{af.includes(t.id) && <Icoon naam="goed" maat={16} />}<span lang="nl">{t.delen.map((d, n) => <span key={d}>{n > 0 && <wbr />}{deel(d).vorm}</span>)}</span></button>)}</div>
      <div>{ronde.rechts.map(t => <button key={t.id} className="racekaart zacht" aria-label={t.betekenis} disabled={af.includes(t.id)} aria-pressed={rechts === t.id} onClick={() => probeer(links, rechts === t.id ? null : t.id)}>{af.includes(t.id) && <Icoon naam="goed" maat={16} />}<span>{t.betekenis.replace(/(\S)ontsteking/g, '$1\u00adontsteking')}</span></button>)}</div></div>
    <p className={bericht ? (bericht.goed ? 'racebericht goed' : 'racebericht fout') : 'racebericht'} role="status">{bericht && <><Icoon naam={bericht.goed ? 'goed' : 'fout'} maat={20} /><span><b>{bericht.goed ? 'Goed!' : 'Dit is geen paar.'}</b> {bericht.tekst}</span></>}</p>
    {rondeKlaar && <button className="knop groot" autoFocus onClick={() => { if (r === rondes.length - 1) geluid('klaar'); zetR(r + 1); zetTijd(TIJD); zetBericht(null); scrollTo(0, 0) }}>{r === rondes.length - 1 ? 'Bekijk je score' : 'Volgende ronde'}</button>}
  </div>
}
