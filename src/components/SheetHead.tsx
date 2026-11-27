import type { ReactNode } from 'react'

export function SheetHead({ n, title, lead }: { n: number; title: ReactNode; lead: string }) {
  return (
    <>
      <div className="mono sheet">{`SHEET 0${n}`}</div>
      <h2>{title}</h2>
      <p className="lead">{lead}</p>
    </>
  )
}
