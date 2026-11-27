// A table of projects; each line opens for its description, links and features.
import type { Project } from '../data'

export function ProjectRows({ projects, prefix }: { projects: Project[]; prefix: string }) {
  return (
    <div className="panel parts">
      <div className="phead mono" aria-hidden="true">
        <span>ITEM</span>
        <span>NAME</span>
        <span>MATERIALS</span>
        <span>YEAR</span>
        <span />
      </div>
      {projects.map((p, i) => (
        <details key={p.id}>
          <summary>
            <span className="mono">{`${prefix}-${String(i + 1).padStart(2, '0')}`}</span>
            <b>{p.name.split(' - ')[0]}</b>
            <span className="mono">{p.techStack.map((t) => t.name).join(' · ')}</span>
            <span className="mono">{p.year ?? '—'}</span>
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
  )
}
