import type { z } from 'zod'
import type * as S from './schema'
import appJ from '../../inhoud/app.json'
import delenJ from '../../inhoud/medische-taal/woorddelen.json'
import termenJ from '../../inhoud/medische-taal/termen-niveau-0.json'
import lessenJ from '../../inhoud/medische-taal/lessen.json'
import niveausJ from '../../inhoud/niveaus.json'
import themasJ from '../../inhoud/themas.json'
import rekenenJ from '../../inhoud/rekenen/onderdelen.json'
import routeJ from '../../inhoud/avans-route.json'

export const app = appJ
export const termen = (termenJ as z.infer<typeof S.Termen>).termen
export const woorddelen = (delenJ as z.infer<typeof S.Woorddelen>).woorddelen
export const lessen = (lessenJ as z.infer<typeof S.Lessen>).lessen
export const niveaus = niveausJ.niveaus
export const themas = (themasJ as z.infer<typeof S.Themas>).themas
export const onderdelen = (rekenenJ as z.infer<typeof S.Rekenen>).onderdelen
export const route = routeJ as z.infer<typeof S.Route>
export const deel = (id: string) => woorddelen.find(d => d.id === id)!
export const term = (id: string) => termen.find(t => t.id === id)
export type Onderdeel = (typeof onderdelen)[number]
