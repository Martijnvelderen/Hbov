// Maakt sommen met steeds andere getallen. Dezelfde "zaadwaarde" geeft altijd
// dezelfde som, zodat een fout gemaakte som later precies terug kan komen.
import { b, Breuk } from './breuk'
import { aantal } from './formules'
import { metEenheid, type Som, type Stap } from './som'

export function toeval(zaad: number) {
  let a = zaad >>> 0
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return { kies: <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] }
}
type Toeval = ReturnType<typeof toeval>
type Kern = Omit<Som, 'id' | 'onderdeel' | 'soort'>
const PRECIES = 'Niet afronden: het antwoord komt precies uit.'
const stap = (vraag: string, hint: string, antwoord: Breuk, eenheid: string, uitwerking: string): Stap => ({ vraag, hint, antwoord, eenheid, uitwerking })
const MIDDEL = ['middel A', 'middel B', 'middel C', 'middel D', 'middel E'] as const

const basis: Record<string, (t: Toeval) => Kern> = {
  breukVan(t) {
    const [teller, noemer] = t.kies([[3, 4], [2, 5], [2, 3], [3, 5], [5, 6], [3, 8]] as const)
    const een = b(t.kies([20, 30, 40, 50, 60]))
    const totaal = een.maal(noemer), antwoord = een.maal(teller)
    return {
      vraag: `Iemand drinkt ${teller}/${noemer} van een kan met ${totaal.nl()} ml water. Hoeveel ml is dat?`,
      eenheid: 'ml', antwoord, afronding: PRECIES,
      stappen: [
        stap(`Hoeveel ml is 1/${noemer} deel?`, `Verdeel de kan in ${noemer} gelijke delen: ${totaal.nl()} : ${noemer}.`, een, 'ml', `${totaal.nl()} : ${noemer} = ${een.nl()} ml`),
        stap(`Hoeveel ml is ${teller}/${noemer} deel?`, `Je hebt ${teller} van die delen: ${een.nl()} × ${teller}.`, antwoord, 'ml', `${een.nl()} × ${teller} = ${antwoord.nl()} ml`),
      ],
      schatting: `${teller}/${noemer} is ${2 * teller > noemer ? 'meer' : 'minder'} dan de helft. De helft van ${totaal.nl()} is ${totaal.deel(2).nl()}, dus ${antwoord.nl()} ml kan kloppen.`,
      valkuilen: [
        { waarde: een, uitleg: `Dit is 1/${noemer} deel. Je moet nog keer ${teller}.` },
        { waarde: totaal.min(antwoord), uitleg: 'Dit is wat er overblijft in de kan. De vraag is hoeveel er gedronken is.' },
      ],
    }
  },
  breukNaarDecimaal(t) {
    const [teller, noemer] = t.kies([[3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8], [7, 8], [3, 20], [7, 20]] as const)
    const een = b(1).deel(noemer), antwoord = een.maal(teller)
    return {
      vraag: `Schrijf ${teller}/${noemer} als kommagetal.`, eenheid: '', antwoord, afronding: PRECIES,
      stappen: [
        stap(`Hoeveel is 1 : ${noemer}?`, `Een breuk is een deling. 1/${noemer} betekent 1 gedeeld door ${noemer}.`, een, '', `1 : ${noemer} = ${een.nl()}`),
        stap(`Hoeveel is ${teller}/${noemer}?`, `Neem dat ${teller} keer: ${een.nl()} × ${teller}.`, antwoord, '', `${een.nl()} × ${teller} = ${antwoord.nl()}`),
      ],
      schatting: `${teller}/${noemer} is ${2 * teller > noemer ? 'meer' : 'minder'} dan een half (0,5) en minder dan 1. ${antwoord.nl()} kan dus kloppen.`,
      valkuilen: [
        { waarde: b(noemer).deel(teller).rond(2), uitleg: `Je hebt omgedraaid gedeeld. Het is ${teller} : ${noemer}, niet ${noemer} : ${teller}.` },
        { waarde: b(`${teller}.${noemer}`), uitleg: 'De streep in een breuk is geen komma. Een breuk is een deling.' },
        { waarde: een, uitleg: `Dit is 1/${noemer}. Je moet nog keer ${teller}.` },
      ],
    }
  },
  procentVan(t) {
    const p = t.kies([5, 15, 20, 30, 35, 60, 75]), totaal = b(t.kies([200, 300, 400, 600, 800, 1200]))
    const een = totaal.deel(100), antwoord = een.maal(p)
    return {
      vraag: `Hoeveel is ${p}% van ${totaal.nl()} ml?`, eenheid: 'ml', antwoord, afronding: PRECIES,
      stappen: [
        stap('Hoeveel ml is 1%?', `Procent is per honderd: ${totaal.nl()} : 100.`, een, 'ml', `${totaal.nl()} : 100 = ${een.nl()} ml`),
        stap(`Hoeveel ml is ${p}%?`, `Neem 1% nu ${p} keer: ${een.nl()} × ${p}.`, antwoord, 'ml', `${een.nl()} × ${p} = ${antwoord.nl()} ml`),
      ],
      schatting: `10% is ${totaal.deel(10).nl()} ml en de helft is ${totaal.deel(2).nl()} ml. Bij ${p}% kan ${antwoord.nl()} ml dus kloppen.`,
      valkuilen: [
        { waarde: totaal.min(antwoord), uitleg: `Dit is wat er overblijft als je ${p}% eraf haalt.` },
        { waarde: totaal.deel(p), uitleg: `Je hebt gedeeld door ${p}. Deel eerst door 100 en doe dan keer ${p}.` },
      ],
    }
  },
  verhouding(t) {
    const [x, y] = t.kies([[1, 4], [2, 5], [2, 3], [1, 6], [3, 5]] as const)
    const een = b(t.kies([20, 25, 30, 40, 50])), siroop = een.maal(x), antwoord = een.maal(y)
    return {
      vraag: `Je mengt siroop en water in de verhouding ${x} : ${y}. Je gebruikt ${siroop.nl()} ml siroop. Hoeveel ml water heb je nodig?`,
      eenheid: 'ml', antwoord, afronding: PRECIES,
      stappen: [
        stap('Hoeveel ml is 1 deel?', `De siroop is ${x} ${x === 1 ? 'deel' : 'delen'}: ${siroop.nl()} : ${x}.`, een, 'ml', `${siroop.nl()} : ${x} = ${een.nl()} ml`),
        stap('Hoeveel ml water is dat?', `Water is ${y} delen: ${een.nl()} × ${y}.`, antwoord, 'ml', `${een.nl()} × ${y} = ${antwoord.nl()} ml`),
      ],
      schatting: `Er gaan meer delen water in dan siroop. Het antwoord moet dus groter zijn dan ${siroop.nl()} ml.`,
      valkuilen: [
        { waarde: siroop.plus(antwoord), uitleg: 'Dit is alles samen, dus siroop plus water. De vraag gaat alleen over het water.' },
        { waarde: siroop.maal(x).deel(y).rond(2), uitleg: 'Je hebt de verhouding omgedraaid. Kijk welk getal bij water hoort.' },
      ],
    }
  },
  afronden(t) {
    const heel = t.kies([1, 2, 3, 6, 12, 24]), dec = t.kies(['347', '682', '165', '451', '738', '294', '876', '523'])
    const d = t.kies([1, 2]), getal = b(`${heel}.${dec}`), antwoord = getal.rond(d), cijfer = b(dec[d])
    const plek = d === 1 ? 'één decimaal' : 'twee decimalen', omhoog = Number(dec[d]) >= 5
    const af = b(`${heel}.${dec.slice(0, d)}`)
    return {
      vraag: `Rond ${getal.nl()} af op ${plek}.`, eenheid: '', antwoord, afronding: `Afronden op ${plek}. Is het volgende cijfer 5 of hoger, dan gaat het laatste cijfer omhoog.`,
      stappen: [
        stap('Welk cijfer beslist of je omhoog gaat?', `Je houdt ${d} ${d === 1 ? 'cijfer' : 'cijfers'} achter de komma over. Kijk naar het cijfer dat daar direct achter staat.`, cijfer, '', `In ${getal.nl()} beslist de ${cijfer.nl()}`),
        stap('Wat wordt het afgeronde getal?', `De ${cijfer.nl()} is ${omhoog ? '5 of hoger: het cijfer ervoor gaat één omhoog' : 'lager dan 5: het cijfer ervoor blijft gelijk'}.`, antwoord, '', `${getal.nl()} wordt ${antwoord.nl()}`),
      ],
      schatting: `${antwoord.nl()} moet vlak bij ${getal.nl()} liggen. Dat klopt.`,
      valkuilen: [
        { waarde: af, uitleg: 'Je hebt de rest weggelaten zonder te kijken of het cijfer omhoog moet.' },
        { waarde: af.plus(b(1).deel(10 ** d)), uitleg: 'Je hebt naar boven afgerond, maar het volgende cijfer is lager dan 5.' },
        { waarde: getal.rond(d === 1 ? 2 : 1), uitleg: `Je hebt op een ander aantal decimalen afgerond. Gevraagd is ${plek}.` },
      ],
    }
  },
}

