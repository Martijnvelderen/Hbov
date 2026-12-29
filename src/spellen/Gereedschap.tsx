import { useEffect, useRef, useState } from 'react'
import { b, Breuk } from '../rekenen/breuk'
import { Icoon } from '../ui/Icoon'

function Kladblok() {
  const doek = useRef<HTMLCanvasElement>(null), vorige = useRef<[number, number] | null>(null)
  useEffect(() => { const c = doek.current!, s = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(); c.width = r.width * s; c.height = r.height * s; const x = c.getContext('2d')!; x.scale(s, s); x.lineWidth = 2.5; x.lineCap = 'round'; x.strokeStyle = '#3a2a23' }, [])
  const punt = (e: React.PointerEvent): [number, number] => { const r = doek.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  return <div className="kladblok"><canvas ref={doek} aria-label="Kladblok: schrijf met je vinger of muis" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); vorige.current = punt(e) }} onPointerUp={() => { vorige.current = null }} onPointerCancel={() => { vorige.current = null }}
    onPointerMove={e => { if (!vorige.current) return; const p = punt(e), x = doek.current!.getContext('2d')!; x.beginPath(); x.moveTo(...vorige.current); x.lineTo(...p); x.stroke(); vorige.current = p }} />
    <button className="knop licht klein" onClick={() => { const c = doek.current!, x = c.getContext('2d')!; x.clearRect(0, 0, c.width, c.height) }}>Wissen</button></div>
}
const TOETS = ['7', '8', '9', ':', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', ',', '+', '=']
type Op = '+' | '-' | '×' | ':'
function Rekenmachine() {
  const [tekst, zetTekst] = useState('0'), [vorig, zetVorig] = useState<Breuk | null>(null), [op, zetOp] = useState<Op | null>(null), [vers, zetVers] = useState(true), exact = useRef<Breuk | null>(null)
  const druk = (k: string) => {
    if (k === 'C') { zetTekst('0'); zetVorig(null); zetOp(null); zetVers(true); exact.current = null; return }
    if (/[\d,]/.test(k)) {
      const basis = vers || tekst === 'Kan niet' ? '0' : tekst
      if ((k === ',' && basis.includes(',')) || basis.length > 11) return
      exact.current = null; zetVers(false); zetTekst(k === ',' ? basis + ',' : basis === '0' ? k : basis + k); return
    }
    if (tekst === 'Kan niet') return
    let nu = exact.current ?? b(tekst)
    if (op && vorig && !vers) {
      if (op === ':' && nu.t === 0n) { druk('C'); zetTekst('Kan niet'); return }
      nu = op === '+' ? vorig.plus(nu) : op === '-' ? vorig.min(nu) : op === '×' ? vorig.maal(nu) : vorig.deel(nu)
    }
    exact.current = nu; zetTekst(nu.nl()); zetVers(true); zetVorig(k === '=' ? null : nu); zetOp(k === '=' ? null : k as Op)
  }
  const naam: Record<string, string> = { ':': 'gedeeld door', '×': 'keer', '-': 'min', '+': 'plus', '=': 'is', C: 'wissen', ',': 'komma' }
  return <div className="rekenmachine"><output aria-label="Uitkomst">{op && <small>{vorig?.nl()} {op}</small>}{tekst}</output><div>{TOETS.map(k => <button key={k} className={k === '=' ? 'is' : /[\d,]/.test(k) ? '' : 'op'} aria-label={naam[k]} onClick={() => druk(k)}>{k}</button>)}</div></div>
}
export function Gereedschap({ metRekenmachine }: { metRekenmachine: boolean }) {
  const [klad, zetKlad] = useState(false), [reken, zetReken] = useState(false)
  return <section className="gereedschap"><div className="duo-knop"><button className="knop licht klein" aria-expanded={klad} onClick={() => zetKlad(!klad)}><Icoon naam="potlood" maat={18} /> Kladblok</button>{metRekenmachine && <button className="knop licht klein" aria-expanded={reken} onClick={() => zetReken(!reken)}><Icoon naam="reken" maat={18} /> Rekenmachine</button>}</div>{klad && <Kladblok />}{reken && metRekenmachine && <Rekenmachine />}</section>
}
