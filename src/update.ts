import { useSyncExternalStore } from 'react'
// Haalt nieuwe versies vanzelf op. Tijdens een spel wordt er nooit herladen:
// dat gebeurt pas als je het spel verlaat.
declare const __VERSIE__: string
export const versie = __VERSIE__

let reg: ServiceWorkerRegistration | undefined
let wacht = false
const inSpel = () => location.hash.startsWith('#/spel')
const herlaad = () => { if (wacht && !inSpel()) { wacht = false; location.reload() } }

export function startUpdates() {
  if (!import.meta.env.PROD || import.meta.env.MODE === 'voorproef' || !('serviceWorker' in navigator)) return
  const hadAl = !!navigator.serviceWorker.controller // bij de allereerste keer openen is er niets te vernieuwen
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadAl) { wacht = true; herlaad() } })
  navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'ben-je-nieuw') e.ports[0]?.postMessage(true) }) // zie public/sw-hulp.js
  addEventListener('hashchange', herlaad)
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(r => { reg = r }, e => console.error('Offline gebruik lukt niet', e))
  // Een app op het beginscherm wordt vaak alleen hervat, niet opnieuw geladen. Kijk dan ook.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg?.update().catch(() => {}) })
}

let tekst = ''
const luister = new Set<() => void>()
const zeg = (t: string) => { tekst = t; luister.forEach(f => f()) }
export const useUpdateTekst = () => useSyncExternalStore(f => (luister.add(f), () => luister.delete(f)), () => tekst)
export async function zoekUpdate() {
  if (!reg) return zeg('Updates zoeken kan alleen in de online app.')
  zeg('Even kijken...')
  try {
    await reg.update()
    zeg(reg.installing || reg.waiting ? 'Nieuwe versie gevonden. De app start zo opnieuw.' : 'Je hebt de nieuwste versie.')
  } catch { zeg('Zoeken lukt niet. Heb je internet?') }
}
