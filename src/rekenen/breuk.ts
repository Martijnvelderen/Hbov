// Rekent met exacte breuken (teller/noemer), zodat er nooit
// afrondfouten van drijvende-kommagetallen ontstaan.
const ggd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : ggd(b, a % b))

export class Breuk {
  readonly t: bigint
  readonly n: bigint
  constructor(t: bigint, n: bigint = 1n) {
    if (n === 0n) throw new Error('Delen door nul kan niet')
    if (n < 0n) { t = -t; n = -n }
    const g = ggd(t, n) || 1n
    this.t = t / g
    this.n = n / g
  }
  /** Maakt een exacte breuk van 3, "0,25" of "0.25". */
  static van(x: Breuk | number | string): Breuk {
    if (x instanceof Breuk) return x
    const s = String(x).trim().replace(',', '.')
    const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(s)
    if (!m || (!m[2] && !m[3])) throw new Error(`Geen getal: ${x}`)
    const dec = m[3] ?? ''
    const t = BigInt((m[2] || '0') + dec)
    return new Breuk(m[1] === '-' ? -t : t, 10n ** BigInt(dec.length))
  }
  plus(b: Getal) { const y = Breuk.van(b); return new Breuk(this.t * y.n + y.t * this.n, this.n * y.n) }
  min(b: Getal) { const y = Breuk.van(b); return new Breuk(this.t * y.n - y.t * this.n, this.n * y.n) }
  maal(b: Getal) { const y = Breuk.van(b); return new Breuk(this.t * y.t, this.n * y.n) }
  deel(b: Getal) { const y = Breuk.van(b); return new Breuk(this.t * y.n, this.n * y.t) }
  is(b: Getal) { const y = Breuk.van(b); return this.t === y.t && this.n === y.n }
  positief() { return this.t > 0n }
  /** Afronden op een aantal decimalen; precies de helft gaat van nul af. */
  rond(decimalen: number) {
    const f = 10n ** BigInt(decimalen)
    const neg = this.t < 0n
    const t = (neg ? -this.t : this.t) * f
    const heel = (2n * t + this.n) / (2n * this.n)
    return new Breuk(neg ? -heel : heel, f)
  }
  /** Tekst met een komma. Niet-eindigende getallen worden op `max` decimalen getoond. */
  nl(max = 6): string {
    const r = this.rond(max)
    const neg = r.t < 0n
    const s = (((neg ? -r.t : r.t) * 10n ** BigInt(max)) / r.n).toString().padStart(max + 1, '0')
    const heel = s.slice(0, s.length - max)
    const dec = max ? s.slice(-max).replace(/0+$/, '') : ''
    return (neg ? '-' : '') + heel + (dec ? ',' + dec : '')
  }
}
export type Getal = Breuk | number | string
export const b = (x: Getal) => Breuk.van(x)

export type Invoer = { soort: 'getal'; waarde: Breuk } | { soort: 'leeg' } | { soort: 'ongeldig'; melding: string }

/** Leest wat iemand intikt. Komma en punt zijn allebei goed als decimaalteken. */
export function leesInvoer(tekst: string): Invoer {
  const s = tekst.replace(/\s/g, '').replace('−', '-')
  if (!s) return { soort: 'leeg' }
  if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(s)) {
    // 1.000 kan duizend zijn, maar ook 1,000. Bij doseringen gokken we nooit.
    const zonder = s.replace(/\./g, '')
    return { soort: 'ongeldig', melding: `Ik twijfel wat je bedoelt. Bedoel je ${zonder}? Schrijf het dan zonder punt. Bedoel je een kommagetal? Gebruik dan een komma.` }
  }
  try {
    return { soort: 'getal', waarde: Breuk.van(s) }
  } catch {
    return { soort: 'ongeldig', melding: 'Vul alleen een getal in, bijvoorbeeld 2,5.' }
  }
}
