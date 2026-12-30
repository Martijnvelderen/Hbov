// Het vaste formaat van alle lesstof. Klopt een bestand niet, dan stopt de bouw van de app.
import { z } from 'zod'
const id = z.string().regex(/^[a-z0-9-]+$/)
const datum = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const Status = z.enum(['concept', 'gecontroleerd'])
export const Bron = z.strictObject({ naam: z.string().min(2), url: z.url({ protocol: /^https$/ }) })
const herkomst = { bron: Bron, controledatum: datum, status: Status }
const Speelbaar = z.enum(['speelbaar', 'komt-later'])

export const App = z.strictObject({ naam: z.string().min(1), korteNaam: z.string().min(1).max(14), ondertitel: z.string(), mascotte: z.string(), disclaimer: z.string().min(10), nietOfficieel: z.string() })
export const Woorddelen = z.strictObject({ ...herkomst, toelichting: z.string(), woorddelen: z.array(z.strictObject({ id, vorm: z.string(), betekenis: z.string().min(2), bronvorm: z.string().nullable() })) })
export const Term = z.strictObject({ id, les: id, term: z.string(), delen: z.array(id).min(2), betekenis: z.string().min(3), weetje: z.string(), ...herkomst })
export const Termen = z.strictObject({ thema: id, niveau: z.number().int().min(0).max(4), termen: z.array(Term) })
export const Lessen = z.strictObject({ lessen: z.array(z.strictObject({ id, titel: z.string(), niveau: z.number(), uitleg: z.array(z.string()).min(1), onthoud: z.string(), ...herkomst })) })
export const Vraag = z.strictObject({ id, les: id, vraag: z.string().min(8), goed: z.string().min(1), fout: z.array(z.strictObject({ tekst: z.string().min(1), waarom: z.string().min(8) })).length(3), uitleg: z.string().min(10), ...herkomst })
export const Stof = z.strictObject({ thema: id, niveau: z.number().int().min(0).max(4), lessen: Lessen.shape.lessen, vragen: z.array(Vraag) })
export const Niveaus = z.strictObject({ niveaus: z.array(z.strictObject({ nummer: z.number(), naam: z.string(), kort: z.string() })) })
export const Themas = z.strictObject({ themas: z.array(z.strictObject({ id, naam: z.string(), kort: z.string(), niveaus: z.array(z.strictObject({ niveau: z.number().min(0).max(4), status: Speelbaar })).min(1) })) })
export const Rekenen = z.strictObject({ onderdelen: z.array(z.strictObject({ id, nummer: z.number(), naam: z.string(), kort: z.string(), niveau: z.number().min(0).max(4), status: Speelbaar, uitleg: z.array(z.string()).optional(), onthoud: z.string().optional() })) })
export const Route = z.strictObject({ opleiding: z.string(), studiejaar: z.string(), ...herkomst, opmerking: z.string(), jaren: z.array(z.strictObject({ jaar: z.number(), naam: z.string(), modules: z.array(z.strictObject({ id, naam: z.string(), soort: z.enum(['module', 'stage']), themas: z.array(id), rekenen: z.array(id), toelichting: z.string().optional() })) })) })
export type TermT = z.infer<typeof Term>
export type VraagT = z.infer<typeof Vraag>
export type BronT = z.infer<typeof Bron>
