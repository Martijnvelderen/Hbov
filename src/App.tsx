import { useEffect, useRef } from 'react'
import { app } from './inhoud'
import { useWinkel } from './opslag/winkel'
import { usePad } from './route'
import { Home } from './schermen/Home'
import { Les } from './schermen/Les'
import { Leren } from './schermen/Leren'
import { Oefenen } from './schermen/Oefenen'
import { Profiel } from './schermen/Profiel'
import { Rekenen, RekenOnderdeel } from './schermen/Rekenen'
import { Thema } from './schermen/Thema'
import { Kaartenrace } from './spellen/Kaartenrace'
import { StapVoorStap } from './spellen/StapVoorStap'
import { WeetJeHet } from './spellen/WeetJeHet'
import { Woordlab } from './spellen/Woordlab'
import { Icoon, type IcoonNaam } from './ui/Icoon'
import { Leeg } from './ui/ui'

const TABS: [string, string, IcoonNaam][] = [['home', 'Home', 'huis'], ['leren', 'Leren', 'boek'], ['rekenen', 'Rekenen', 'reken'], ['oefenen', 'Oefenen', 'herhaal'], ['profiel', 'Profiel', 'persoon']]

function Scherm({ pad }: { pad: string[] }) {
  const [a, b, c] = pad
  if (a === 'spel') {
    // De sleutel zorgt dat een ander spel altijd vers begint.
    if (b === 'woordlab') return <Woordlab key={c} keuze={c ?? 'alles'} />
    if (b === 'kaartenrace') return <Kaartenrace key={c} keuze={c ?? 'alles'} />
    if (b === 'weet') return <WeetJeHet key={c} keuze={c ?? 'lichaam'} />
    if (b === 'stap') return <StapVoorStap key={c} keuze={c ?? 'basis'} />
  }
  if (a === 'home') return <Home />
  if (a === 'leren') return c ? <Les key={c} id={c} thema={b} /> : b ? <Thema id={b} /> : <Leren />
  if (a === 'rekenen') return b ? <RekenOnderdeel id={b} /> : <Rekenen />
  if (a === 'oefenen') return <Oefenen />
  if (a === 'profiel') return <Profiel />
  return <Leeg titel="Deze pagina bestaat niet" tekst="Ga terug naar Home." knop="Naar Home" pad="home" />
}

export function App() {
  const pad = usePad(), { klaar, bewaart, profiel } = useWinkel(), { weergave, animaties } = profiel.instellingen
  const inhoud = useRef<HTMLElement>(null), sleutel = pad.join('/')
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const f = () => {
      const donker = weergave === 'donker' || (weergave === 'systeem' && mq.matches)
      document.documentElement.dataset.weergave = donker ? 'donker' : 'licht'
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', donker ? '#211815' : '#fbf3e7')
    }
    f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f)
  }, [weergave])
  useEffect(() => { document.documentElement.dataset.animaties = animaties ? 'aan' : 'uit' }, [animaties])
  useEffect(() => { scrollTo(0, 0); inhoud.current?.focus({ preventScroll: true }) }, [sleutel])
  if (!klaar) return <p className="laden">Even laden...</p>
  const inSpel = pad[0] === 'spel'
  return (
    <div className={inSpel ? 'schil spelend' : 'schil'}>
      {!inSpel && (
        <nav className="tabs" aria-label="Hoofdmenu">
          <span className="merk">{app.naam}</span>
          {TABS.map(([id, naam, ic]) => <a key={id} href={`#/${id}`} aria-current={pad[0] === id ? 'page' : undefined}><Icoon naam={ic} /><span>{naam}</span></a>)}
        </nav>
      )}
      <main ref={inhoud} tabIndex={-1}>
        {!bewaart && <p className="melding fout" role="alert"><b>Opslaan lukt niet in deze browser.</b> Je kunt spelen, maar je voortgang verdwijnt als je sluit. Sta je in een privévenster? Open de app dan in een gewoon venster.</p>}
        <Scherm pad={pad} />
      </main>
    </div>
  )
}
