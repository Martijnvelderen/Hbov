// De vaste rekenregels. Alle uitkomsten zijn exact; afronden gebeurt pas bij het tonen.
import { b, type Getal } from './breuk'

/** Hoeveel keer past de sterkte in de dosis? Voor tabletten (mg) en vloeistof (mg per ml). */
export const aantal = (nodig: Getal, sterkte: Getal) => b(nodig).deel(sterkte)
/** x% = x gram per 100 ml */
export const gramInOplossing = (ml: Getal, procent: Getal) => b(ml).maal(procent).deel(100)
export function verdun(eindMl: Getal, eindProcent: Getal, beginProcent: Getal) {
  const oplossing = b(eindMl).maal(eindProcent).deel(beginProcent)
  return { oplossing, water: b(eindMl).min(oplossing) }
}
export const druppelsPerMinuut = (ml: Getal, uren: Getal, druppelsPerMl: Getal = 20) =>
  b(ml).maal(druppelsPerMl).deel(b(uren).maal(60))
export const pompMlPerUur = (mgPerUur: Getal, mgInSpuit: Getal, mlInSpuit: Getal) =>
  b(mgPerUur).maal(mlInSpuit).deel(mgInSpuit)
export const cilinderMinuten = (liter: Getal, bar: Getal, literPerMinuut: Getal, reserveBar: Getal = 0) =>
  b(liter).maal(b(bar).min(reserveBar)).deel(literPerMinuut)
export const vochtbalans = (inMl: Getal, uitMl: Getal) => b(inMl).min(uitMl)
export const pompMicrogramPerKg = (microgramPerKgPerMin: Getal, kg: Getal, mgInSpuit: Getal, mlInSpuit: Getal) =>
  pompMlPerUur(b(microgramPerKgPerMin).maal(kg).maal(60).deel(1000), mgInSpuit, mlInSpuit)
