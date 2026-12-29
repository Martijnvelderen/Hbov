import { useState } from 'react'
import { niveaus, onderdelen } from '../inhoud'
import { hulpVan, score } from '../opslag/model'
import { leesUitleg, useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from '../ui/Icoon'
import { Later, Leeg, Leermiddel, Terug, Uitleg } from '../ui/ui'

export const HULP = { 1: ['Samen', 'We doen elke stap samen, met een hint erbij.'], 2: ['Met hulp achter de hand', 'Je ziet de stappen. Een hint krijg je als je erom vraagt.'], 3: ['Zelf', 'Je rekent de hele som zelf uit. Een hint kan altijd.'] } as const
export function Rekenen() {
  const { antwoorden } = useWinkel()
  return <><h1>Medisch rekenen</h1><p>Rustig aan: nauwkeurig is belangrijker dan snel. Er loopt hier geen klok.</p>
    <ol className="rivier pad">{onderdelen.map(o => {
      const s = score(antwoorden.filter(a => a.item.startsWith(`som:${o.id}:`))), open = o.status === 'speelbaar'
      const in_ = <><span><b>{o.nummer}. {o.naam}</b><small>{o.kort}</small><small>Niveau {o.niveau}: {niveaus[o.niveau].naam.replace(/^Jaar \d: /, '')}</small></span>{open ? <em className="open">{s.aantal ? `${s.procent}% goed` : 'Speel'}</em> : <Later />}</>
      return <li key={o.id} className={open ? 'actief' : ''}>{open ? <a className="tegel speel" href={`#/rekenen/${o.id}`}>{in_}</a> : <div className="tegel dicht">{in_}</div>}</li>
    })}</ol>
    <section className="kaart"><h2>Meer spelvormen <Later /></h2><p className="zacht">Omrekenrace, Vul de Spuit, Stel de Pomp in, Spot de Fout en de Proeftoets (rekentoets 1 en 2).</p></section><Leermiddel /></>
}
export function RekenOnderdeel({ id }: { id: string }) {
  const { antwoorden, profiel } = useWinkel(), o = onderdelen.find(x => x.id === id), [toon, zetToon] = useState(!profiel.uitleg.includes('reken:' + id))
  if (!o || o.status !== 'speelbaar') return <><Terug pad="rekenen" naam="Medisch rekenen" /><Leeg titel={o?.naam ?? 'Dit onderdeel bestaat niet'} tekst="Dit onderdeel komt later." knop="Kies een ander onderdeel" pad="rekenen" /></>
  const h = hulpVan(antwoorden, id)
  return <><Terug pad="rekenen" naam="Medisch rekenen" /><h1>{o.naam}</h1>
    {toon ? <Uitleg alineas={o.uitleg!} onthoud={o.onthoud!} knop="Snap ik, naar het spel" klaar={() => { leesUitleg('reken:' + id); zetToon(false); scrollTo(0, 0) }} /> : <>
      <button className="spelkaart" onClick={() => ga('spel/stap/' + id)}><Icoon naam="trap" maat={36} /><span><b>Stap voor Stap</b><small>5 sommen, zonder tijdsdruk</small></span></button>
      <section className="kaart"><h2>Jouw hulp: {HULP[h][0]}</h2><p>{HULP[h][1]}</p><p className="zacht">Gaat het goed, dan krijg je langzaam minder hulp. Gaat er iets mis, dan komt de hulp terug.</p></section>
      <button className="knop licht" onClick={() => zetToon(true)}><Icoon naam="lamp" /> Uitleg opnieuw lezen</button></>}
    <Leermiddel /></>
}
