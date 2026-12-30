import { app, lessen, onderdelen, themas } from '../inhoud'
import { foutenVan, isSom, MISSIE, missieVan, rangVan, reeksVan, xpVan } from '../opslag/model'
import { useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from '../ui/Icoon'
import { Mascotte } from '../ui/Mascotte'
import { Balk, Leermiddel } from '../ui/ui'

const SPELNAAM: Record<string, string> = { woordlab: 'Woordlab', kaartenrace: 'Kaartenrace', stap: 'Stap voor Stap', weet: 'Weet je het?' }
export function Home() {
  const { antwoorden: a, profiel: p } = useWinkel()
  const m = missieVan(a), r = rangVan(xpVan(a, p)), reeks = reeksVan(a), fouten = foutenVan(a).length
  const [, spel, wat] = (p.laatsteSpel ?? '').split('/')
  const naam = lessen.find(l => l.id === wat)?.titel ?? onderdelen.find(o => o.id === wat)?.naam ?? themas.find(t => t.id === wat)?.naam ?? 'Gemengd'
  const nieuw = !p.laatsteSpel
  // Eerst wat nog mist voor de missie; daarna verder waar je was.
  const verder = nieuw ? { pad: 'leren/medische-taal/tempo', tekst: 'Je eerste medische woorden' }
    : m.klaar || (m.woorden < MISSIE.woorden && spel !== 'stap') || (m.sommen < MISSIE.sommen && spel === 'stap') ? { pad: p.laatsteSpel!, tekst: `${SPELNAAM[spel]}: ${naam}` }
    : m.woorden < MISSIE.woorden ? { pad: 'spel/woordlab/alles', tekst: 'Woordlab: gemengd' }
    : { pad: 'rekenen/' + (onderdelen.find(o => o.status === 'speelbaar' && a.filter(x => isSom(x) && x.goed && x.item.includes(`:${o.id}:`)).length < 10)?.id ?? 'basis'), tekst: 'Medisch rekenen: Stap voor Stap' }
  return (
    <>
      <header className="welkom">
        <div><p className="merkje">{app.naam}</p><h1>{m.klaar ? 'Missie binnen!' : nieuw ? 'Welkom! Zullen we beginnen?' : 'Fijn dat je er bent'}</h1><p>{nieuw ? `Ik ben ${app.mascotte}. Samen maken we van moeilijke woorden en sommen kleine stukjes.` : m.klaar ? 'Je bent klaar voor vandaag. Meer mag, maar hoeft niet.' : 'Vijf minuten is genoeg voor vandaag.'}</p></div>
        <Mascotte stemming={m.klaar ? 'juicht' : 'blij'} maat={124} />
      </header>
      <button className="verder" onClick={() => ga(verder.pad)}><span><b>{nieuw ? 'Begin hier' : 'Ga verder'}</b><small>{verder.tekst}</small></span><Icoon naam="terug" maat={28} /></button>
      <section className="kaart missie">
        <h2>Missie van vandaag <small>ongeveer 5 minuten</small></h2>
        {([['woorden', m.woorden, MISSIE.woorden, 'woorden of vragen oefenen'], ['sommen', m.sommen, MISSIE.sommen, 'sommen maken']] as const).map(([id, nu, doel, t]) => <div className="taak" key={id}><span className={nu >= doel ? 'vink aan' : 'vink'}>{nu >= doel && <Icoon naam="goed" maat={18} />}</span><div><p>{doel} {t} <b>{nu}/{doel}</b></p><Balk nu={nu} doel={doel} label={`${nu} van ${doel} ${t}`} /></div></div>)}
        <p className="zacht">{m.klaar ? 'Je hebt 30 extra XP verdiend.' : 'Af? Dan krijg je 30 extra XP.'}</p>
      </section>
      <div className="duo">
        <section className="kaart"><h2><Icoon naam="vlam" /> Reeks</h2><p className="getal">{reeks} {reeks === 1 ? 'dag' : 'dagen'}</p><p className="zacht">Een dag gemist? Je reeks wacht gewoon op je.</p></section>
        <section className="kaart"><h2><Icoon naam="ster" /> Speelniveau {r.rang}</h2><p className="getal">{r.binnen} XP</p><Balk nu={r.binnen} doel={r.nodig} label={`${r.binnen} van ${r.nodig} XP`} /><p className="zacht">Nog {r.nodig - r.binnen} XP tot speelniveau {r.rang + 1}</p></section>
      </div>
      {fouten > 0 && <a className="rij" href="#/oefenen"><Icoon naam="herhaal" /><span><b>{fouten} {fouten === 1 ? 'vraag' : 'vragen'} om te herhalen</b><small>Op je foutenlijst</small></span></a>}
      <Leermiddel />
    </>
  )
}
