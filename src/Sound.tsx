import { useId, useRef, useState, useEffect } from 'react'
import { ChevronUp, Music2, Trees, Swords, Check, CloudRain, Volume2, VolumeX } from 'lucide-react'
import { useAmbience } from './useAmbience'
import './sound.css'

const choices = [
  { title: 'Meadow', info: 'Soft chords and birdsong', Icon: Trees },
  { title: 'Skyward', info: 'Strings, brass and drums', Icon: Swords },
  { title: 'Rainfall', info: 'Piano and gentle rain', Icon: CloudRain },
] as const

export function Sound() {
  const { available, playing, toggle, track, play, volume, adjust } = useAmbience()
  const [open, setOpen] = useState(false)
  const id = useId()
  const control = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!control.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function close() {
    setOpen(false)
    picker.current?.focus({ preventScroll: true })
  }

  if (!available) return null
  return (
    <div
      ref={control}
      className={'audio soundtrack' + (playing ? ' playing' : '')}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) close()
      }}
    >
      <button
        className="sound-switch"
        aria-pressed={playing}
        onClick={() => {
          setOpen(false)
          toggle()
        }}
        aria-label={playing ? 'Sound on' : 'Sound off'}
        title={(playing ? 'Pause ' : 'Play ') + track}
      >
        <span className="waves flex items-center" aria-hidden="true">
          {[6, 13, 20, 11, 16, 7].map((height, i) => (
            <i key={height} style={{ height, animationDelay: -i * 0.14 + 's' }} />
          ))}
        </span>
        <span>Sound {playing ? 'on' : 'off'}</span>
      </button>
      <button
        ref={picker}
        className="track-picker"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label="Choose soundtrack"
        title="Choose soundtrack"
        onClick={() => setOpen(!open)}
      >
        <Music2 size={16} />
        <ChevronUp size={13} />
      </button>
      {open && (
        <div className="track-options" role="group" aria-label="Soundtrack" data-lenis-prevent id={id}>
          {choices.map(({ title, info, Icon }) => (
            <button
              key={title}
              aria-pressed={playing && title === track}
              onClick={() => {
                play(title)
                close()
              }}
            >
              <Icon size={20} />
              <span>
                <strong>
                  <span className="sr-only">Play </span>
                  {title}
                </strong>{' '}
                <small>{info}</small>
              </span>
              {title === track && <Check size={18} />}
            </button>
          ))}
          <label className="track-volume">
            {volume ? <Volume2 size={20} /> : <VolumeX size={20} />}
            Volume
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              aria-valuetext={volume + '%'}
              onChange={(event) => adjust(event.currentTarget.valueAsNumber)}
            />
            <span aria-hidden="true">{volume}%</span>
          </label>
        </div>
      )}
    </div>
  )
}
