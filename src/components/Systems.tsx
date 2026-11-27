// Weekend projects: those with a block diagram can be stepped through, the rest are listed below.
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { data } from '../data'
import { SYSTEMS, type SystemSpec } from './systemSpecs'
import { ProjectRows } from './ProjectRows'
import { SheetHead } from './SheetHead'

const SECONDS_PER_STEP = 1.5

const withoutDiagram = data.projects.filter((p) => p.weekend && !SYSTEMS.some((s) => s.id === p.id))

function SystemCard({ spec }: { spec: SystemSpec }) {
  const project = data.projects.find((p) => p.id === spec.id)
  const [step, setStep] = useState(spec.restingStep)
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const sequence = useRef<gsap.core.Timeline | null>(null)

  useEffect(
    () => () => {
      sequence.current?.kill()
    },
    [],
  )

  if (!project) return null

  const run = () => {
    sequence.current?.kill()
    setStep(1)
    setStatus('running')
    const timeline = gsap.timeline()
    spec.steps.slice(1).forEach((_, i) => {
      timeline.call(() => setStep(i + 2), [], (i + 1) * SECONDS_PER_STEP)
    })
    timeline.call(() => setStatus('done'), [], spec.steps.length * SECONDS_PER_STEP)
    sequence.current = timeline
  }
  const jump = (n: number) => {
    sequence.current?.kill()
    setStatus('idle')
    setStep(n)
  }

  return (
    <article className="system panel">
      <div className="shead">
        <div>
          <h3>{project.name}</h3>
          <div>{project.tagline}</div>
        </div>
        <button type="button" className="btn" onClick={run}>
          {status === 'running' ? 'Running…' : status === 'done' ? '▶ Run again' : '▶ Run system'}
        </button>
      </div>

      <div className="sbody">
        <svg viewBox="0 0 640 340" role="img" aria-label={`${project.name} block diagram`}>
          {spec.boxes.map((box) => (
            <g key={box.title}>
              <rect className={`box${box.optional ? ' dash' : ''}`} x={box.x} y={box.y} width={box.w} height={box.h} />
              <text className="lbl" x={box.x + 14} y={box.y + 28}>{box.title}</text>
              {box.lines.map((line, i) => (
                <text key={line} className="sub" x={box.x + 14} y={box.y + 50 + i * 19}>{line}</text>
              ))}
            </g>
          ))}
          {spec.links.map((link) => (
            <path
              key={link.d}
              className={['link', link.reverse ? 'back' : '', link.steps.includes(step) ? 'on' : ''].join(' ')}
              d={link.d}
            />
          ))}
          {spec.caption && (
            <text className="sub" x={spec.caption.x} y={spec.caption.y} textAnchor="middle">{spec.caption.text}</text>
          )}
        </svg>
        <ol>
          {spec.steps.map((text, i) => (
            <li key={text}>
              <button
                type="button"
                className={`step${step === i + 1 ? ' on' : ''}`}
                aria-current={step === i + 1 ? 'step' : undefined}
                onClick={() => jump(i + 1)}
              >
                <span>{`0${i + 1}`}</span>
                {text}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="sfoot">
        <dl>
          {project.metrics?.map((m) => (
            <div key={m.label}>
              <dt className="mono">{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
        {project.githubUrl && (
          <a className="ulink" href={project.githubUrl} target="_blank" rel="noreferrer">Source ↗</a>
        )}
        {project.links?.map((l) => (
          <a key={l.url} className="ulink" href={l.url} target="_blank" rel="noreferrer">{`${l.label} ↗`}</a>
        ))}
      </div>
    </article>
  )
}

export function Systems() {
  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <SheetHead
          n={2}
          title="Weekend vibe coded projects"
          lead="Run the Glidr diagrams to see how they work, or open a line for the others."
        />
        {SYSTEMS.map((spec) => (
          <SystemCard key={spec.id} spec={spec} />
        ))}
        <ProjectRows projects={withoutDiagram} prefix="W" />
      </div>
    </section>
  )
}