function omrekenen(waarde: Breuk, van: string, naar: string, factor: number, keer: boolean): Kern {
  const antwoord = keer ? waarde.maal(factor) : waarde.deel(factor), teken = keer ? '×' : ':'
  return {
    vraag: `Reken om: ${waarde.nl()} ${van} = ... ${naar}`, eenheid: naar, antwoord, afronding: PRECIES,
    stappen: [
      stap(keer ? `Hoeveel ${naar} gaat er in 1 ${van}?` : `Hoeveel ${van} gaat er in 1 ${naar}?`, factor === 1000 ? 'Tussen deze twee eenheden zit één stap van 1000.' : 'Tussen deze twee eenheden zitten twee stappen van 1000: 1000 × 1000.', b(factor), keer ? naar : van, keer ? `1 ${van} = ${factor} ${naar}` : `1 ${naar} = ${factor} ${van}`),
      stap(`Hoeveel ${naar} is ${waarde.nl()} ${van}?`, `Je gaat naar een ${keer ? 'kleinere eenheid, dus je krijgt er meer: vermenigvuldigen' : 'grotere eenheid, dus je krijgt er minder: delen'}.`, antwoord, naar, `${waarde.nl()} ${teken} ${factor} = ${antwoord.nl()} ${naar}`),
    ],
    schatting: `Een ${naar} is ${keer ? 'kleiner' : 'groter'} dan een ${van}. Het getal moet dus ${keer ? 'groter' : 'kleiner'} worden: van ${waarde.nl()} naar ${antwoord.nl()} klopt.`,
    valkuilen: [{ waarde: keer ? waarde.deel(factor) : waarde.maal(factor), uitleg: `Je bent de verkeerde kant op gegaan. Van ${van} naar ${naar} is ${keer ? 'vermenigvuldigen' : 'delen'}.` }],
  }
}
const eenheden: Record<string, (t: Toeval) => Kern> = {
  gramMilligram: t => { const k = t.kies([true, false]); return k ? omrekenen(b(t.kies(['0.5', '1.2', '0.25', '2.5', '0.075'])), 'g', 'mg', 1000, true) : omrekenen(b(t.kies([500, 1500, 250, 80, 3200])), 'mg', 'g', 1000, false) },
  milligramMicrogram: t => { const k = t.kies([true, false]); return k ? omrekenen(b(t.kies(['0.5', '0.125', '0.05', '1.5', '0.2'])), 'mg', 'microgram', 1000, true) : omrekenen(b(t.kies([250, 100, 75, 1200, 50])), 'microgram', 'mg', 1000, false) },
  literMilliliter: t => { const k = t.kies([true, false]); return k ? omrekenen(b(t.kies(['1.5', '0.75', '0.2', '2.25', '0.05'])), 'l', 'ml', 1000, true) : omrekenen(b(t.kies([750, 1250, 300, 60, 2400])), 'ml', 'l', 1000, false) },
  gramMicrogram: t => omrekenen(b(t.kies(['0.002', '0.0005', '0.001', '0.0025'])), 'g', 'microgram', 1000000, true),
  internationaleEenheden(t) {
    const perMl = t.kies([100, 200, 500, 1000]), ml = b(t.kies(['0.2', '0.3', '0.5', '0.8', '1.5'])), antwoord = ml.maal(perMl), tiende = b(perMl).deel(10)
    const naam = t.kies(MIDDEL)
    return {
      vraag: `Van ${naam} (fictief) bevat 1 ml precies ${perMl} IE. Hoeveel IE zit er in ${ml.nl()} ml?`, eenheid: 'IE', antwoord, afronding: PRECIES,
      stappen: [
        stap('Hoeveel IE zit er in 0,1 ml?', `Dat is een tiende van 1 ml: ${perMl} : 10.`, tiende, 'IE', `${perMl} : 10 = ${tiende.nl()} IE`),
        stap(`Hoeveel IE zit er in ${ml.nl()} ml?`, `${ml.nl()} ml is ${ml.maal(10).nl()} keer 0,1 ml.`, antwoord, 'IE', `${tiende.nl()} × ${ml.maal(10).nl()} = ${antwoord.nl()} IE`),
      ],
      schatting: `${ml.nl()} ml is ${ml.min(1).positief() ? 'meer' : 'minder'} dan 1 ml. Het antwoord moet dus ${ml.min(1).positief() ? 'groter' : 'kleiner'} zijn dan ${perMl} IE.`,
      valkuilen: [{ waarde: b(perMl).deel(ml), uitleg: 'Je hebt gedeeld door het aantal ml. Er zit in elke ml een vast aantal IE, dus je moet vermenigvuldigen.' }],
    }
  },
}
const BREUKSTREEP = 'Reken uit op halve tabletten. Deze tablet heeft een breukstreep en mag gehalveerd worden.'
const tabletten: Record<string, (t: Toeval) => Kern> = {
  tabletten(t) {
    const sterkte = b(t.kies([25, 50, 20, 40, 100])), n = b(t.kies(['1.5', '2', '2.5', '3', '0.5'])), nodig = sterkte.maal(n), naam = t.kies(MIDDEL)
    const antwoord = aantal(nodig, sterkte), helft = sterkte.deel(2)
    return {
      vraag: `Een patiënt krijgt ${nodig.nl()} mg van ${naam} (fictief). Je hebt tabletten van ${sterkte.nl()} mg. Hoeveel tabletten geef je?`,
      eenheid: 'tabletten', antwoord, afronding: BREUKSTREEP,
      stappen: [
        stap('Hoeveel mg zit er in een halve tablet?', `Een hele is ${sterkte.nl()} mg. Deel dat door 2.`, helft, 'mg', `${sterkte.nl()} : 2 = ${helft.nl()} mg`),
        stap('Hoeveel tabletten heb je nodig?', `Nodig gedeeld door sterkte: ${nodig.nl()} : ${sterkte.nl()}.`, antwoord, 'tabletten', `${nodig.nl()} : ${sterkte.nl()} = ${metEenheid(antwoord, 'tabletten')}`),
      ],
      schatting: `Eén tablet is ${sterkte.nl()} mg. Je hebt ${nodig.nl()} mg nodig, dus ${n.min(1).positief() ? 'meer' : 'minder'} dan één tablet. ${antwoord.nl()} kan kloppen.`,
      valkuilen: [{ waarde: sterkte.deel(nodig).rond(2), uitleg: 'Je hebt omgedraaid gedeeld. Het is nodig gedeeld door sterkte.' }],
    }
  },
  tablettenGram(t) {
    const [gram, sterkte] = t.kies([['0.5', 250], ['1', 500], ['0.75', 500], ['1.5', 500], ['0.3', 200], ['0.6', 400]] as const), naam = t.kies(MIDDEL)
    const mg = b(gram).maal(1000), antwoord = aantal(mg, sterkte)
    return {
      vraag: `Een patiënt krijgt ${b(gram).nl()} g van ${naam} (fictief). Je hebt tabletten van ${sterkte} mg. Hoeveel tabletten geef je?`,
      eenheid: 'tabletten', antwoord, afronding: BREUKSTREEP,
      stappen: [
        stap(`Hoeveel mg is ${b(gram).nl()} g?`, 'Zet eerst alles in dezelfde eenheid. 1 g is 1000 mg.', mg, 'mg', `${b(gram).nl()} × 1000 = ${mg.nl()} mg`),
        stap('Hoeveel tabletten heb je nodig?', `Nodig gedeeld door sterkte: ${mg.nl()} : ${sterkte}.`, antwoord, 'tabletten', `${mg.nl()} : ${sterkte} = ${metEenheid(antwoord, 'tabletten')}`),
      ],
      schatting: `${mg.nl()} mg is ${antwoord.nl()} keer ${sterkte} mg. Een paar tabletten is een gewoon aantal. Kom je op tientallen uit, controleer dan de eenheden.`,
      valkuilen: [{ waarde: b(gram).deel(sterkte), uitleg: 'Je hebt gram door milligram gedeeld. Reken eerst om naar dezelfde eenheid.' }],
    }
  },
  drank(t) {
    const per5 = b(t.kies([50, 100, 125, 200, 250])), ml = b(t.kies(['2.5', '5', '7.5', '10', '15'])), per1 = per5.deel(5), nodig = per1.maal(ml), naam = t.kies(MIDDEL)
    const antwoord = aantal(nodig, per1)
    return {
      vraag: `Een patiënt krijgt ${nodig.nl()} mg van ${naam} (fictief) als drankje. In 5 ml zit ${per5.nl()} mg. Hoeveel ml geef je?`,
      eenheid: 'ml', antwoord, afronding: PRECIES,
      stappen: [
        stap('Hoeveel mg zit er in 1 ml?', `In 5 ml zit ${per5.nl()} mg. Reken terug naar één: ${per5.nl()} : 5.`, per1, 'mg', `${per5.nl()} : 5 = ${per1.nl()} mg per ml`),
        stap('Hoeveel ml heb je nodig?', `Nodig gedeeld door wat er in 1 ml zit: ${nodig.nl()} : ${per1.nl()}.`, antwoord, 'ml', `${nodig.nl()} : ${per1.nl()} = ${antwoord.nl()} ml`),
      ],
      schatting: ml.is(5) ? `Je hebt precies de hoeveelheid nodig die in 5 ml zit. ${antwoord.nl()} ml klopt.` : `In 5 ml zit ${per5.nl()} mg. Je hebt ${ml.min(5).positief() ? 'meer' : 'minder'} nodig, dus het moet ${ml.min(5).positief() ? 'meer' : 'minder'} dan 5 ml zijn.`,
      valkuilen: [{ waarde: nodig.deel(per5), uitleg: `Je hebt gedeeld door de mg in 5 ml. Je weet nu hoe vaak je 5 ml nodig hebt. Doe nog keer 5.` }],
    }
  },
  tablettenPerDag(t) {
    const sterkte = b(t.kies([20, 50, 100, 250])), keer = t.kies([2, 3, 4]), per = t.kies([1, 2]), dag = sterkte.maal(per).maal(keer), naam = t.kies(MIDDEL)
    const perKeer = dag.deel(keer), antwoord = b(per)
    return {
      vraag: `Een patiënt krijgt ${dag.nl()} mg van ${naam} (fictief) per dag, verdeeld over ${keer} gelijke giften. Je hebt tabletten van ${sterkte.nl()} mg. Hoeveel tabletten geef je per keer?`,
      eenheid: 'tabletten', antwoord, afronding: PRECIES,
      stappen: [
        stap('Hoeveel mg is dat per keer?', `Verdeel de dagdosis: ${dag.nl()} : ${keer}.`, perKeer, 'mg', `${dag.nl()} : ${keer} = ${perKeer.nl()} mg`),
        stap('Hoeveel tabletten zijn dat?', `Nodig gedeeld door sterkte: ${perKeer.nl()} : ${sterkte.nl()}.`, antwoord, 'tabletten', `${perKeer.nl()} : ${sterkte.nl()} = ${metEenheid(antwoord, 'tabletten')}`),
      ],
      schatting: `${keer} keer per dag ${antwoord.nl()} van ${sterkte.nl()} mg is samen ${dag.nl()} mg. Dat klopt met de dagdosis.`,
      valkuilen: [{ waarde: b(per * keer), uitleg: 'Dit is het aantal tabletten voor de hele dag. De vraag is hoeveel je per keer geeft.' }],
    }
  },
}

