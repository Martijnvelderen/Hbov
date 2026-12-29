import { nu } from '../opslag/winkel'
let ctx: AudioContext | null = null
export function geluid(soort: 'goed' | 'fout' | 'klaar') {
  if (!nu().profiel.instellingen.geluid) return
  try {
    ctx ??= new AudioContext(); void ctx.resume()
    const tonen = { goed: [523, 784], fout: [294, 247], klaar: [523, 659, 784, 1047] }[soort]
    tonen.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * 0.11
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.22)
    })
  } catch { /* geluid is extra; zonder geluid werkt alles ook */ }
}
