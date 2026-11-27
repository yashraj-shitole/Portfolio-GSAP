// Turns a photo into the line "projection" drawn by PortraitPlot.
export const W = 440
export const H = 550

export type Row = { y: number; segments: [number, number][][] }

export interface Source {
  image: HTMLImageElement
  /** True for a photo the visitor chose, false for the author's portrait. */
  uploaded: boolean
}

/** Source rectangle that fills the 4:5 frame. */
function crop({ image, uploaded }: Source): [number, number, number, number] {
  const { naturalWidth: width, naturalHeight: height } = image
  if (!uploaded) {
    // Framed by hand for the author's standing portrait.
    const sw = width * 0.66
    return [(width - sw) / 2, height * 0.19, sw, sw * 1.25]
  }
  const ratio = W / H
  if (width / height > ratio) {
    const sw = height * ratio
    return [(width - sw) / 2, 0, sw, height]
  }
  // Tall photos keep more of the top, where heads usually are.
  const sh = width / ratio
  return [0, (height - sh) * 0.25, width, sh]
}

/** Draws the framed photo onto a W×H context. Transparent areas become white. */
export function drawFramed(ctx: CanvasRenderingContext2D, source: Source) {
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, W, H)
  ctx.drawImage(source.image, ...crop(source), 0, 0, W, H)
}

/** Two-pass box blur of a W×H luminance map (canvas filters are not available everywhere). */
function blur(src: Float32Array, radius: number) {
  const pass = (input: Float32Array, horizontal: boolean) => {
    const out = new Float32Array(input.length)
    const lines = horizontal ? H : W
    const length = horizontal ? W : H
    const step = horizontal ? 1 : W
    for (let line = 0; line < lines; line++) {
      const base = horizontal ? line * W : line
      const at = (i: number) => input[base + Math.max(0, Math.min(length - 1, i)) * step]
      let sum = 0
      for (let i = -radius; i <= radius; i++) sum += at(i)
      for (let i = 0; i < length; i++) {
        out[base + i * step] = sum / (2 * radius + 1)
        sum += at(i + radius + 1) - at(i - radius)
      }
    }
    return out
  }
  return pass(pass(src, true), false)
}

/** Stretches the 2nd–98th percentile to full range, so dim or washed-out photos still read. */
function autoLevels(lum: Float32Array) {
  const sorted = Float32Array.from(lum).sort()
  const low = sorted[Math.floor(sorted.length * 0.02)]
  const high = sorted[Math.floor(sorted.length * 0.98)]
  if (high - low < 0.05) return
  for (let i = 0; i < lum.length; i++) lum[i] = Math.min(1, Math.max(0, (lum[i] - low) / (high - low)))
}

const distance = (px: Uint8ClampedArray, a: number, b: number) =>
  Math.hypot(px[a] - px[b], px[a + 1] - px[b + 1], px[a + 2] - px[b + 2])

/** Wavy scanlines: wave height follows tone, and a plain backdrop is skipped. */
export function sample(source: Source, dark: boolean): Row[] {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  drawFramed(ctx, source)
  const px = ctx.getImageData(0, 0, W, H).data

  const lum = new Float32Array(W * H)
  for (let i = 0; i < lum.length; i++) {
    lum[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255
  }
  if (source.uploaded) autoLevels(lum)
  const soft = blur(lum, 7)

  // An unknown photo only has a backdrop to remove if both top corners look alike.
  const plainBackdrop = !source.uploaded || distance(px, (4 * W + 4) * 4, (4 * W + W - 5) * 4) < 52

  const rows: Row[] = []
  for (let y = 5; y < H - 3; y += 5) {
    const segments: [number, number][][] = []
    let segment: [number, number][] | null = null
    let phase = 0
    for (let x = 2; x < W - 2; x++) {
      const n = y * W + x
      const i = n * 4
      const edge = (y * W + (x < W / 2 ? 1 : W - 2)) * 4
      const backdrop = plainBackdrop && px[i] + px[i + 1] + px[i + 2] > 270 && distance(px, i, edge) < 52
      if (backdrop) {
        segment = null
        continue
      }
      const sharpened = lum[n] + (lum[n] - soft[n]) * 1.7
      const tone = dark ? (sharpened - 0.07) / 0.6 : (0.68 - sharpened) / 0.56
      const v = Math.min(1, Math.max(0, tone))
      phase += 0.35 + v * 1.25
      if (!segment) {
        segment = []
        segments.push(segment)
      }
      segment.push([x, y + Math.sin(phase) * v * 2.8])
    }
    rows.push({ y, segments })
  }
  return rows
}
