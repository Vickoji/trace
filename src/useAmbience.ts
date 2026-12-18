import { useEffect, useRef, useState } from 'react'

import { rainfall } from './rainfall'
import { skyward } from './skyward'

const tracks = { Meadow: meadow, Skyward: skyward, Rainfall: rainfall }
type Track = keyof typeof tracks
const defaultVolume = 80

// Voicings in D major, with a high note for each phrase.
const chords = [
  [50, 57, 61, 66, 76],
  [49, 57, 64, 71, 73],
  [47, 54, 62, 69, 78],
  [43, 55, 59, 66, 74],
] as const

function meadow(context: AudioContext, master: GainNode) {
  // Soft stereo wind, with a slow swell independent of the music.
  const noise = context.createBuffer(2, context.sampleRate * 6, context.sampleRate)
  for (let channel = 0; channel < noise.numberOfChannels; channel++) {
    const samples = noise.getChannelData(channel)
    let sample = 0
    for (let i = 0; i < samples.length; i++) {
      sample = sample * 0.985 + (Math.random() - 0.5) * 0.1
      // Taper both ends so the loop boundary doesn't click.
      samples[i] = sample * Math.min(1, i / 512, (samples.length - i - 1) / 512)
    }
  }
  const wind = context.createBufferSource()
  wind.buffer = noise
  wind.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 180
  const windLevel = context.createGain()
  windLevel.gain.value = 0.14
  const swell = context.createOscillator()
  swell.frequency.value = 0.071
  const depth = context.createGain()
  depth.gain.value = 0.055
  swell.connect(depth).connect(windLevel.gain)
  wind.connect(filter).connect(windLevel).connect(master)
  swell.start()
  wind.start()

  function tone(hz: number, start: number, attack: number, length: number, level: number) {
    const wave = context.createOscillator()
    wave.frequency.setValueAtTime(hz, start)
    const volume = context.createGain()
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(level, start + attack)
    volume.gain.exponentialRampToValueAtTime(0.00001, start + length)
    wave.connect(volume).connect(master)
    wave.start(start)
    wave.stop(start + length)
    return wave
  }

  // Drive the score with the audio clock so suspension pauses scheduling too.
  let phrase = 0
  let stopped = false
  function playPhrase() {
    if (stopped || context.state === 'closed') return
    const start = context.currentTime
    const [bass, ...notes] = chords[phrase % chords.length] ?? chords[0]
    const hz = (key: number) => 440 * 2 ** ((key - 69) / 12)
    tone(hz(bass), start, 2.2, 8, 0.046).onended = playPhrase
    notes.forEach((key, i) => {
      tone(hz(key), start + i * 0.53, 2.6, 13, 0.023)
    })
    tone(hz(notes[3]), start + 3.5, 0.08, 6, 0.023)

    if (phrase % 4 === 1) {
      const call = start + 1 + Math.random() * 5
      for (let i = 0; i < 3; i++) {
        const t = call + i * 0.24
        const bird = tone(1650, t, 0.05, 0.21, 0.007)
        bird.frequency.exponentialRampToValueAtTime(2250 + Math.random() * 220, t + 0.08)
        bird.frequency.exponentialRampToValueAtTime(1800, t + 0.18)
      }
    }
    phrase++
  }
  playPhrase()

  return () => {
    stopped = true
    wind.stop(context.currentTime + 0.2)
    swell.stop(context.currentTime + 0.2)
  }
}

function createPlayer(volume: number) {
  const context = new AudioContext()
  const output = context.createGain()
  output.gain.value = 0
  const level = context.createGain()
  level.gain.value = volume / defaultVolume
  output.connect(level).connect(context.destination)
  let song: { track: Track; mix: GainNode; stop: () => void } | undefined
  let pauseTimer: number | undefined

  function select(track: Track) {
    if (song?.track === track) return
    const now = context.currentTime
    if (song) {
      song.mix.gain.setTargetAtTime(0, now, 0.024)
      song.stop()
    }
    const mix = context.createGain()
    mix.gain.value = 0
    mix.gain.setTargetAtTime(1, now, 0.06)
    mix.connect(output)
    const stop = tracks[track](context, mix)
    song = { track, mix, stop }
  }

  return {
    select,
    adjust(value: number) {
      level.gain.setTargetAtTime(value / defaultVolume, context.currentTime, 0.018)
    },
    async setActive(active: boolean) {
      window.clearTimeout(pauseTimer)
      output.gain.setTargetAtTime(active ? 1 : 0, context.currentTime, active ? 0.07 : 0.026)
      if (active) {
        await context.resume()
      } else {
        pauseTimer = window.setTimeout(() => void context.suspend().catch(() => {}), 190)
      }
    },
    dispose() {
      window.clearTimeout(pauseTimer)
      song?.stop()
      void context.close().catch(() => {})
    },
  }
}

export function useAmbience() {
  const player = useRef<ReturnType<typeof createPlayer> | null>(null)
  const [available, setAvailable] = useState(typeof AudioContext !== 'undefined')
  const [playing, setPlaying] = useState(false)
  const [track, setTrack] = useState<Track>(() => {
    try {
      const saved = localStorage.getItem('trace.soundtrack')
      if (saved === 'Skyward' || saved === 'Rainfall') return saved
    } catch {
      /* This visit only. */
    }
    return 'Meadow'
  })
  const [volume, setVolume] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('trace.volume') ?? defaultVolume)
      if (Number.isInteger(saved) && saved >= 0 && saved <= 100) return saved
    } catch {
      /* This visit only. */
    }
    return defaultVolume
  })

  function adjust(value: number) {
    setVolume(value)
    player.current?.adjust(value)
    try {
      localStorage.setItem('trace.volume', String(value))
    } catch {
      /* The in-memory setting still applies. */
    }
  }

  function unavailable() {
    player.current?.dispose()
    player.current = null
    setPlaying(false)
    setAvailable(false)
  }

  function play(next: Track) {
    if (!available) return
    try {
      player.current ??= createPlayer(volume)
      player.current.select(next)
      player.current.setActive(!document.hidden).catch(unavailable)
    } catch {
      unavailable()
      return
    }
    setPlaying(true)
    setTrack(next)
    try {
      localStorage.setItem('trace.soundtrack', next)
    } catch {
      /* Audio still works without storage. */
    }
  }

  function toggle() {
    if (!playing) return play(track)
    void player.current?.setActive(false)
    setPlaying(false)
  }

  useEffect(() => {
    if (!playing) return
    const scene = document.documentElement.dataset
    function syncWeather() {
      if (track === 'Rainfall' && !document.hidden) scene.rain = 'true'
      else delete scene.rain
    }
    function onVisibilityChange() {
      syncWeather()
      player.current?.setActive(!document.hidden).catch(unavailable)
    }
    syncWeather()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      delete scene.rain
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [playing, track])

  useEffect(() => {
    return () => {
      player.current?.dispose()
      player.current = null
    }
  }, [])

  return { playing, toggle, available, track, play, volume, adjust }
}
