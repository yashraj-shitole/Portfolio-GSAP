import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ALL_TOOLS, NOW, SPAN, TIMELINE, YEAR_PROJECTS, YEARS, monthLabel } from '../lib/trace'
import { SheetHead } from './SheetHead'

const percent = (months: number) => `${(months / SPAN) * 100}%`
const SECONDS_PER_MONTH = 0.11

export function Timeline() {
  const [month, setMonth] = useState(NOW)
  const [playing, setPlaying] = useState(false)
  const replay = useRef<gsap.core.Tween | null>(null)

  useEffect(
    () => () => {
      replay.current?.kill()
    },
    [],
  )

  const stop = () => {
    replay.current?.kill()
    setPlaying(false)
  }
  const seek = (m: number) => {
    stop()
    setMonth(Math.max(0, Math.min(NOW, m)))
  }
  const play = () => {
    if (playing) return stop()
    const state = { m: 0 }
    setMonth(0)
    setPlaying(true)
    replay.current = gsap.to(state, {
      m: NOW,
      duration: NOW * SECONDS_PER_MONTH,
      ease: 'none',
      onUpdate: () => setMonth(Math.round(state.m)),
      onComplete: () => setPlaying(false),
    })
  }

  const isRunning = (i: { start: number; end: number }) => month >= i.start && month <= i.end
  const running = TIMELINE.filter(isRunning)
    .reverse()
    .sort((a, b) => Number(b.kind === 'work') - Number(a.kind === 'work'))
  const alsoThisYear = YEAR_PROJECTS.filter(isRunning)
  const live = new Set([...running, ...alsoThisYear].flatMap((i) => i.stack))
  const seen = new Set([...TIMELINE, ...YEAR_PROJECTS].filter((i) => i.start <= month).flatMap((i) => i.stack))

  return (
    <section id="experience" className="sec">
      <div className="wrap">
        <SheetHead
          n={1}
          title="Drag through time"
          lead="Move the playhead to see what was running at that point and which tools were in use. Solid tools are active then; outlined ones were already on record."
        />
        <div className="panel">
          <div className="tools">
            <button type="button" className="btn" onClick={play}>{playing ? '■ Stop' : '▶ Replay'}</button>
            <span className="when">{monthLabel(month)}</span>
            <input
              type="range"
              min={0}
              max={NOW}
              value={month}
              aria-label="Point in time"
              aria-valuetext={monthLabel(month)}
              onChange={(e) => seek(Number(e.target.value))}
            />
          </div>

          <div>
            {TIMELINE.map((item) => (
              <button
                key={`${item.name}-${item.start}`}
                type="button"
                className="row"
                aria-label={`${item.name}, ${item.sub}, ${monthLabel(item.start)} to ${monthLabel(item.end)}. Jump to this point.`}
                onClick={() => seek(item.end)}
              >
                <span className="name">
                  {item.name}
                  <small>{item.sub}</small>
                </span>
                <span className="lane">
                  <span
                    className={[
                      'bar',
                      item.kind === 'work' ? '' : item.kind,
                      item.approx ? 'approx' : '',
                      isRunning(item) ? 'run' : month > item.end ? 'past' : '',
                    ].join(' ')}
                    style={{ left: percent(item.start), width: percent(item.end - item.start + 1) }}
                  />
                  <span className="playhead" style={{ left: percent(month + 0.5) }} />
                </span>
              </button>
            ))}
          </div>

          <div className="axis mono" aria-hidden="true">
            {YEARS.map((y) => (
              <span key={y}>
                <i>{String(y).slice(0, 2)}</i>
                {String(y).slice(2)}
              </span>
            ))}
          </div>

          <div className="now">
            <div>
              <div className="mono">RUNNING AT THIS POINT</div>
              <div aria-live={playing ? 'off' : 'polite'}>
                {running.map((item) => (
                  <div key={`${item.name}-${item.start}`}>
                    <h3>{item.name}</h3>
                    <div className="mono">{item.sub}</div>
                    <ul>
                      {item.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                {running.length === 0 && <p className="mt-3">Nothing dated at this point.</p>}
                {alsoThisYear.length > 0 && (
                  <p className="mono mt-4">ALSO THIS YEAR: {alsoThisYear.map((p) => p.name).join(' · ')}</p>
                )}
              </div>
            </div>
            <div>
              <div className="mono">TOOLS ON THE BENCH</div>
              <div className="bay">
                {ALL_TOOLS.map((tool) => (
                  <span key={tool} className={`jack${live.has(tool) ? ' live' : seen.has(tool) ? ' seen' : ''}`}>
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
