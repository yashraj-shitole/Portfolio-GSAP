// The signal wire down the left gutter. It fills with scroll and pads light as it passes each sheet.
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

export function Wire() {
  const svgRef = useRef<SVGSVGElement>(null)
  const ghostRef = useRef<SVGPathElement>(null)
  const liveRef = useRef<SVGPathElement>(null)
  const padsRef = useRef<SVGGElement>(null)
  const packetRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const ghost = ghostRef.current
    const live = liveRef.current
    const pads = padsRef.current
    const packet = packetRef.current
    const main = svg?.parentElement
    if (!svg || !ghost || !live || !pads || !packet || !main) return

    let length = 0
    let ys: number[] = []

    const update = () => {
      if (!length) return
      const top = main.getBoundingClientRect().top
      const target = prefersReducedMotion() ? Infinity : window.innerHeight * 0.55 - top
      // The path only ever runs downwards, so a binary search finds the length at a given height.
      let lo = 0
      let hi = length
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2
        if (live.getPointAtLength(mid).y < target) lo = mid
        else hi = mid
      }
      live.style.strokeDashoffset = String(length - lo)
      const point = live.getPointAtLength(lo)
      packet.setAttribute('cx', String(point.x))
      packet.setAttribute('cy', String(point.y))
      pads.querySelectorAll('circle').forEach((pad, i) => {
        pad.setAttribute('fill', ys[i] <= point.y + 1 ? 'var(--sig)' : 'var(--bg)')
      })
    }

    const draw = () => {
      const marks = Array.from(main.querySelectorAll<HTMLElement>('.sheet'))
      const wrap = marks[0]?.closest<HTMLElement>('.wrap')
      if (!wrap) return
      svg.style.height = `${main.offsetHeight}px`
      const gutter = parseFloat(getComputedStyle(wrap).paddingLeft)
      const left = wrap.getBoundingClientRect().left
      const x = left + gutter / 2
      const labelX = left + gutter
      const top = main.getBoundingClientRect().top
      ys = marks.map((mark) => {
        const box = mark.getBoundingClientRect()
        return box.top - top + box.height / 2
      })

      const jog = Math.max(0, Math.min(18, x - 8))
      let d = `M${x} ${ys[0]}`
      for (let i = 1; i < ys.length; i++) {
        const mid = (ys[i - 1] + ys[i]) / 2
        d += `V${mid - 40}l${-jog} ${jog}V${mid + 40 - jog}l${jog} ${jog}V${ys[i]}`
      }
      ghost.setAttribute('d', d)
      live.setAttribute('d', d)
      length = live.getTotalLength()
      live.style.strokeDasharray = String(length)

      // Stubs stop short of the sheet labels.
      const stub = Math.max(8, labelX - x - 10)
      pads.innerHTML = ys
        .map(
          (y) =>
            `<path d="M${x} ${y}h${stub}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>` +
            `<circle cx="${x}" cy="${y}" r="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`,
        )
        .join('')
      update()
    }

    const observer = new ResizeObserver(draw)
    observer.observe(main)
    window.addEventListener('resize', draw)
    window.addEventListener('scroll', update, { passive: true })
    document.fonts.ready.then(draw)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', draw)
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <svg ref={svgRef} className="wire" aria-hidden="true">
      <path ref={ghostRef} fill="none" stroke="var(--rule)" strokeWidth="2" />
      <path ref={liveRef} fill="none" stroke="var(--sig)" strokeWidth="3" />
      <g ref={padsRef} />
      <circle ref={packetRef} r="7" fill="var(--sig)" />
    </svg>
  )
}
