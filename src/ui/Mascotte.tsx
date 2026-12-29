export type Stemming = 'blij' | 'denkt' | 'juicht'
const HART = 'M60 102C38 87 11 70 11 42c0-17 12-29 27-29 10 0 18 5 22 13 4-8 12-13 22-13 15 0 27 12 27 29 0 28-27 45-49 60z'
/** De mascotte: een zelfgetekend hart op gympen. */
export function Mascotte({ stemming = 'blij', maat = 96 }: { stemming?: Stemming; maat?: number }) {
  const denkt = stemming === 'denkt', x = denkt ? 3 : 0, y = denkt ? -3 : 0
  return (
    <svg className={`mascotte ${stemming}`} width={maat} height={maat} viewBox="-6 0 132 120" aria-hidden="true">
      <g fill="none" stroke="#a84a32" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M49 92v18M71 92v18" />
        {stemming === 'juicht' ? <path d="M16 58C4 50-1 38 1 26M104 58c12-8 17-20 15-32" /> : denkt ? <path d="M20 66C10 72 6 80 7 88M99 68c10 6 6 16-18 9" /> : <path d="M20 66C10 72 6 80 7 88M100 66c10 6 14 14 13 22" />}
      </g>
      <path d="M36 119c0-8 5-11 16-11 3 0 3 11 0 11zM84 119c0-8-5-11-16-11-3 0-3 11 0 11z" fill="#6f9a78" />
      <path d={HART} fill="#ea7a5c" />
      <path d="M22 42c0-10 6-17 15-18" fill="none" stroke="#f9b9a2" strokeWidth="6" strokeLinecap="round" />
      {stemming === 'juicht' ? <path d="M38 50c2-6 10-6 12 0M70 50c2-6 10-6 12 0" fill="none" stroke="#3a1a12" strokeWidth="4.5" strokeLinecap="round" /> : <g fill="#3a1a12"><circle cx={44 + x} cy={49 + y} r="4.5" /><circle cx={76 + x} cy={49 + y} r="4.5" /></g>}
      {denkt && <path d="M73 38c3-3 8-3 11 0" fill="none" stroke="#3a1a12" strokeWidth="3.5" strokeLinecap="round" />}
      <path d={denkt ? 'M56 65c4-2 8-2 12 0' : stemming === 'juicht' ? 'M50 60c2 13 18 13 20 0z' : 'M51 61c4 7 14 7 18 0'} fill={stemming === 'juicht' ? '#3a1a12' : 'none'} stroke="#3a1a12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
