import { REVISIONS, formatDate } from '../lib/trace'
import { SheetHead } from './SheetHead'

export function Revisions() {
  return (
    <section id="education" className="sec">
      <div className="wrap">
        <SheetHead n={4} title="Revision history" lead="Each change to the author, in order." />
        <div className="panel">
          <table className="revs">
            <thead>
              <tr>
                <th>REV</th>
                <th>DATE</th>
                <th>CHANGE</th>
              </tr>
            </thead>
            <tbody>
              {REVISIONS.map((r, i) => (
                <tr key={r.title}>
                  <td><span className="rev">{String.fromCharCode(65 + i)}</span></td>
                  <td className="mono">{formatDate(r.date)}</td>
                  <td>
                    <div className="mono revdate">{formatDate(r.date)}</div>
                    <b>{r.title}</b>
                    <div className="text-soft">{r.detail}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
