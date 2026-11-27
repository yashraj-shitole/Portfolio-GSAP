// The portrait, drawn line by line like a pen plotter. Hovering opens a loupe onto the photo.
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import portraitSrc from '../assets/portrait.jpg'
import { useTheme } from '../hooks/useTheme'
import { prefersReducedMotion } from '../lib/motion'

const W = 440
const H = 550
type Row = { y: number; segments: [number, number][][] }

const crop = (img: HTMLImageElement): [number, number, number, number] => {
  const sw = img.width * 0.66
  return [(img.width - sw) / 2, img.height * 0.19, sw, sw * 1.25]
}

function setupCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = W * dpr
  canvas.height = H * dpr
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return ctx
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

/** Turns the photo into wavy scanlines: wave height follows tone, the backdrop is skipped. */
function sample(img: HTMLImageElement, dark: boolean): Row[] {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, ...crop(img), 0, 0, W, H)
  const px = ctx.getImageData(0, 0, W, H).data

  const lum = new Float32Array(W * H)
  for (let i = 0; i < lum.length; i++) {
    lum[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255
  }
  const soft = blur(lum, 7)

  const rows: Row[] = []
  for (let y = 5; y < H - 3; y += 5) {
    const segments: [number, number][][] = []
    let segment: [number, number][] | null = null
    let phase = 0
    for (let x = 2; x < W - 2; x++) {
      const n = y * W + x
      const i = n * 4
      const edge = (y * W + (x < W / 2 ? 1 : W - 2)) * 4
      const backdrop =
        px[i] + px[i + 1] + px[i + 2] > 270 &&
        Math.hypot(px[i] - px[edge], px[i + 1] - px[edge + 1], px[i + 2] - px[edge + 2]) < 52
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

export function PortraitPlot() {
  const [theme] = useTheme()
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [run, setRun] = useState(0)
  const [showPhoto, setShowPhoto] = useState(false)
  const linesRef = useRef<HTMLCanvasElement>(null)
  const photoRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => setImage(img)
    img.src = portraitSrc
    return () => {
      img.onload = null
    }
  }, [])

  useEffect(() => {
    if (!image || !linesRef.current || !photoRef.current) return
    const rows = sample(image, theme === 'dark')
    const screen = setupCanvas(linesRef.current)
    const buffer = document.createElement('canvas')
    const pen = setupCanvas(buffer)
    const styles = getComputedStyle(document.documentElement)
    pen.strokeStyle = styles.getPropertyValue('--ink').trim()
    pen.lineWidth = 1.05
    pen.lineJoin = 'round'
    const signal = styles.getPropertyValue('--sig').trim()

    setupCanvas(photoRef.current).drawImage(image, ...crop(image), 0, 0, W, H)

    let drawn = 0
    const state = { progress: 0 }
    const render = () => {
      const goal = Math.min(rows.length, Math.ceil(state.progress * rows.length))
      for (; drawn < goal; drawn++) {
        for (const segment of rows[drawn].segments) {
          pen.beginPath()
          segment.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)))
          pen.stroke()
        }
      }
      screen.clearRect(0, 0, W, H)
      screen.drawImage(buffer, 0, 0, W, H)
      if (drawn < rows.length) {
        const { y } = rows[drawn]
        screen.fillStyle = signal
        screen.fillRect(0, y, W, 1.5)
        screen.fillRect((state.progress * 870) % W, y - 5, 10, 11)
      }
    }

    if (prefersReducedMotion()) {
      state.progress = 1
      render()
      return
    }
    render()
    const tween = gsap.to(state, { progress: 1, duration: 2.6, ease: 'none', onUpdate: render })
    return () => {
      tween.kill()
    }
  }, [image, theme, run])

  const moveLoupe = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    if (photoRef.current) {
      photoRef.current.style.clipPath = `circle(72px at ${e.clientX - box.left}px ${e.clientY - box.top}px)`
    }
  }
  const closeLoupe = () => {
    if (photoRef.current) photoRef.current.style.clipPath = ''
  }

  return (
    <figure className="portrait">
      <div className={`plot${showPhoto ? ' full' : ''}`} onPointerMove={moveLoupe} onPointerLeave={closeLoupe}>
        <canvas ref={linesRef} role="img" aria-label="Line-plotted portrait of Yashraj Shitole" />
        <canvas ref={photoRef} className="photo" aria-hidden="true" />
        <span className="tick tl" />
        <span className="tick tr" />
        <span className="tick bl" />
        <span className="tick br" />
      </div>
      <div className="note">drawn live, line by line. hover to inspect ↓</div>
      <figcaption>
        <span className="mono">FIG. 1 — THE AUTHOR · SCALE 1:1</span>
        <span>
          <button type="button" className="btn" onClick={() => setRun((n) => n + 1)}>Re-plot</button>{' '}
          <button type="button" className="btn" aria-pressed={showPhoto} onClick={() => setShowPhoto((v) => !v)}>
            {showPhoto ? 'Drawing' : 'Photo'}
          </button>
        </span>
      </figcaption>
    </figure>
  )
}
