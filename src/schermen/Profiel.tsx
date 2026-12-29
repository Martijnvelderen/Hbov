import { useRef, useState } from 'react'
import { app, onderdelen, themas } from '../inhoud'
import { badgesVan, dagVan, rangVan, reeksVan, score, xpVan } from '../opslag/model'
import { leesBackup, maakBackup, useWinkel, wijzigInstelling, zetBackup } from '../opslag/winkel'
import { useUpdateTekst, versie, zoekUpdate } from '../update'
import { Icoon } from '../ui/Icoon'
import { Balk, datumNl, Schakelaar, Segment } from '../ui/ui'

function Backup() {
  const kies = useRef<HTMLInputElement>(null), [klaar, zetKlaar] = useState<ReturnType<typeof leesBackup>>(null), [bericht, zetBericht] = useState(''), { antwoorden } = useWinkel()
  const bewaar = () => {
    const u = URL.createObjectURL(new Blob([maakBackup()], { type: 'application/json' })), a = document.createElement('a')
    a.href = u; a.download = `${app.naam.toLowerCase()}-backup-${dagVan(Date.now())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000)
    zetBericht('Je back-up is gemaakt. Kijk bij je downloads en bewaar het bestand op een veilige plek.')
  }
  return <section className="kaart"><h2>Back-up</h2><p>Je voortgang staat alleen op dit apparaat. Maak af en toe een back-up, zeker voor je een nieuwe telefoon neemt.</p>
    <div className="duo-knop"><button className="knop" onClick={bewaar}>Back-up maken</button><button className="knop licht" onClick={() => kies.current?.click()}>Back-up terugzetten</button></div>
    <input ref={kies} type="file" accept=".json,application/json" hidden aria-label="Kies een back-upbestand" onChange={async e => {
      const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
      const x = leesBackup(await f.text()); zetKlaar(x); zetBericht(x ? '' : 'Dit is geen geldige back-up van deze app. Er is niets veranderd.')
    }} />
    {klaar && <div className="melding" role="alert"><p>Deze back-up is van {datumNl(klaar.gemaakt.slice(0, 10))} en bevat {klaar.antwoorden.length} antwoorden. Je huidige voortgang ({antwoorden.length} antwoorden) wordt vervangen.</p><div className="duo-knop"><button className="knop" onClick={() => zetBackup(klaar).then(() => zetBericht('Je voortgang is teruggezet.'), () => zetBericht('Terugzetten lukte niet. Er is niets veranderd.')).finally(() => zetKlaar(null))}>Vervangen</button><button className="knop licht" onClick={() => zetKlaar(null)}>Niet doen</button></div></div>}
    {bericht && <p role="status"><b>{bericht}</b></p>}</section>
}
function Versie() {
  const tekst = useUpdateTekst()
  return <><p className="zacht">Versie van {versie}</p><button className="knop licht" onClick={zoekUpdate}>Zoek naar een nieuwe versie</button>{tekst && <p role="status"><b>{tekst}</b></p>}</>
}
export function Profiel() {
  const { antwoorden: a, profiel: p } = useWinkel(), i = p.instellingen, xp = xpVan(a, p), r = rangVan(xp)
  const rijen = [...themas.filter(t => t.niveaus.some(n => n.status === 'speelbaar')).map(t => [t.naam, score(a.filter(x => x.thema === t.id))] as const), ...onderdelen.filter(o => o.status === 'speelbaar').map(o => [`Rekenen: ${o.naam}`, score(a.filter(x => x.item.startsWith(`som:${o.id}:`)))] as const)]
  return <><h1>Profiel</h1>
    <dl className="cijfers"><div><dt>Speelniveau</dt><dd>{r.rang}</dd></div><div><dt>XP</dt><dd>{xp}</dd></div><div><dt>Dagen geoefend</dt><dd>{reeksVan(a)}</dd></div></dl>
    <section className="kaart"><h2>Badges</h2><ul className="badges">{badgesVan(a, p).map(b => <li key={b.id} className={b.binnen ? 'binnen' : ''}><Icoon naam={b.binnen ? 'ster' : 'slot'} maat={26} /><span><b>{b.naam}</b><small>{b.wat}</small></span><em>{b.binnen ? 'Behaald' : `${b.nu}/${b.doel}`}</em></li>)}</ul></section>
    <section className="kaart"><h2>Voortgang per thema</h2><p className="zacht">Over je laatste 20 vragen.</p>{rijen.map(([n, s]) => <div key={n} className="voortgang"><p>{n} <b>{s.aantal ? `${s.procent}%` : 'nog niet gespeeld'}</b></p><Balk nu={s.procent} doel={100} label={n} /></div>)}<p className="zacht">De andere thema's komen later.</p></section>
    <section className="kaart"><h2>Instellingen</h2><p id="w">Weergave</p><Segment label="Weergave" waarde={i.weergave} opties={[['systeem', 'Automatisch'], ['licht', 'Licht'], ['donker', 'Donker']]} kies={weergave => wijzigInstelling({ weergave })} />
      <Schakelaar label="Animaties" aan={i.animaties} zet={animaties => wijzigInstelling({ animaties })} /><Schakelaar label="Geluid" aan={i.geluid} zet={geluid => wijzigInstelling({ geluid })} />
      <Schakelaar label="Klok in Kaartenrace" uitleg="Te laat zijn kost nooit iets" aan={i.klok} zet={klok => wijzigInstelling({ klok })} /><Schakelaar label="Rekenmachine bij sommen" uitleg="Zet uit om hoofdrekenen te oefenen" aan={i.rekenmachine} zet={rekenmachine => wijzigInstelling({ rekenmachine })} /></section>
    <Backup />
    <section className="kaart"><h2>Over deze app</h2><p><b>{app.disclaimer}</b></p><p>{app.nietOfficieel} Middelen in sommen zijn verzonnen. Alle lesstof heeft nu de status "concept": nog niet door een mens gecontroleerd.</p><p>Geen account, geen advertenties en geen tracking.</p><Versie /></section></>
}
