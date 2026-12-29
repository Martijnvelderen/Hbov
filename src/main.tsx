import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './stijl.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { start } from './opslag/winkel'
import { startUpdates } from './update'
start()
startUpdates()
createRoot(document.getElementById('root')!).render(<App />)
