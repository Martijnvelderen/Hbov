import type { Breuk } from './breuk'

export type Stap = { vraag: string; hint: string; antwoord: Breuk; eenheid: string; uitwerking: string }
export type Som = {
  id: string
  onderdeel: string
  soort: string
  vraag: string
  /** Wat vul je in? Bijvoorbeeld "tabletten" */
  eenheid: string
  antwoord: Breuk
  /** Hoe moet er worden afgerond? Staat bij elke som in beeld. */
  afronding: string
  stappen: Stap[]
  schatting: string
  /** Bekende denkfouten bij deze som, met gerichte uitleg. */
  valkuilen: { waarde: Breuk; uitleg: string }[]
}

/** "1 tablet", maar "2 tabletten" */
export const metEenheid = (x: Breuk, eenheid: string) => `${x.nl()} ${x.is(1) && eenheid === 'tabletten' ? 'tablet' : eenheid}`.trim()

/** Zoekt uit wat er misging, zodat de uitleg past bij de fout. */
export function herkenFout(invoer: Breuk, goed: Breuk, valkuilen: Som['valkuilen'] = []): string | null {
  for (const v of valkuilen) if (v.waarde.is(invoer) && !v.waarde.is(goed)) return v.uitleg
  if (goed.t === 0n || invoer.t === 0n) return null
  const f = invoer.deel(goed)
  for (const n of [10, 100, 1000, 1000000]) {
    const groot = f.is(n), klein = f.maal(n).is(1)
    if (!groot && !klein) continue
    const kant = groot ? 'te groot' : 'te klein'
    if (n === 1000) return `Je antwoord is precies 1000 keer ${kant}. Kijk nog eens naar de eenheden: van g naar mg, van mg naar microgram en van l naar ml is steeds een stap van 1000.`
    if (n === 1000000) return `Je antwoord is precies een miljoen keer ${kant}. Dat zijn twee stappen van 1000 de verkeerde kant op, of twee vergeten stappen.`
    return `Je antwoord is precies ${n} keer ${kant}. De cijfers kloppen, maar de komma staat op de verkeerde plek.`
  }
  if (f.is(-1)) return 'Het getal klopt, maar het plus- of minteken niet.'
  return null
}
