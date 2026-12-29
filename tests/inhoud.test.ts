import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as S from '../src/inhoud/schema'
const lees = (p: string) => JSON.parse(readFileSync(new URL(`../inhoud/${p}`, import.meta.url), 'utf8'))
const uniek = (xs: string[]) => expect(xs.filter((x, i) => xs.indexOf(x) !== i)).toEqual([])

describe('lesstofbestanden', () => {
  const app = S.App.parse(lees('app.json'))
  const delen = S.Woorddelen.parse(lees('medische-taal/woorddelen.json')).woorddelen
  const { termen } = S.Termen.parse(lees('medische-taal/termen-niveau-0.json'))
  const { lessen } = S.Lessen.parse(lees('medische-taal/lessen.json'))
  const { niveaus } = S.Niveaus.parse(lees('niveaus.json'))
  const { themas } = S.Themas.parse(lees('themas.json'))
  const { onderdelen } = S.Rekenen.parse(lees('rekenen/onderdelen.json'))
  const route = S.Route.parse(lees('avans-route.json'))

  it('de vaste waarschuwing staat in de app', () => expect(app.disclaimer).toBe('Dit is een leermiddel. Volg in de praktijk altijd het protocol en je begeleider.'))
  it('40 termen, zonder dubbele termen of betekenissen', () => { expect(termen).toHaveLength(40); uniek(termen.map(t => t.id)); uniek(termen.map(t => t.betekenis)) })
  it('elke term is precies te bouwen uit bekende woorddelen', () => {
    for (const t of termen) expect(t.delen.map(d => delen.find(x => x.id === d)?.vorm ?? '?').join(''), t.term).toBe(t.term)
    uniek(delen.map(d => d.id))
  })
  it('elke term hoort bij een les en elke les heeft termen', () => { for (const l of lessen) expect(termen.filter(t => t.les === l.id).length, l.id).toBeGreaterThanOrEqual(4); for (const t of termen) expect(lessen.some(l => l.id === t.les), t.id).toBe(true) })
  it('mini-uitleg is in 1 minuut te lezen (180 woorden)', () => { for (const x of [...lessen, ...onderdelen]) expect([...(x.uitleg ?? []), x.onthoud ?? ''].join(' ').split(/\s+/).length).toBeLessThanOrEqual(180) })
  it('17 thema\'s, 14 rekenonderdelen, 5 niveaus', () => { expect([themas.length, onderdelen.length, niveaus.length]).toEqual([17, 14, 5]); uniek(themas.map(t => t.id)); uniek(onderdelen.map(o => o.id)) })
  it('speelbare rekenonderdelen hebben uitleg', () => { for (const o of onderdelen) if (o.status === 'speelbaar') expect(o.uitleg && o.onthoud, o.id).toBeTruthy() })
  it('de Avans-route verwijst alleen naar bestaande onderdelen en dekt alles', () => {
    const m = route.jaren.flatMap(j => j.modules); uniek(m.map(x => x.id))
    for (const x of m) { for (const t of x.themas) expect(themas.some(y => y.id === t), t).toBe(true); for (const r of x.rekenen) expect(onderdelen.some(y => y.id === r), r).toBe(true) }
    expect(themas.filter(t => !m.some(x => x.themas.includes(t.id))).map(t => t.id)).toEqual([])
    expect(onderdelen.filter(o => !m.some(x => x.rekenen.includes(o.id))).map(o => o.id)).toEqual([])
  })
  it('nergens µg of mcg', () => { for (const p of ['medische-taal/lessen.json', 'rekenen/onderdelen.json', 'themas.json']) expect(JSON.stringify(lees(p))).not.toMatch(/µg|mcg/) })
})
