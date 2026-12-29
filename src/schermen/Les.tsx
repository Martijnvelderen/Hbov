import { useState } from 'react'
import { deel, lessen, termen } from '../inhoud'
import { leesUitleg, useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from '../ui/Icoon'
import { Bron, Leeg, Leermiddel, Terug, Uitleg } from '../ui/ui'

export function Les({ id }: { id: string }) {
  const les = lessen.find(l => l.id === id), gelezen = useWinkel().profiel.uitleg.includes('les:' + id), [toon, zetToon] = useState(!gelezen)
  if (!les) return <Leeg titel="Deze les bestaat niet" tekst="Kies een les bij Medische taal." knop="Naar Medische taal" pad="leren/medische-taal" />
  return <>
    <Terug pad="leren/medische-taal" naam="Medische taal" /><h1>{les.titel}</h1>
    {toon ? <><Uitleg alineas={les.uitleg} onthoud={les.onthoud} knop="Snap ik, naar de spellen" klaar={() => { leesUitleg('les:' + id); zetToon(false); scrollTo(0, 0) }} /><Bron x={les} /></> : <>
      <button className="spelkaart" onClick={() => ga('spel/woordlab/' + id)}><Icoon naam="bouw" maat={36} /><span><b>Woordlab</b><small>Bouw woorden uit losse stukjes. Begin hiermee.</small></span></button>
      <button className="spelkaart tweede" onClick={() => ga('spel/kaartenrace/' + id)}><Icoon naam="kaarten" maat={36} /><span><b>Kaartenrace</b><small>Zoek snel de paren van term en betekenis.</small></span></button>
      <button className="knop licht" onClick={() => zetToon(true)}><Icoon naam="lamp" /> Uitleg opnieuw lezen</button>
      <h2 className="tussen">Woorden in deze les</h2>
      <ul className="woorden">{termen.filter(t => t.les === id).map(t => <li key={t.id}><b>{t.delen.map(d => deel(d).vorm).join(' · ')}</b><span>{t.betekenis}</span></li>)}</ul></>}
    <Leermiddel />
  </>
}
