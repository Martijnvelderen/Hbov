import { useSyncExternalStore } from 'react'
const lees = () => location.hash.replace(/^#\/?/, '') || 'home'
export const usePad = () => useSyncExternalStore(f => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, lees).split('/')
export const ga = (pad: string) => { location.hash = '/' + pad }
