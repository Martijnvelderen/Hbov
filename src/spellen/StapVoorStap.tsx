import { useState } from 'react'
import { foutenVan, hulpVan, isSom } from '../opslag/model'
import { bewaarAntwoord, nu, useWinkel } from '../opslag/winkel'
import { leesInvoer } from '../rekenen/breuk'
import { herkenFout, metEenheid, type Som } from '../rekenen/som'
import { maakSerie, somVanId } from '../rekenen/sommen'
import { HULP } from '../schermen/Rekenen'
import { geluid } from '../ui/geluid'
import { Icoon } from '../ui/Icoon'
import { Feedback, Klaar, Leeg, SpelKop } from '../ui/ui'
import { onthoudSpel } from './Woordlab'
import { Gereedschap } from './Gereedschap'

const maak = (keuze: string): Som[] => keuze === 'fouten' ? foutenVan(nu().antwoorden).filter(isSom).map(x => somVanId(x.item)).filter(s => s !== null).slice(0, 5) : maakSerie(keuze, 5)

function EenSom({ som, laatste, klaar }: { som: Som; laatste: boolean; klaar: (goed: boolean) => void }) {
  const [hulp] = useState(() => hulpVan(nu().antwoorden, som.onderdeel)) // blijft gelijk tijdens de som
  const eind = som.stappen.length - 1, [s, zetS] = useState(hulp === 3 ? eind : 0), [tekst, zetTekst] = useState(''), [hint, zetHint] = useState(false)
  const [melding, zetMelding] = useState<string | null>(null), [pogingen, zetPogingen] = useState(0), [uitslag, zetUitslag] = useState<boolean | null>(null), [af, zetAf] = useState(false), [getoond, zetGetoond] = useState<number[]>([])
  const stap = som.stappen[s], isEind = s === eind
  const leg = (goed: boolean) => { if (uitslag !== null) return; zetUitslag(goed); bewaarAntwoord({ item: som.id, thema: 'rekenen', spel: 'stap', goed }) }
  const verder = () => { zetTekst(''); zetMelding(null); zetPogingen(0); zetHint(false); if (isEind) zetAf(true); else zetS(s + 1) }
  const kijk = (e: React.FormEvent) => {
    e.preventDefault()
    const r = leesInvoer(tekst)
    if (r.soort === 'leeg') return zetMelding('Vul eerst een getal in.')
    if (r.soort === 'ongeldig') return zetMelding(r.melding)
    const ok = r.waarde.is(stap.antwoord); geluid(ok ? 'goed' : 'fout')
    if (isEind) leg(ok)
    if (ok) return verder()
    zetPogingen(pogingen + 1)
    zetMelding(`${metEenheid(r.waarde, stap.eenheid)} klopt nog niet. ` + (herkenFout(r.waarde, stap.antwoord, isEind ? som.valkuilen : []) ?? (hulp === 1 ? 'Kijk nog eens naar de hint en reken rustig na.' : 'Reken het nog eens na, of vraag een hint.')))
  }
  const toonStap = () => { if (isEind) leg(false); zetGetoond([...getoond, s]); verder() }
  return <>
    <section className="kaart som"><p>{som.vraag}</p><p className="afronding"><b>Afronden:</b> {som.afronding}</p></section>
    {!af && <form onSubmit={kijk} className="stapform">
      {hulp < 3 && <ol className="stappen">{som.stappen.map((x, n) => <li key={n} className={n < s ? 'gedaan' : n === s ? 'nu' : ''} aria-current={n === s ? 'step' : undefined}><b>{x.vraag}</b>{n < s && <span><Icoon naam="goed" maat={16} /> {x.uitwerking}</span>}</li>)}</ol>}
      {(hulp === 1 || hint) && <div className="hint"><Icoon naam="lamp" maat={22} />{hulp === 3 ? <ol>{som.stappen.map(x => <li key={x.vraag}><b>{x.vraag}</b> {x.hint}</li>)}</ol> : <p>{stap.hint}</p>}</div>}
      <label htmlFor="antw">{hulp === 3 ? 'Jouw antwoord' : 'Antwoord op deze stap'}</label>
      <div className="invoer"><input id="antw" key={s} inputMode="decimal" autoComplete="off" value={tekst} onChange={e => { zetTekst(e.target.value); zetMelding(null) }} />{stap.eenheid && <span>{stap.eenheid}</span>}</div>
      {melding && <p className="melding fout" role="alert">{melding}</p>}
      <button className="knop groot">Controleer</button>
      <div className="duo-knop">{hulp > 1 && !hint && <button type="button" className="knop licht" onClick={() => zetHint(true)}><Icoon naam="lamp" maat={18} /> Hint</button>}{pogingen >= 2 && <button type="button" className="knop licht" onClick={toonStap}>Laat het antwoord zien</button>}</div>
    </form>}
    {af && <Feedback goed={!!uitslag} titel={uitslag ? 'Goed!' : 'Zo zit het'}>
      <p>Het antwoord is <b className="uitkomst">{metEenheid(som.antwoord, som.eenheid)}</b></p>
      <h3>Uitwerking</h3><ol className="uitwerking">{som.stappen.map((x, n) => <li key={n}>{x.vraag}<b>{x.uitwerking}</b></li>)}</ol>
      <h3>Kan dit kloppen?</h3><p>{som.schatting}</p>
      {som.valkuilen.length > 0 && !som.valkuilen[0].waarde.is(som.antwoord) && <><h3>Veelgemaakte fout</h3><p>Kom je uit op {metEenheid(som.valkuilen[0].waarde, som.eenheid)}? {som.valkuilen[0].uitleg}</p></>}
    </Feedback>}
    {af && <button className="knop groot" autoFocus onClick={() => klaar(!!uitslag)}>{laatste ? 'Bekijk je score' : 'Volgende som'}</button>}
    {!af && <p className="zacht midden">Jouw hulp: {HULP[hulp][0].toLowerCase()}. Verzonnen middelen, geen echte voorschriften.</p>}
  </>
}
export function StapVoorStap({ keuze }: { keuze: string }) {
  const { rekenmachine } = useWinkel().profiel.instellingen, [serie, zetSerie] = useState(() => maak(keuze)), [i, zetI] = useState(0), [goed, zetGoed] = useState(0)
  const terug = keuze === 'fouten' ? 'oefenen' : `rekenen/${keuze}`
  if (!serie.length) return <Leeg titel="Niets te oefenen" tekst="Er staan hier geen sommen klaar." knop="Naar Medisch rekenen" pad="rekenen" />
  if (i >= serie.length) return <Klaar goed={goed} totaal={serie.length} terug={terug} opnieuw={() => { const x = maak(keuze); zetSerie(x.length ? x : maak('basis')); zetI(0); zetGoed(0) }} />
  return <div className="spel"><SpelKop naam="Stap voor Stap" nu={i} totaal={serie.length} terug={terug} />
    <EenSom key={serie[i].id + i} som={serie[i]} laatste={i === serie.length - 1} klaar={g => { if (i === 0) onthoudSpel(`spel/stap/${keuze}`); if (g) zetGoed(goed + 1); if (i === serie.length - 1) geluid('klaar'); zetI(i + 1); scrollTo(0, 0) }} />
    <Gereedschap metRekenmachine={rekenmachine} /></div>
}
