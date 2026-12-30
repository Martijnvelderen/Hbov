import type { z } from 'zod'
import type * as S from './schema'
import appJ from '../../inhoud/app.json'
import delenJ from '../../inhoud/medische-taal/woorddelen.json'
import termenJ from '../../inhoud/medische-taal/termen-niveau-0.json'
import lessenJ from '../../inhoud/medische-taal/lessen.json'
import lichaamJ from '../../inhoud/lichaam/niveau-1.json'
import ziektebeeldenJ from '../../inhoud/ziektebeelden/niveau-1.json'
import basiszorgJ from '../../inhoud/basiszorg/niveau-1.json'
import doelgroepenJ from '../../inhoud/doelgroepen/niveau-1.json'
import klinischredenerenJ from '../../inhoud/klinisch-redeneren/niveau-1.json'
import preventieJ from '../../inhoud/preventie/niveau-1.json'
import niveausJ from '../../inhoud/niveaus.json'
import themasJ from '../../inhoud/themas.json'
import rekenenJ from '../../inhoud/rekenen/onderdelen.json'
import routeJ from '../../inhoud/avans-route.json'

export const app = appJ
export const termen = (termenJ as z.infer<typeof S.Termen>).termen
export const woorddelen = (delenJ as z.infer<typeof S.Woorddelen>).woorddelen
const stof = [lichaamJ, ziektebeeldenJ, basiszorgJ, doelgroepenJ, klinischredenerenJ, preventieJ] as z.infer<typeof S.Stof>[]
type LesT = z.infer<typeof S.Lessen>['lessen'][number] & { thema: string }
/** Alle lessen van alle thema's. Medische taal heeft termen, de andere thema's hebben vragen. */
export const lessen: LesT[] = [...(lessenJ as z.infer<typeof S.Lessen>).lessen.map(l => ({ ...l, thema: 'medische-taal' })), ...stof.flatMap(s => s.lessen.map(l => ({ ...l, thema: s.thema })))]
export const vragen = stof.flatMap(s => s.vragen.map(v => ({ ...v, thema: s.thema })))
const vraagKaart = new Map(vragen.map(v => [v.id, v]))
export const vraag = (id: string) => vraagKaart.get(id)
export const niveaus = niveausJ.niveaus
export const themas = (themasJ as z.infer<typeof S.Themas>).themas
export const onderdelen = (rekenenJ as z.infer<typeof S.Rekenen>).onderdelen
export const route = routeJ as z.infer<typeof S.Route>
export const deel = (id: string) => woorddelen.find(d => d.id === id)!
export const term = (id: string) => termen.find(t => t.id === id)
export type Onderdeel = (typeof onderdelen)[number]
