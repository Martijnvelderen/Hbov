import { describe, expect, it } from 'vitest'
import { badgesVan, foutenVan, hulpVan, kiesTermen, leegProfiel, missieVan, rangVan, reeksVan, score, xpVan, type AntwoordT } from '../src/opslag/model'
import { leesBackup } from '../src/opslag/winkel'
const DAG = 86400000, T0 = new Date(2027, 0, 4, 12).getTime()
const a = (item: string, goed: boolean, tijd = T0): AntwoordT => ({ id: `${item}${tijd}${Math.random()}`, tijd, item, thema: 'x', spel: 'y', goed })
describe('voortgang', () => {
  it('een gemiste dag kost je reeks niets', () => expect(reeksVan([a('p', true), a('p', true, T0 + DAG), a('p', true, T0 + 5 * DAG)])).toBe(3))
  it('80% over de laatste 20 vragen', () => {
    const g = (n: number, goed: boolean) => Array.from({ length: n }, () => a('p', goed))
    expect(score([...g(30, false), ...g(4, false), ...g(16, true)]).gehaald).toBe(true); expect(score([...g(5, false), ...g(15, true)]).gehaald).toBe(false); expect(score(g(19, true)).gehaald).toBe(false)
  })
  it('foutenlijst: goed gemaakt is eraf', () => expect(foutenVan([a('p', false), a('q', false), a('p', true)]).map(x => x.item)).toEqual(['q']))
  it('hulp verdwijnt langzaam en komt terug na fouten', () => {
    const s = (g: boolean) => a('som:basis:procentVan:1', g), n = (k: number) => Array.from({ length: k }, () => s(true))
    expect([hulpVan([], 'basis'), hulpVan(n(3), 'basis'), hulpVan(n(6), 'basis'), hulpVan([...n(6), s(false)], 'basis'), hulpVan(n(6), 'eenheden')]).toEqual([1, 2, 3, 2, 1])
  })
  it('kiest eerst je fouten', () => expect(kiesTermen(['p', 'q', 'r'], [a('p', true), a('q', false), a('r', true)], 1)).toEqual(['q']))
  it('missie, xp, rang en badges', () => {
    const l = [...Array.from({ length: 8 }, () => a('p', true)), ...Array.from({ length: 3 }, () => a('som:b:c:1', false))]
    expect(missieVan(l, T0).klaar).toBe(true); expect(missieVan(l, T0 + DAG).klaar).toBe(false)
    expect(xpVan(l, leegProfiel)).toBe(86); expect(rangVan(99).rang).toBe(1); expect(rangVan(100)).toEqual({ rang: 2, binnen: 0, nodig: 150 })
    expect(badgesVan([a('p', false), a('p', true)], leegProfiel).find(b => b.id === 'herstel')!.nu).toBe(1)
  })
  it('weigert een kapotte back-up', () => {
    expect(leesBackup('{')).toBeNull(); expect(leesBackup('{"soort":"iets"}')).toBeNull()
    expect(leesBackup(JSON.stringify({ soort: 'leerapp-hbov-backup', versie: 1, gemaakt: 'x', profiel: leegProfiel, antwoorden: [a('p', true)] }))).not.toBeNull()
  })
})
