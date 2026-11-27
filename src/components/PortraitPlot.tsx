// A portrait drawn line by line like a pen plotter. Hovering opens a loupe onto the photo.
// Visitors can pick their own photo; it is processed in the browser and never sent anywhere.
import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react'
import { gsap } from 'gsap'
import portraitSrc from '../assets/portrait.jpg'
import { useTheme } from '../hooks/useTheme'
import { prefersReducedMotion } from '../lib/motion'
import { H, W, drawFramed, sample, type Source } from '../lib/plot'

function setupCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = W * dpr
  canvas.height = H * dpr
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return ctx
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => (img.naturalWidth && img.naturalHeight ? resolve(img) : reject(new Error('empty image')))
    img.onerror = () => reject(new Error('unreadable image'))
    img.src = src
  })
}

export function PortraitPlot() {
  const [theme] = useTheme()
  const [author, setAuthor] = useState<HTMLImageElement | null>(null)
  const [upload, setUpload] = useState<HTMLImageElement | null>(null)
  const [error, setError] = useState('')
  const [run, setRun] = useState(0)
  const [showPhoto, setShowPhoto] = useState(false)
  const linesRef = useRef<HTMLCanvasElement>(null)
  const photoRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const latestPick = useRef(0)

  useEffect(() => {
    let cancelled = false
    loadImage(portraitSrc).then(
      (img) => !cancelled && setAuthor(img),
      () => {},
    )
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const image = upload ?? author
    if (!image || !linesRef.current || !photoRef.current) return
    const source: Source = { image, uploaded: image === upload }
    const rows = sample(source, theme === 'dark')
    const screen = setupCanvas(linesRef.current)
    const buffer = document.createElement('canvas')
    const pen = setupCanvas(buffer)
    const styles = getComputedStyle(document.documentElement)
    pen.strokeStyle = styles.getPropertyValue('--ink').trim()
    pen.lineWidth = 1.05
    pen.lineJoin = 'round'
    const signal = styles.getPropertyValue('--sig').trim()

    drawFramed(setupCanvas(photoRef.current), source)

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
  }, [author, upload, theme, run])

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Clearing the value lets the same file be picked again.
    e.target.value = ''
    if (!file) return
    const pick = ++latestPick.current
    const url = URL.createObjectURL(file)
    try {
      const img = await loadImage(url)
      if (pick !== latestPick.current) return
      setError('')
      setShowPhoto(false)
      setUpload(img)
    } catch {
      if (pick === latestPick.current) setError("Couldn't read that file. Try a JPG or PNG.")
    } finally {
      // The decoded image stays usable after its URL is released.
      URL.revokeObjectURL(url)
    }
  }

  const useOriginal = () => {
    latestPick.current++
    setError('')
    setShowPhoto(false)
    setUpload(null)
  }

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
        <canvas
          ref={linesRef}
          role="img"
          aria-label={upload ? 'Line projection of your photo' : 'Line-plotted portrait of Yashraj Shitole'}
        />
        <canvas ref={photoRef} className="photo" aria-hidden="true" />
        <span className="tick tl" />
        <span className="tick tr" />
        <span className="tick bl" />
        <span className="tick br" />
      </div>
      <div className="note">drawn live, line by line. hover to inspect ↓</div>
      <figcaption>
        <span className="mono">{upload ? 'FIG. 1 — YOUR PHOTO' : 'FIG. 1 — THE AUTHOR · SCALE 1:1'}</span>
        <span>
          <button type="button" className="btn" onClick={() => setRun((n) => n + 1)}>Re-plot</button>{' '}
          <button type="button" className="btn" aria-pressed={showPhoto} onClick={() => setShowPhoto((v) => !v)}>
            {showPhoto ? 'Drawing' : 'Photo'}
          </button>
        </span>
      </figcaption>

      <div className="create">
        <span className="create-note" aria-hidden="true">Create projection</span>
        <svg className="create-arrow" viewBox="0 0 64 32" aria-hidden="true">
          <path d="M3 7C16 27 36 28 58 17" />
          <path d="M47 14L59 16.5L52 26" />
        </svg>
        <button
          type="button"
          className="btn fill"
          aria-label="Create projection: upload a photo"
          onClick={() => inputRef.current?.click()}
        >
          Upload photo ↑
        </button>
        {upload && (
          <button type="button" className="btn" onClick={useOriginal}>Use original</button>
        )}
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
      </div>
      <p className="mono create-hint" role="status">
        {error || 'Your photo stays on your device.'}
      </p>
    </figure>
  )
}
