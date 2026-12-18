// A drop takes one pass through the scene, then briefly splashes at ground level.
// Group strokes by depth so even the nearest sheet needs just one canvas stroke.
export function rainShower() {
  const layers = [
    { weight: 0.9, opacity: 0.28, length: 10, speed: 420 },
    { weight: 1.3, opacity: 0.42, length: 17, speed: 635 },
    { weight: 1.8, opacity: 0.62, length: 26, speed: 870 },
  ].map((layer, i) => ({
    ...layer,
    drops: Array.from({ length: 450 / (i + 1) }, () => ({
      offset: Math.random(),
      phase: Math.random(),
      ground: 0.72 + Math.random() * 0.46,
      speed: 0.9 + 0.2 * Math.random(),
    })),
  }))

  return (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
    const wind = 0.18 + 0.055 * Math.sin(time * 1.7)
    const density = Math.min(1, Math.max(0.16, (width * height) / 1900000))
    ctx.save()
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#f4fbff'
    for (const layer of layers) {
      ctx.globalAlpha = layer.opacity
      ctx.lineWidth = layer.weight
      ctx.beginPath()
      for (let i = 0; i < layer.drops.length * density; i++) {
        const drop = layer.drops[i]
        const floor = height * drop.ground
        const distance = floor + 165
        const progress = drop.phase + (time * layer.speed * drop.speed) / distance
        const y = (progress % 1) * distance - 35
        const origin = (drop.offset + 0.618 * Math.floor(progress)) % 1
        const x = origin * (width + height * 0.3) - wind * y
        if (y < floor) {
          ctx.moveTo(x, y)
          ctx.lineTo(x + wind * layer.length, y - layer.length)
        } else if (layer.weight > 1 && y - floor < 75) {
          const t = (y - floor) / 75
          const center = x + (y - floor) * wind
          const h = floor - 22 * (1 - t) * t
          for (const direction of [-1, 1]) {
            ctx.moveTo(center + direction * t * 6, h)
            ctx.lineTo(center + direction * t * 8, h - (1 - t) * 2)
          }
        }
      }
      ctx.stroke()
    }
    ctx.restore()
  }
}
