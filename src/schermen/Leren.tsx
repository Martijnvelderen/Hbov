import { useState } from 'react'
import { niveaus, onderdelen, route, themas } from '../inhoud'
import { score } from '../opslag/model'
import { useWinkel, wijzigInstelling } from '../opslag/winkel'
import { Bron, Later, Leermiddel, Segment } from '../ui/ui'

const speelbaar = (id: string) => themas.find(t => t.id === id)?.niveaus.some(n => n.status === 'speelbaar')
function PerThema() {
  const { antwoorden } = useWinkel(), [jaar, zetJaar] = useState('alle')
  const lijst = themas.filter(t => jaar === 'alle' || t.niveaus.some(n => String(n.niveau) === jaar)).sort((x, y) => Number(!!speelbaar(y.id)) - Number(!!speelbaar(x.id)))
  return <>
    <label className="kies">Leerjaar <select value={jaar} onChange={e => zetJaar(e.target.value)}><option value="alle">Alle jaren</option>{niveaus.map(n => <option key={n.nummer} value={n.nummer}>{n.nummer === 0 ? 'Niveau 0: Snuffelstage' : n.naam}</option>)}</select></label>
    <ul className="lijst">{lijst.map(t => {
      const nu = t.niveaus.some(n => n.status === 'speelbaar' && (jaar === 'alle' || String(n.niveau) === jaar)), s = score(antwoorden.filter(a => a.thema === t.id))
      const in_ = <><span><b>{t.naam}</b><small>{t.kort}</small></span>{nu ? <em className="open">{s.aantal ? `${s.procent}% goed` : 'Speel'}</em> : <Later />}</>
      return <li key={t.id}>{nu ? <a className="tegel speel" href={`#/leren/${t.id}`}>{in_}</a> : <div className="tegel dicht">{in_}</div>}</li>
    })}</ul>
  </>
}
function Route() {
  return <>
    <p className="zacht">{route.opleiding}, studiejaar {route.studiejaar}. {route.opmerking}</p>
    {route.jaren.map(j => <section key={j.jaar} className="jaar"><h2>{j.naam}</h2><ol className="rivier">{j.modules.map(m => {
      const links = [...m.themas.map(id => ({ id, naam: themas.find(t => t.id === id)!.naam, pad: `leren/${id}`, open: speelbaar(id) })), ...m.rekenen.map(id => { const o = onderdelen.find(x => x.id === id)!; return { id: 'r-' + id, naam: 'Rekenen: ' + o.naam, pad: `rekenen/${id}`, open: o.status === 'speelbaar' } })]
      const open = links.filter(l => l.open), later = links.filter(l => !l.open)
      return <li key={m.id} className={open.length ? 'actief' : ''}><h3>{m.naam}</h3>{m.toelichting && <p className="zacht">{m.toelichting}</p>}
        {open.length > 0 && <div className="chips">{open.map(l => <a key={l.id} href={`#/${l.pad}`}>{l.naam}</a>)}</div>}
        {later.length > 0 ? <p className="zacht"><Later /> {later.map(l => l.naam).join(', ')}</p> : !open.length && <Later />}</li>
    })}</ol></section>)}
    <Bron x={route} />
  </>
}
export function Leren() {
  const w = useWinkel().profiel.instellingen.leerweergave
  return <><h1>Leren</h1><Segment label="Weergave" waarde={w} opties={[['thema', 'Per thema'], ['route', 'Mijn Avans-route']]} kies={leerweergave => wijzigInstelling({ leerweergave })} />{w === 'thema' ? <PerThema /> : <Route />}<Leermiddel /></>
}
