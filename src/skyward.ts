// An original sixteen-bar theme in B minor. Four dotted beats per bar.
// Each brass entry is [eighth-note offset, MIDI note, length in eighth notes].
type Bar = [chord: number[], calls: number[][]]
const score: Bar[] = [
  [
    [47, 54, 62],
    [
      [0, 66, 4],
      [5, 69, 1],
      [6, 71, 5],
    ],
  ],
  [
    [43, 50, 59],
    [
      [0, 74, 5],
      [6, 73, 2],
      [8, 71, 3],
    ],
  ],
  [
    [40, 47, 55],
    [
      [1, 67, 2],
      [3, 66, 3],
      [6, 64, 5],
    ],
  ],
  [
    [45, 52, 61],
    [
      [0, 61, 4],
      [5, 64, 1],
      [6, 69, 3],
      [9, 73, 3],
    ],
  ],
  [
    [47, 54, 62],
    [
      [0, 74, 6],
      [7, 71, 2],
      [9, 66, 2],
    ],
  ],
  [
    [50, 57, 66],
    [
      [0, 69, 3],
      [3, 66, 2],
      [6, 62, 3],
      [9, 64, 2],
    ],
  ],
  [
    [43, 50, 59],
    [
      [0, 67, 7],
      [8, 66, 3],
    ],
  ],
  [
    [42, 49, 58],
    [
      [0, 61, 5],
      [6, 58, 3],
      [9, 61, 2],
    ],
  ],
  [
    [47, 54, 62],
    [
      [0, 66, 4],
      [5, 69, 1],
      [6, 71, 3],
      [9, 78, 3],
    ],
  ],
  [
    [45, 52, 61],
    [
      [0, 76, 5],
      [6, 73, 2],
      [8, 69, 3],
    ],
  ],
  [
    [43, 50, 59],
    [
      [0, 71, 4],
      [4, 74, 2],
      [6, 78, 5],
    ],
  ],
  [
    [40, 47, 55],
    [
      [0, 79, 4],
      [5, 78, 1],
      [6, 76, 3],
      [9, 74, 3],
    ],
  ],
  [
    [38, 45, 54],
    [
      [0, 78, 6],
      [6, 74, 2],
      [8, 69, 4],
    ],
  ],
  [
    [43, 50, 59],
    [
      [0, 71, 3],
      [3, 67, 3],
      [7, 62, 2],
      [9, 67, 3],
    ],
  ],
  [
    [42, 49, 58],
    [
      [0, 70, 5],
      [6, 73, 3],
      [9, 66, 2],
    ],
  ],
  [[47, 54, 62], [[0, 71, 8]]],
]
const eighth = 60 / (118 * 3)
const pitch = (key: number) => 440 * 2 ** ((key - 69) / 12)

export function skyward(context: AudioContext, output: GainNode) {
  const partials = (levels: number[]) =>
    context.createPeriodicWave(new Float32Array(levels.length), Float32Array.from(levels))
  const bow = partials([0, 1, 0.46, 0.69, 0.21, 0.23, 0.1, 0.14, 0.05, 0.06, 0.03, 0.05])
  const horn = partials([0, 1, 0.8, 0.33, 0.28, 0.19, 0.05, 0.04])
  const ensemble = context.createGain()
  ensemble.connect(output)

  // A short, diffuse hall response. The same noise supplies the attack of the drums.
  const room = context.createBuffer(2, Math.floor(context.sampleRate * 1.65), context.sampleRate)
  for (let side = 0; side < 2; side++) {
    const channel = room.getChannelData(side)
    for (let i = 0; i < channel.length; i++) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length) ** 3
    }
  }
  const reverb = context.createConvolver()
  reverb.buffer = room
  const wet = context.createGain()
  wet.gain.value = 0.36
  ensemble.connect(reverb).connect(wet).connect(output)

  function note(
    wave: PeriodicWave,
    key: number,
    start: number,
    length: number,
    level: number,
    pan: number,
    cents = 0,
  ) {
    const voice = context.createOscillator()
    voice.setPeriodicWave(wave)
    voice.frequency.value = pitch(key)
    voice.detune.setValueAtTime(cents - 10, start)
    voice.detune.linearRampToValueAtTime(cents, start + 0.06)
    const envelope = context.createGain()
    const attack = Math.min(length * 0.22, wave === horn ? 0.075 : 0.18)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + attack)
    envelope.gain.linearRampToValueAtTime(level * 0.68, start + length * 0.76)
    envelope.gain.exponentialRampToValueAtTime(0.00001, start + length + 0.048)
    const seat = context.createStereoPanner()
    seat.pan.value = pan
    voice.connect(envelope).connect(seat).connect(ensemble)
    voice.start(start)
    voice.stop(start + length + 0.05)
    return voice
  }

  function drum(start: number, heavy: boolean) {
    const body = context.createOscillator()
    const hz = heavy ? 54 : 95
    body.frequency.setValueAtTime(hz * 3.5, start)
    body.frequency.exponentialRampToValueAtTime(hz, start + 0.08)
    body.frequency.linearRampToValueAtTime(hz * 0.8, start + 0.5)
    const volume = context.createGain()
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(heavy ? 0.2 : 0.1, start + 0.004)
    volume.gain.exponentialRampToValueAtTime(0.00001, start + (heavy ? 0.94 : 0.42))
    body.connect(volume).connect(ensemble)
    body.start(start)
    body.stop(start + 1)
    const hit = context.createBufferSource()
    hit.buffer = room
    const skin = context.createBiquadFilter()
    skin.frequency.value = heavy ? 830 : 2200
    const transient = context.createGain()
    transient.gain.setValueAtTime(0.13, start)
    transient.gain.exponentialRampToValueAtTime(0.00001, start + 0.24)
    hit.connect(skin).connect(transient).connect(ensemble)
    hit.start(start)
    hit.stop(start + 0.25)
  }

  let stopped = false
  function bar(index: number, start: number) {
    if (stopped || context.state === 'closed') return
    const [chord, calls] = score[index]
    const [root, fifth, third] = chord
    const pattern = [
      root,
      fifth,
      root + 12,
      third,
      fifth,
      root,
      root + 12,
      fifth,
      root,
      third,
      root + 12,
      fifth,
    ]
    pattern.forEach((key, i) => {
      if (index === 15 && i >= 7) return
      const t = start + i * eighth
      note(bow, key, t, 0.13, i % 3 ? 0.041 : 0.067, -0.45)
      if (i % 3 === 0 || index >= 8) note(bow, key + 12, t + 0.008, 0.12, 0.027, 0.58, 5)
    })
    // Use the bass release to cue the next bar slightly before the downbeat.
    const bass = note(bow, root - 12, start, 10 * eighth, 0.086, 0)
    bass.onended = () =>
      bar((index + 1) % score.length, Math.max(context.currentTime, start + 12 * eighth))
    chord.forEach((key, i) => note(bow, key + 12, start, 12 * eighth, 0.023, i * 0.56 - 0.56, -6))
    for (const [at, key, length] of calls) {
      const t = start + at * eighth
      note(horn, key, t, length * eighth, 0.076, 0.18)
      note(horn, key - 12, t + 0.012, length * eighth, 0.057, -0.18, 7)
    }
    drum(start, true)
    if (index === 15) return
    for (const i of index % 4 === 3 ? [3, 5, 6, 8, 9, 10, 11] : [3, 5, 6, 9])
      drum(start + i * eighth, i === 6)
  }
  bar(0, context.currentTime + 0.04)
  return () => {
    stopped = true
  }
}
