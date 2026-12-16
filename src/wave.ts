// A single channel of 16-bit PCM audio, with a standard 44-byte RIFF/WAVE header.
export function encodeWave(samples: Float32Array, rate: number) {
  const dataSize = samples.length * 2
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)
  const tag = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }
  tag(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  tag(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  tag(36, 'data')
  view.setUint32(40, dataSize, true)
  samples.forEach((value, i) => {
    const sample = Math.max(-1, Math.min(1, value))
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true)
  })
  return new Blob([buffer], { type: 'audio/wav' })
}
