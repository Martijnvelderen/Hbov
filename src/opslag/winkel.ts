// Bewaart alle voortgang op het apparaat zelf (IndexedDB).
import { openDB, type IDBPDatabase } from 'idb'
import { useSyncExternalStore } from 'react'
import { Backup, dagVan, leegProfiel, missieVan, Profiel, type AntwoordT, type ProfielT } from './model'

type Staat = { klaar: boolean; bewaart: boolean; antwoorden: AntwoordT[]; profiel: ProfielT }
let staat: Staat = { klaar: false, bewaart: true, antwoorden: [], profiel: leegProfiel }
let db: IDBPDatabase | null = null
const luisteraars = new Set<() => void>()
const zet = (s: Partial<Staat>) => { staat = { ...staat, ...s }; luisteraars.forEach(f => f()) }
const mislukt = (e: unknown) => { console.error('Opslaan lukt niet', e); zet({ bewaart: false }) }

export const useWinkel = () => useSyncExternalStore(f => (luisteraars.add(f), () => luisteraars.delete(f)), () => staat)
export const nu = () => staat

export async function start() {
  try {
    db = await openDB('leerapp-hbov', 1, { upgrade(d) { d.createObjectStore('antwoorden', { keyPath: 'id' }); d.createObjectStore('profiel') } })
    const [a, p] = await Promise.all([db.getAll('antwoorden') as Promise<AntwoordT[]>, db.get('profiel', 'ik')])
    const g = Profiel.safeParse({ ...leegProfiel, ...p, instellingen: { ...leegProfiel.instellingen, ...p?.instellingen } })
    zet({ klaar: true, antwoorden: a.sort((x, y) => x.tijd - y.tijd), profiel: g.success ? g.data : leegProfiel })
    navigator.storage?.persist?.().catch(() => {})
  } catch (e) { zet({ klaar: true }); mislukt(e) }
}
export function wijzigProfiel(f: (p: ProfielT) => ProfielT) {
  zet({ profiel: f(staat.profiel) })
  db?.put('profiel', staat.profiel, 'ik').catch(mislukt)
}
export const wijzigInstelling = (i: Partial<ProfielT['instellingen']>) => wijzigProfiel(p => ({ ...p, instellingen: { ...p.instellingen, ...i } }))
export const leesUitleg = (id: string) => { if (!staat.profiel.uitleg.includes(id)) wijzigProfiel(p => ({ ...p, uitleg: [...p.uitleg, id] })) }

let teller = 0
export function bewaarAntwoord(a: Omit<AntwoordT, 'id' | 'tijd'>) {
  const tijd = Date.now(), nieuw = { ...a, tijd, id: `${tijd}-${teller++}-${Math.random().toString(36).slice(2, 8)}` }
  zet({ antwoorden: [...staat.antwoorden, nieuw] })
  db?.put('antwoorden', nieuw).catch(mislukt)
  const dag = dagVan(tijd)
  if (missieVan(staat.antwoorden).klaar && !staat.profiel.missieDagen.includes(dag)) wijzigProfiel(p => ({ ...p, missieDagen: [...p.missieDagen, dag] }))
}
export const maakBackup = () => JSON.stringify({ soort: 'leerapp-hbov-backup', versie: 1, gemaakt: new Date().toISOString(), profiel: staat.profiel, antwoorden: staat.antwoorden }, null, 1)
export function leesBackup(tekst: string) {
  try { const r = Backup.safeParse(JSON.parse(tekst)); return r.success ? r.data : null } catch { return null }
}
export async function zetBackup(x: NonNullable<ReturnType<typeof leesBackup>>) {
  if (db) {
    const t = db.transaction(['antwoorden', 'profiel'], 'readwrite')
    t.objectStore('antwoorden').clear()
    for (const a of x.antwoorden) t.objectStore('antwoorden').put(a)
    t.objectStore('profiel').put(x.profiel, 'ik')
    await t.done
  }
  zet({ antwoorden: [...x.antwoorden].sort((p, q) => p.tijd - q.tijd), profiel: x.profiel })
}
