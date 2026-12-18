// Rainfall, a piano miniature in E-flat. Each bar has a broken chord for
// the left hand and six eighth-note slots for the melody. Zeros let it ring.
const score = [
  [39, 46, 55, 67, 70, 0, 77, 0, 0],
  [38, 46, 53, 74, 0, 72, 70, 0, 0],
  [36, 43, 51, 67, 0, 75, 0, 74, 72],
  [43, 50, 58, 70, 0, 0, 0, 65, 67],
  [44, 51, 60, 0, 70, 72, 75, 0, 0],
  [43, 51, 58, 70, 0, 0, 67, 0, 0],
  [41, 48, 56, 68, 67, 0, 63, 65, 0],
  [34, 41, 51, 0, 0, 0, 72, 0, 74],
  [39, 46, 55, 70, 67, 0, 75, 77, 79],
  [38, 43, 53, 80, 79, 0, 77, 0, 74],
  [36, 43, 51, 67, 0, 74, 75, 0, 79],
  [34, 41, 56, 77, 0, 75, 73, 0, 0],
  [32, 39, 48, 72, 0, 75, 0, 67, 70],
  [43, 51, 58, 67, 0, 0, 65, 63, 0],
  [41, 48, 56, 72, 68, 0, 67, 0, 65],
  [34, 41, 51, 0, 0, 63, 62, 0, 0],
]
const eighth = 60 / (52 * 3)

// Two independent streams of droplets over a wash of filtered noise.
// Generate them at a modest rate so playback only needs one looping source.
function shower(context: AudioContext, output: GainNode) {
  const rate = 24000
  const buffer = context.createBuffer(2, rate * 9, rate)
  for (let side = 0; side < 2; side++) {
    const samples = buffer.getChannelData(side)
    let low = 0
    for (let i = 0; i < samples.length; i++) {
      low = low * 0.86 + (Math.random() - 0.5) * 0.12
      samples[i] = low * Math.min(1, i / 96, (samples.length - i - 1) / 96)
    }
    // Each short splash has its own pitch and a soft, noisy tail.
    for (let i = 0; i < 550; i++) {
      const start = Math.floor(Math.random() * samples.length)
      const pitch = (2 * Math.PI * (600 + Math.random() * 3300)) / rate
      const length = 160 + Math.random() * 950
      const level = 0.14 * Math.random() ** 2
      for (let j = 0; j < length; j++) {
        const envelope = Math.min(1, j / 32) * (1 - j / length) ** 4
        const splash = Math.random() - 0.5 + 0.25 * Math.sin(pitch * j)
        samples[(start + j) % samples.length] += splash * level * envelope
      }
    }
  }
  const rain = context.createBufferSource()
  rain.buffer = buffer
  rain.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 340
  const level = context.createGain()
  level.gain.value = 0.31
  rain.connect(filter).connect(level).connect(output)
  rain.start()
  return rain
}

export function rainfall(context: AudioContext, output: GainNode) {
  const rain = shower(context, output)
  const piano = context.createGain()
  piano.connect(output)
  const room = context.createBuffer(2, Math.floor(2.4 * context.sampleRate), context.sampleRate)
  for (let side = 0; side < 2; side++) {
    const impulse = room.getChannelData(side)
    for (let i = 0; i < impulse.length; i++) {
      impulse[i] = (Math.random() * 2 - 1) * (1 - i / impulse.length) ** 4
    }
  }
  const reverb = context.createConvolver()
  reverb.buffer = room
  const wet = context.createGain()
  wet.gain.value = 0.44
  piano.connect(reverb).connect(wet).connect(output)

  const partials = (levels: number[]) =>
    context.createPeriodicWave(new Float32Array(levels.length), Float32Array.from(levels))
  const string = partials([0, 1, 0.43, 0.14, 0.08])
  const hammer = partials([0, 0.2, 0.33, 0.4, 0.19, 0.1, 0.15, 0.08, 0.05])

  function note(key: number, start: number, velocity: number) {
    const seat = context.createStereoPanner()
    seat.pan.value = (key - 58) / 70
    seat.connect(piano)
    function strike(wave: PeriodicWave, cents: number, level: number, length: number) {
      const voice = context.createOscillator()
      voice.setPeriodicWave(wave)
      voice.frequency.value = 440 * 2 ** ((key - 69) / 12)
      voice.detune.value = cents
      const envelope = context.createGain()
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime(velocity * level, start + 0.009)
      envelope.gain.exponentialRampToValueAtTime(0.00001, start + length)
      voice.connect(envelope).connect(seat)
      voice.start(start)
      voice.stop(start + length)
      return voice
    }
    // Paired strings drift slightly apart as the brighter attack fades.
    strike(string, -1, 0.69, 4.3)
    strike(string, 2, 0.31, 3.7)
    return strike(hammer, 4, 0.34, 0.55)
  }

  let stopped = false
  function bar(index: number, start: number) {
    if (stopped || context.state === 'closed') return
    const [low, middle, high, ...melody] = score[index]
    note(low, start, 0.066)
    note(middle, start + eighth, 0.044)
    const cue = note(high, start + eighth * 2, 0.036)
    melody.forEach((key, i) => {
      if (key) note(key, start + i * eighth + 0.025, i % 3 === 0 ? 0.083 : 0.063)
    })
    // Cue ahead on the audio clock, which also pauses when the tab is hidden.
    cue.onended = () =>
      bar((index + 1) % score.length, Math.max(context.currentTime, start + 6 * eighth))
  }
  bar(0, context.currentTime + 0.18)
  return () => {
    stopped = true
    rain.stop(context.currentTime + 0.2)
  }
}
