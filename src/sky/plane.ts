// Folded wings, a passenger and a windblown scarf. Local coordinates are 160 units wide.
const ink = '#111934'
const fur = '#24304d'
const cream = '#fff9e6'
const honey = '#ffbf3d'
const shapes = new Map<string, Path2D>()

export function drawPlane(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  direction: number,
  speed: number,
  time: number,
  reduced: boolean,
) {
  c.save()
  c.translate(x, y + (reduced ? 0 : Math.sin(time * 4) * size * 0.017))
  c.scale((direction * size) / 160, size / 160)
  if (!reduced) c.rotate(-speed * 0.085)
  c.lineWidth = 2.5
  c.lineCap = 'round'
  c.lineJoin = 'round'

  function part(path: string, fill: string, edge?: string) {
    let shape = shapes.get(path)
    if (!shape) {
      shape = new Path2D(path)
      shapes.set(path, shape)
    }
    c.fillStyle = fill
    c.fill(shape)
    if (edge) {
      c.strokeStyle = edge
      c.stroke(shape)
    }
  }
  function dot(px: number, py: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(px, py, r, 0, Math.PI * 2)
    c.fill()
  }

  // Far wing and curled tail
  part('M-77 -23 L79 -20 L-43 18Z', '#c0dcf2', ink)
  part('M-67 -19 L51 -18 L-42 -6Z', '#effbff')
  part('M-17 -5 Q-56 7 -60 -24 C-63 -44 -35 -43 -42 -29 Q-50 -32 -50 -26 Q-48 -13 -19 -18Z', fur, ink)

  // Body and two ends of the scarf
  part('M-34 0 Q-33 -28 -12 -31 Q13 -34 15 -4Z', fur, ink)
  const flutter = reduced ? 0 : Math.sin(11 * time) * 5
  c.beginPath()
  c.moveTo(-12, -21)
  c.bezierCurveTo(-35, -13, -48, -39 + flutter, -76, -31 - flutter)
  c.lineTo(-68, -39 - flutter)
  c.lineTo(-77, -45 - flutter)
  c.bezierCurveTo(-47, -52 + flutter, -34, -30, -14, -31)
  c.closePath()
  c.fillStyle = honey
  c.strokeStyle = ink
  c.fill()
  c.stroke()
  part('M-20 -27 Q-33 -21 -46 -27 L-41 -20 L-45 -15 Q-29 -11 -17 -20Z', '#f49124', ink)
  part('M-25 -25 Q-7 -17 14 -26 Q19 -23 14 -16 Q-7 -9 -25 -18Z', honey, ink)

  // The silhouette has a moonlit rim so the black kitten reads against the sky.
  part(
    'M-26 -43 L-27 -62 Q-26 -67 -21 -64 L-10 -55 Q-1 -58 10 -55 L23 -65 Q26 -66 26 -61 L24 -43 C34 -10 -36 -9 -26 -43Z',
    ink,
    '#ffde96',
  )
  part(
    'M-24 -43 L-25 -61 L-11 -52 Q-2 -56 11 -52 L24 -62 L21 -43 Q14 -52 -5 -50 Q-18 -48 -23 -36Z',
    '#394669',
  )
  part('M-20 -48 L-22 -57 L-14 -52Z M15 -51 L22 -58 L20 -48Z', '#efa598')
  for (const eye of [-8, 13]) {
    if (!reduced && time % 3.9 > 3.76) {
      c.beginPath()
      c.strokeStyle = cream
      c.moveTo(eye - 4, -37)
      c.quadraticCurveTo(eye, -42, eye + 4, -37)
      c.stroke()
    } else {
      dot(eye, -38, 5.6, '#ffda76')
      dot(eye + 1, -39, 3.9, ink)
      dot(eye + 2, -40, 1.65, '#fff')
    }
    dot(eye * 1.45, -31, 2.1, '#ed9584')
  }
  part('M0 -33 Q3 -35 6 -33 L3 -30Z', '#ffbea8')
  part(
    'M-17 -34 L-32 -36 L-32 -34Z M-17 -31 L-32 -30 L-31 -28Z M20 -34 L32 -37 L32 -35Z M20 -31 L31 -30 L31 -28Z',
    cream,
  )

  // Creases of the folded sheet and the two paws on the top edge.
  part('M-50 3 L79 -20 L-44 28Z', '#6491bf', ink)
  part('M-76 3 L79 -20 L-19 34Z', cream, ink)
  part('M-68 4 L56 -15 L-26 10Z', '#ffecb9')
  part('M-24 24 L65 -15 L-19 32Z', '#bad4e5')
  part('M-18 1 L-15 8 L-8 9 L-15 12 L-17 19 L-20 12 L-27 11 L-20 8Z', '#ec932b')
  part(
    'M-15 -7 C-13 -15 -2 -13 -3 -6 C-4 1 -16 2 -15 -7Z M5 -10 C8 -17 18 -16 17 -9 C16 -2 4 -1 5 -10Z',
    fur,
    ink,
  )
  c.restore()
}
