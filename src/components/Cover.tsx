import { data } from '../data'
import { CV_PATH } from '../lib/trace'
import { PortraitPlot } from './PortraitPlot'

export function Cover() {
  const [first, ...rest] = data.profile.name.split(' ')
  const role = data.experience.find((x) => x.current)?.role ?? 'Software Engineer'
  const city = data.profile.location?.split(',')[0]
  const eyebrow = ['Sheet 00', role, city && `${city}, IN`].filter(Boolean).join(' · ')

  return (
    <section id="top" className="sec cover">
      <div className="wrap hero">
        <div>
          <div className="mono sheet uppercase">{eyebrow}</div>
          <h1>
            {first}
            <br />
            <span className="out">{rest.join(' ')}</span>
          </h1>
          <p className="big">
            I build enterprise web platforms, Android apps and the links between devices. This page is the system
            diagram. Follow the wire.
          </p>
          <div className="cta">
            <a className="btn fill" href="#experience">Run the trace ↓</a>
            <a className="btn" href="#contact">Send a request →</a>
            <a className="btn" href={CV_PATH} download>Download CV ↓</a>
          </div>
        </div>
        <PortraitPlot />
      </div>
    </section>
  )
}
