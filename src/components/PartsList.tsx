import { data } from '../data'
import { SYSTEMS } from './systemSpecs'
import { SheetHead } from './SheetHead'

const parts = data.projects.filter((p) => !SYSTEMS.some((s) => s.id === p.id))

export function PartsList() {
  return (
    <section id="parts" className="sec">
      <div className="wrap">
        <SheetHead n={3} title="Parts list" lead="Everything else I've built. Open a line for the detail." />
        <div className="panel parts">
          <div className="phead mono" aria-hidden="true">
            <span>ITEM</span>
            <span>NAME</span>
            <span>MATERIALS</span>
            <span>YEAR</span>
            <span />
          </div>
          {parts.map((p, i) => (
            <details key={p.id}>
              <summary>
                <span className="mono">{`P-${String(i + 1).padStart(2, '0')}`}</span>
                <b>{p.name.split(' - ')[0]}</b>
                <span className="mono">{p.techStack.map((t) => t.name).join(' · ')}</span>
                <span className="mono">{p.year}</span>
                <i aria-hidden="true">+</i>
              </summary>
              <div className="dbody">
                <div>
                  <p>{p.description}</p>
                  <p className="dlinks">
                    {p.url && p.url !== p.githubUrl && (
                      <a className="ulink" href={p.url} target="_blank" rel="noreferrer">Open ↗</a>
                    )}
                    {p.githubUrl && (
                      <a className="ulink" href={p.githubUrl} target="_blank" rel="noreferrer">Source ↗</a>
                    )}
                  </p>
                </div>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
