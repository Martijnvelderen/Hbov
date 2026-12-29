import { describe, expect, it } from 'vitest'
import { b, leesInvoer } from '../src/rekenen/breuk'
import * as f from '../src/rekenen/formules'
import { herkenFout } from '../src/rekenen/som'
import { maakSerie, maakSom, somVanId, soortenVan } from '../src/rekenen/sommen'

describe('vaste sommen uit de opdracht', () => {
  it('75 mg met tabletten van 25 mg = 3 tabletten', () => expect(f.aantal(75, 25).nl()).toBe('3'))
  it('40 mg uit 20 mg/ml = 2 ml', () => expect(f.aantal(40, 20).nl()).toBe('2'))
  it('500 ml van 0,9% bevat 4,5 g', () => expect(f.gramInOplossing(500, '0,9').nl()).toBe('4,5'))
  it('500 ml van 1% uit 5% = 100 ml + 400 ml water', () => {
    const v = f.verdun(500, 1, 5); expect([v.oplossing.nl(), v.water.nl()]).toEqual(['100', '400'])
  })
  it('1000 ml in 8 uur = 42 druppels per minuut', () => expect(f.druppelsPerMinuut(1000, 8, 20).rond(0).nl()).toBe('42'))
  it('4 mg per uur uit 50 mg in 50 ml = 4 ml per uur', () => expect(f.pompMlPerUur(4, 50, 50).nl()).toBe('4'))
  it('cilinder 10 l, 150 bar, 2 l/min = 750 min = 12,5 uur', () => {
    const m = f.cilinderMinuten(10, 150, 2); expect([m.nl(), m.deel(60).nl()]).toEqual(['750', '12,5'])
  })
  it('vochtbalans 1850 in, 1500 uit = +350 ml', () => expect(f.vochtbalans(1850, 1500).nl()).toBe('350'))
  it('5 microgram/kg/min, 80 kg, 400 mg in 50 ml = 3 ml per uur', () => expect(f.pompMicrogramPerKg(5, 80, 400, 50).nl()).toBe('3'))
})

describe('exact rekenen en invoer', () => {
  it('0,1 + 0,2 is precies 0,3', () => expect(b('0,1').plus('0,2').is('0,3')).toBe(true))
  it('rondt netjes af', () => {
    expect(b('2,345').rond(2).nl()).toBe('2,35'); expect(b('1,005').rond(2).nl()).toBe('1,01'); expect(b('-2,5').rond(0).nl()).toBe('-3'); expect(b('9,96').rond(1).nl()).toBe('10')
  })
  it('accepteert komma en punt', () => {
    for (const s of ['2,5', '2.5', ' 2,50 ']) { const r = leesInvoer(s); expect(r.soort === 'getal' && r.waarde.is('2,5')).toBe(true) }
    for (const s of ['0.125', '0,125', ',125']) { const r = leesInvoer(s); expect(r.soort === 'getal' && r.waarde.is('0,125')).toBe(true) }
  })
  it('gokt niet bij 1.000', () => expect(leesInvoer('1.000').soort).toBe('ongeldig'))
  it('weigert onzin', () => { for (const s of ['abc', '1,2,3', '-', ',']) expect(leesInvoer(s).soort).toBe('ongeldig'); expect(leesInvoer('  ').soort).toBe('leeg') })
})

describe('fouten herkennen', () => {
  it('factor 10, 100 en 1000', () => {
    expect(herkenFout(b(25), b('2,5'))).toContain('komma'); expect(herkenFout(b('0,025'), b('2,5'))).toContain('100 keer te klein'); expect(herkenFout(b(2500), b('2,5'))).toContain('1000 keer te groot')
  })
  it('valkuil gaat voor', () => expect(herkenFout(b(5), b(50), [{ waarde: b(5), uitleg: 'valkuil' }])).toBe('valkuil'))
  it('onbekende fout', () => expect(herkenFout(b(7), b(50))).toBeNull())
})

describe('gemaakte sommen', () => {
  for (const o of ['basis', 'eenheden', 'tabletten']) for (const s of soortenVan(o)) it(`${o}/${s}: 300 sommen kloppen`, () => {
    for (let z = 0; z < 300; z++) {
      const som = maakSom(o, s, z * 7919)
      expect(som.stappen.at(-1)!.antwoord.is(som.antwoord)).toBe(true)
      expect(som.antwoord.positief()).toBe(true)
      for (const st of som.stappen) {
        expect(b(st.antwoord.nl()).is(st.antwoord)).toBe(true) // het getoonde getal is exact het antwoord
        // De uitwerking wordt hier onafhankelijk nagerekend.
        const m = /^([\d,]+) ([×:]) ([\d,]+) = ([\d,]+)/.exec(st.uitwerking)
        if (m) expect((m[2] === '×' ? b(m[1]).maal(m[3]) : b(m[1]).deel(m[3])).is(m[4])).toBe(true)
      }
      const tekst = JSON.stringify([som.vraag, som.schatting, som.afronding, som.stappen.map(x => [x.vraag, x.hint, x.uitwerking]), som.valkuilen.map(v => v.uitleg)])
      expect(tekst).not.toMatch(/µg|mcg|undefined|NaN|\d\.\d/)
      expect(som.afronding && som.schatting).toBeTruthy()
      if (o === 'tabletten' && som.eenheid === 'tabletten') expect(som.antwoord.maal(2).n).toBe(1n)
    }
  })
  it('zelfde id geeft dezelfde som', () => { const s = maakSom('basis', 'procentVan', 42); expect(somVanId(s.id)!.vraag).toBe(s.vraag); expect(somVanId('som:x:y:1')).toBeNull() })
  it('een serie heeft geen dubbele vragen', () => { for (let i = 0; i < 50; i++) expect(new Set(maakSerie('eenheden', 5).map(s => s.vraag)).size).toBe(5) })
})
