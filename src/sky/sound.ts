// Each bar lasts twelve eighth notes. The melody moves among the same five
// pitch classes as the constellation, so the player can improvise over it.
const step = 0.375
const harmony = [
  [48, 55, 64, 71], // Cmaj7
  [45, 52, 60, 67], // Am7
  [41, 48, 57, 64], // Fmaj7
  [43, 50, 60, 69], // Gsus4/add9
  [40, 47, 55, 62], // Em7
  [45, 52, 60, 67],
  [41, 48, 57, 64],
  [43, 50, 59, 64],
]
// MIDI key numbers, with a zero for each eighth-note rest.
const phrases = [
  [72, 0, 76, 0, 0, 79, 0, 0, 0, 74, 0, 0],
  [0, 69, 0, 72, 0, 0, 76, 0, 0, 0, 0, 0],
  [67, 0, 0, 69, 72, 0, 0, 0, 64, 0, 0, 0],
  [0, 0, 62, 0, 0, 67, 0, 0, 0, 0, 0, 0],
  [76, 74, 0, 0, 67, 0, 0, 0, 0, 69, 0, 0],
  [72, 0, 0, 0, 69, 0, 64, 0, 0, 0, 0, 0],
  [0, 69, 0, 72, 0, 76, 0, 0, 79, 0, 0, 0],
  [74, 0, 0, 0, 0, 67, 0, 0, 0, 0, 64, 0],
]
const scale = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88]
const hz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12)

function instrument(audio: AudioContext) {
  const master = audio.createGain()
  master.gain.value = 0
  master.connect(audio.destination)

  // A short stereo reflection gives the bells some space without a sample file.
  const bells = audio.createGain()
  bells.connect(master)
  for (const side of [-1, 1]) {
    const delay = audio.createDelay()
    delay.delayTime.value = side < 0 ? step * 0.75 : step * 1.5
    const echo = audio.createGain()
    echo.gain.value = side < 0 ? 0.18 : 0.1
    const pan = audio.createStereoPanner()
    pan.pan.value = side * 0.8
    bells.connect(delay).connect(echo).connect(pan).connect(master)
  }

  function tone(
    bus: GainNode,
    frequency: number,
    start: number,
    attack: number,
    length: number,
    level: number,
  ) {
    const osc = audio.createOscillator()
    osc.frequency.value = frequency
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + attack)
    if (bus === bells) gain.gain.exponentialRampToValueAtTime(0.00001, start + length)
    else gain.gain.linearRampToValueAtTime(0, start + length)
    osc.connect(gain).connect(bus)
    osc.start(start)
    osc.stop(start + length)
    return osc
  }

  function bell(pitch: number, start: number, level: number, length = 1.6) {
    const f = hz(pitch)
    tone(bells, f, start, 0.012, length, level)
    tone(bells, f * 2.006, start, 0.008, length * 0.52, level * 0.22)
    tone(bells, f * 3.97, start, 0.005, length * 0.28, level * 0.08)
  }

  function bar(index: number, start: number) {
    if (audio.state === 'closed') return
    const [bass, ...chord] = harmony[index % harmony.length]
    // The bass ends just before the next bar, scheduling it on the audio clock.
    // Suspending the context freezes the score as well as its sustained notes.
    const root = tone(master, hz(bass), start, 0.9, 11 * step, 0.038)
    root.onended = () => bar(index + 1, Math.max(start + 12 * step, audio.currentTime))
    chord.forEach((pitch, i) => {
      const f = hz(pitch)
      tone(master, f, start + i * 0.2, 1.7, 6.4, 0.016)
      tone(master, f * 1.002, start + i * 0.27, 2.2, 6.6, 0.01)
    })
    // Alternate a high answer with a quieter, low-register variation.
    const shift = Math.floor(index / harmony.length) % 2 ? -12 : 0
    phrases[index % phrases.length].forEach((pitch, offset) => {
      if (!pitch) return
      const level = offset === 0 ? 0.031 : 0.023
      bell(pitch + shift, start + offset * step, shift ? level * 0.8 : level, 3.5)
    })
  }
  bar(0, audio.currentTime + 0.08)
  return { audio, master, bell }
}

export class SkySound {
  private scene?: ReturnType<typeof instrument>
  private enabled = false
  private pauseTimer?: number
  private streak = 0

  async enable(): Promise<boolean> {
    if (!this.scene) {
      let context: AudioContext | undefined
      try {
        context = new AudioContext()
        this.scene = instrument(context)
        document.addEventListener('visibilitychange', this.sync)
      } catch {
        void context?.close().catch(() => {})
        return false
      }
    }
    this.enabled = true
    return this.sync()
  }

  disable() {
    this.enabled = false
    void this.sync()
  }

  private sync = async () => {
    window.clearTimeout(this.pauseTimer)
    const scene = this.scene
    if (!scene) return false
    const { audio, master } = scene
    const play = this.enabled && !document.hidden
    master.gain.setTargetAtTime(play ? 1 : 0, audio.currentTime, play ? 0.055 : 0.018)
    if (!play) {
      this.pauseTimer = window.setTimeout(() => void audio.suspend().catch(() => {}), 125)
      return this.enabled
    }
    try {
      await audio.resume()
      return this.enabled && this.scene === scene
    } catch {
      if (this.scene === scene) this.dispose()
      return false
    }
  }

  private get playing() {
    return this.enabled && !document.hidden && this.scene?.audio.state === 'running'
      ? this.scene
      : undefined
  }

  catchStar(rare: boolean) {
    const scene = this.playing
    if (!scene) return
    const start = scene.audio.currentTime
    const i = 4 + (this.streak++ % 5)
    scene.bell(scale[i], start, 0.052, 0.82)
    scene.bell(scale[i + 2], start + 0.077, 0.038, 1.12)
    if (rare) {
      scene.bell(scale[i + 3], start + 0.153, 0.034)
      scene.bell(scale[i + 4], start + 0.23, 0.03, 2)
    }
  }

  note(y: number) {
    const scene = this.playing
    if (!scene || !Number.isFinite(y)) return
    const index = Math.round((1 - Math.max(0, Math.min(1, y))) * 10)
    scene.bell(scale[index], scene.audio.currentTime, 0.07, 2.4)
  }

  finish() {
    this.streak = 0
    const scene = this.playing
    if (!scene) return
    const start = scene.audio.currentTime
    ;[60, 67, 72, 76, 79, 84].forEach((pitch, i) => {
      scene.bell(pitch, start + i * 0.105, 0.052 - i * 0.004, 3)
    })
  }

  dispose() {
    this.streak = 0
    this.enabled = false
    window.clearTimeout(this.pauseTimer)
    document.removeEventListener('visibilitychange', this.sync)
    void this.scene?.audio.close().catch(() => {})
    this.scene = undefined
  }
}
