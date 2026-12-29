export type Stemming = 'blij' | 'denkt' | 'juicht'
/** De mascotte: een zelfgetekende otter met een sjaal. */
export function Otter({ stemming = 'blij', maat = 96 }: { stemming?: Stemming; maat?: number }) {
  return (
    <svg className={`otter ${stemming}`} width={maat} height={maat} viewBox="0 0 120 120" aria-hidden="true">
      {stemming === 'juicht' && <g fill="#8a5a3c"><path d="M22 74C8 66 5 50 10 42c4-4 10-2 10 4 0 9 6 14 14 18z" /><path d="M98 74c14-8 17-24 12-32-4-4-10-2-10 4 0 9-6 14-14 18z" /></g>}
      <path d="M26 120c0-30 14-42 34-42s34 12 34 42z" fill="#8a5a3c" /><path d="M42 120c0-20 7-28 18-28s18 8 18 28z" fill="#ecd3b0" />
      <circle cx="29" cy="32" r="9" fill="#8a5a3c" /><circle cx="91" cy="32" r="9" fill="#8a5a3c" /><circle cx="29" cy="32" r="4.500" fill="#c98f6b" /><circle cx="91" cy="32" r="4.500" fill="#c98f6b" />
      <path d="M60 14c26 0 38 16 38 34S84 82 60 82 22 66 22 48s12-34 38-34z" fill="#9a6746" />
      <path d="M60 46c17 0 25 8 25 18S74 80 60 80 35 74 35 64s8-18 25-18z" fill="#ecd3b0" />
      {stemming === 'juicht' ? <g fill="none" stroke="#2e1d15" strokeWidth="4" strokeLinecap="round"><path d="M36 44c3-5 9-5 12 0M72 44c3-5 9-5 12 0" /></g>
        : <g fill="#2e1d15"><circle cx={stemming === 'denkt' ? 44 : 42} cy={stemming === 'denkt' ? 40 : 43} r="5" /><circle cx={stemming === 'denkt' ? 80 : 78} cy={stemming === 'denkt' ? 40 : 43} r="5" /><circle cx={stemming === 'denkt' ? 46 : 44} cy={stemming === 'denkt' ? 38 : 41} r="1.600" fill="#fff" /><circle cx={stemming === 'denkt' ? 82 : 80} cy={stemming === 'denkt' ? 38 : 41} r="1.600" fill="#fff" /></g>}
      <path d="M52 52c0-4 16-4 16 0 0 4-5 8-8 8s-8-4-8-8z" fill="#2e1d15" />
      <path d={stemming === 'denkt' ? 'M54 69c4-1 8-1 12 1' : 'M60 60v4M50 65c3 6 8 6 10 0 2 6 7 6 10 0'} fill="none" stroke="#2e1d15" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 60l-13-3M34 66l-13 2M86 60l13-3M86 66l13 2" stroke="#6b4530" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 82c14 8 42 8 56 0l3 9c-18 9-44 9-62 0z" fill="#c4552f" /><path d="M76 90l12 18-10 3-10-18z" fill="#a9431f" />
    </svg>
  )
}
