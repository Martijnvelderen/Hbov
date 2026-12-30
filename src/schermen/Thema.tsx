import { lessen, niveaus, termen, themas, vragen } from '../inhoud'
import { laatstePerItem, score } from '../opslag/model'
import { useWinkel } from '../opslag/winkel'
import { ga } from '../route'
import { Icoon } from '../ui/Icoon'
import { Balk, Later, Leeg, Leermiddel, Terug } from '../ui/ui'

export function Thema({ id }: { id: string }) {
  const { antwoorden } = useWinkel(), t = themas.find(x => x.id === id), taal = id === 'medische-taal'
  if (!t) return <Leeg titel="Dit thema bestaat niet" tekst="Kies een thema bij Leren." knop="Naar Leren" pad="leren" />
  const eigen = lessen.filter(l => l.thema === id)
  if (!eigen.length) return <><Terug pad="leren" naam="Leren" /><Leeg titel={t.naam} tekst="Dit thema komt later." knop="Kies een ander thema" pad="leren" /></>
  const s = score(antwoorden.filter(a => a.thema === id)), l = laatstePerItem(antwoorden), niveau = eigen[0].niveau
  const later = t.niveaus.filter(n => n.status !== 'speelbaar').map(n => n.niveau), volgend = later.find(n => n > niveau)
  return <>
    <Terug pad="leren" naam="Leren" /><h1>{t.naam}</h1><p>{t.kort}</p>
    <h2 className="tussen">Niveau {niveau}: {niveaus.find(n => n.nummer === niveau)?.naam}</h2>
    <ol className="rivier pad">{eigen.map(x => {
      const w = (taal ? termen : vragen).filter(y => y.les === x.id), goed = w.filter(y => l.get(y.id)?.goed).length
      return <li key={x.id} className={goed === w.length ? 'actief af' : 'actief'}><a className="tegel speel" href={`#/leren/${id}/${x.id}`}><span><b>{x.titel}</b><small>{goed} van {w.length} {taal ? 'woorden' : 'vragen'} goed</small></span>{goed === w.length && <Icoon naam="goed" />}</a></li>
    })}</ol>
    <section className="kaart"><h2>Alles door elkaar</h2>{taal
      ? <div className="duo-knop"><button className="knop" onClick={() => ga('spel/woordlab/alles')}><Icoon naam="bouw" /> Woordlab</button><button className="knop" onClick={() => ga('spel/kaartenrace/alles')}><Icoon naam="kaarten" /> Kaartenrace</button></div>
      : <button className="knop groot" onClick={() => ga(`spel/weet/${id}`)}><Icoon naam="lamp" /> Weet je het?</button>}</section>
    <section className="kaart"><h2>Je laatste 20 vragen</h2><Balk nu={s.goed} doel={16} label="Voortgang naar 80 procent" /><p className="zacht">{s.goed} van je laatste {s.aantal || 20} vragen goed. Bij 16 van de 20 (80%) beheers je dit niveau.{s.gehaald && ' Dat heb je gehaald!'}</p>
      {volgend !== undefined && <p className="zacht"><Later /> Niveau {volgend} van dit thema</p>}</section>
    <Leermiddel />
  </>
}
