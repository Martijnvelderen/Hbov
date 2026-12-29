import { lessen, niveaus, termen, themas } from '../inhoud'
import { laatstePerItem, score } from '../opslag/model'
import { useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from '../ui/Icoon'
import { Balk, Later, Leeg, Leermiddel, Terug } from '../ui/ui'

export function Thema({ id }: { id: string }) {
  const { antwoorden } = useWinkel(), t = themas.find(x => x.id === id)
  if (!t) return <Leeg titel="Dit thema bestaat niet" tekst="Kies een thema bij Leren." knop="Naar Leren" pad="leren" />
  if (id !== 'medische-taal') return <><Terug pad="leren" naam="Leren" /><Leeg titel={t.naam} tekst="Dit thema komt later." knop="Kies een ander thema" pad="leren" /></>
  const s = score(antwoorden.filter(a => a.thema === id)), l = laatstePerItem(antwoorden)
  return <>
    <Terug pad="leren" naam="Leren" /><h1>{t.naam}</h1><p>{t.kort}</p>
    <h2 className="tussen">Niveau 0: {niveaus[0].naam}</h2>
    <ol className="rivier pad">{lessen.map(x => {
      const w = termen.filter(y => y.les === x.id), goed = w.filter(y => l.get(y.id)?.goed).length
      return <li key={x.id} className={goed === w.length ? 'actief af' : 'actief'}><a className="tegel speel" href={`#/leren/${id}/${x.id}`}><span><b>{x.titel}</b><small>{goed} van {w.length} woorden goed</small></span>{goed === w.length && <Icoon naam="goed" />}</a></li>
    })}</ol>
    <section className="kaart"><h2>Alles door elkaar</h2><div className="duo-knop"><button className="knop" onClick={() => ga('spel/woordlab/alles')}><Icoon naam="bouw" /> Woordlab</button><button className="knop" onClick={() => ga('spel/kaartenrace/alles')}><Icoon naam="kaarten" /> Kaartenrace</button></div></section>
    <section className="kaart"><h2>Op weg naar niveau 1 <Later /></h2><Balk nu={s.goed} doel={16} label="Voortgang naar niveau 1" /><p className="zacht">{s.goed} van je laatste {s.aantal || 20} vragen goed. Je hebt 16 van de 20 nodig (80%).{s.gehaald && ' Dat heb je gehaald! Niveau 1 gaat open zodra de stof er is.'}</p></section>
    <Leermiddel />
  </>
}