const ALLE: Record<string, Record<string, (t: Toeval) => Kern>> = { basis, eenheden, tabletten }
export const soortenVan = (onderdeel: string) => Object.keys(ALLE[onderdeel] ?? {})

export function maakSom(onderdeel: string, soort: string, zaad: number): Som {
  const maker = ALLE[onderdeel]?.[soort]
  if (!maker) throw new Error(`Onbekende som: ${onderdeel}/${soort}`)
  return { id: `som:${onderdeel}:${soort}:${zaad}`, onderdeel, soort, ...maker(toeval(zaad)) }
}
export function somVanId(id: string): Som | null {
  const [k, o, s, z] = id.split(':')
  try { return k === 'som' ? maakSom(o, s, Number(z)) : null } catch { return null }
}
/** Een serie met steeds een andere soort som, zonder dubbele vragen. */
export function maakSerie(onderdeel: string, n: number, willekeurig = Math.random): Som[] {
  const soorten = soortenVan(onderdeel).map(s => [willekeurig(), s] as const).sort((x, y) => x[0] - y[0]).map(x => x[1])
  const uit: Som[] = []
  for (let i = 0; uit.length < n && i < 200; i++) {
    const s = maakSom(onderdeel, soorten[uit.length % soorten.length], Math.floor(willekeurig() * 2 ** 31))
    if (!uit.some(u => u.vraag === s.vraag)) uit.push(s)
  }
  return uit
}
