import { data } from '../data'
import { ProjectRows } from './ProjectRows'
import { SheetHead } from './SheetHead'

const parts = data.projects.filter((p) => !p.weekend)

export function PartsList() {
  return (
    <section id="parts" className="sec">
      <div className="wrap">
        <SheetHead n={3} title="Parts list" lead="Everything else I've built. Open a line for the detail." />
        <ProjectRows projects={parts} prefix="P" />
      </div>
    </section>
  )
}
