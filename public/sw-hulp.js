// Vervangt een geopende oude versie van de app meteen. Oude versies kunnen dat zelf niet.
// Nieuwe versies antwoorden op de vraag en regelen het in src/update.ts, zonder een spel te onderbreken.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await self.clients.claim()
    for (const c of await self.clients.matchAll({ type: 'window' })) {
      const nieuw = await new Promise(klaar => {
        const k = new MessageChannel()
        k.port1.onmessage = () => klaar(true)
        c.postMessage('ben-je-nieuw', [k.port2])
        setTimeout(() => klaar(false), 1000)
      })
      // Niet op wachten: de pagina laadt pas als deze stap klaar is.
      if (!nieuw) c.navigate(c.url).catch(() => {})
    }
  })())
})
