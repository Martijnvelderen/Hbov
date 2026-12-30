import { z } from 'zod'
export const Antwoord = z.object({ id: z.string(), tijd: z.number(), item: z.string(), thema: z.string(), spel: z.string(), goed: z.boolean() })
export const Instellingen = z.object({
  weergave: z.enum(['systeem', 'licht', 'donker']), animaties: z.boolean(), geluid: z.boolean(), rekenmachine: z.boolean(), klok: z.boolean(), leerweergave: z.enum(['thema', 'route']),
})
export const Profiel = z.object({ uitleg: z.array(z.string()), missieDagen: z.array(z.string()), laatsteSpel: z.string().nullable(), instellingen: Instellingen })
export const Backup = z.object({ soort: z.literal('leerapp-hbov-backup'), versie: z.literal(1), gemaakt: z.string(), profiel: Profiel, antwoorden: z.array(Antwoord) })
export type AntwoordT = z.infer<typeof Antwoord>
export type ProfielT = z.infer<typeof Profiel>
export const leegProfiel: ProfielT = { uitleg: [], missieDagen: [], laatsteSpel: null, instellingen: { weergave: 'systeem', animaties: true, geluid: false, rekenmachine: true, klok: true, leerweergave: 'thema' } }

export const dagVan = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const MISSIE = { woorden: 8, sommen: 3 }
export const isSom = (a: { item: string }) => a.item.startsWith('som:')

export function missieVan(antwoorden: AntwoordT[], nu = Date.now()) {
  const v = antwoorden.filter(a => dagVan(a.tijd) === dagVan(nu))
  const sommen = Math.min(MISSIE.sommen, v.filter(isSom).length), woorden = Math.min(MISSIE.woorden, v.filter(a => !isSom(a)).length)
  return { sommen, woorden, klaar: sommen === MISSIE.sommen && woorden === MISSIE.woorden }
}
/** Elke dag dat je oefent telt mee. Een gemiste dag zet de reeks op pauze, nooit op nul. */
export const reeksVan = (a: AntwoordT[]) => new Set(a.map(x => dagVan(x.tijd))).size
export const xpVan = (a: AntwoordT[], p: ProfielT) => a.reduce((s, x) => s + (x.goed ? 10 : 2), 0) + p.missieDagen.length * 30 + p.uitleg.length * 5
export function rangVan(xp: number) {
  let rang = 1, van = 0, nodig = 100
  while (xp >= van + nodig) { van += nodig; rang++; nodig += 50 }
  return { rang, binnen: xp - van, nodig }
}
export function score(a: AntwoordT[]) {
  const l = a.slice(-20), goed = l.filter(x => x.goed).length
  return { aantal: l.length, goed, procent: l.length ? Math.round((goed / l.length) * 100) : 0, gehaald: l.length === 20 && goed >= 16 }
}
export const laatstePerItem = (a: AntwoordT[]) => { const m = new Map<string, AntwoordT>(); for (const x of a) m.set(x.item, x); return m }
/** Op de foutenlijst staat alles wat je de laatste keer fout had, nieuwste bovenaan. */
export const foutenVan = (a: AntwoordT[]) => [...laatstePerItem(a).values()].filter(x => !x.goed).sort((x, y) => y.tijd - x.tijd)
/** Hulp verdwijnt langzaam: 1 = samen, 2 = hint op verzoek, 3 = zelf. */
export function hulpVan(a: AntwoordT[], onderdeel: string): 1 | 2 | 3 {
  let p = 0
  for (const x of a) if (x.item.startsWith(`som:${onderdeel}:`)) p = x.goed ? Math.min(9, p + 1) : Math.max(0, p - 2)
  return p < 3 ? 1 : p < 6 ? 2 : 3
}
/** Kiest eerst fouten, dan nieuwe woorden of vragen, dan wat je het langst niet zag. */
export function kiesTermen(ids: string[], a: AntwoordT[], n: number, r = Math.random) {
  const l = laatstePerItem(a)
  const w = (id: string) => { const x = l.get(id); return !x ? 1 : x.goed ? 2 + x.tijd / 1e13 : 0 }
  return ids.map(id => [w(id), r(), id] as const).sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, n).map(x => x[2]).sort(() => r() - 0.5)
}
export function badgesVan(a: AntwoordT[], p: ProfielT) {
  const goedeWoorden = new Set(a.filter(x => x.goed && x.thema === 'medische-taal').map(x => x.item)).size
  const goedeVragen = new Set(a.filter(x => x.goed && x.spel === 'weet').map(x => x.item)).size
  const goedeSommen = a.filter(x => x.goed && isSom(x)).length
  const fout = new Set<string>(); let hersteld = 0
  for (const x of a) { if (!x.goed) fout.add(x.item); else if (fout.delete(x.item)) hersteld++ }
  const b = (id: string, naam: string, wat: string, nu: number, doel: number) => ({ id, naam, wat, nu: Math.min(nu, doel), doel, binnen: nu >= doel })
  return [
    b('start', 'Eerste stap', 'Beantwoord je eerste vraag', a.length, 1),
    b('missie', 'Missie geslaagd', 'Maak een dagelijkse missie af', p.missieDagen.length, 1),
    b('woorden20', 'Woordenspeurder', 'Heb 20 verschillende termen goed', goedeWoorden, 20),
    b('woorden40', 'Woordenkenner', 'Heb alle 40 termen goed', goedeWoorden, 40),
    b('vragen50', 'Weetal in de dop', 'Heb 50 verschillende kennisvragen goed', goedeVragen, 50),
    b('sommen15', 'Rekenmaatje', 'Maak 15 sommen goed', goedeSommen, 15),
    b('herstel', 'Leren van fouten', 'Maak 5 eerdere fouten alsnog goed', hersteld, 5),
    b('dagen5', 'Vaste gast', 'Oefen op 5 dagen', reeksVan(a), 5),
  ]
}
