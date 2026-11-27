import { useState, type FormEvent } from 'react'
import { data } from '../data'
import { CV_PATH } from '../lib/trace'
import { SheetHead } from './SheetHead'

export function Contact() {
  const [message, setMessage] = useState('')
  const { github, linkedin } = data.contact
  const email = data.contact.email ?? data.profile.email
  const city = data.profile.location?.split(',')[0]

  const send = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent('Hello from your portfolio')
    window.location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(message)}`
  }

  return (
    <section id="contact" className="sec">
      <div className="wrap">
        <SheetHead
          n={5}
          title={<>End of trace.<br />Your request.</>}
          lead="Write a line and send it. It opens in your mail app."
        />
        <div className="panel contact">
          <form className="req" onSubmit={send}>
            <div><b className="text-sig">POST</b> /hire/yashraj</div>
            <label htmlFor="request-body" className="mono">body:</label>
            <textarea
              id="request-body"
              placeholder="We're building something and..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="btn">Send request →</button>
          </form>
          <div className="titleblock">
            <div className="w">
              <span className="mono">DRAWN BY</span>
              <b>{data.profile.name}</b>
            </div>
            {github && (
              <div>
                <span className="mono">GITHUB</span>
                <b>
                  <a className="ulink" href={`https://github.com/${github}`} target="_blank" rel="noreferrer">
                    {github}
                  </a>
                </b>
              </div>
            )}
            {linkedin && (
              <div>
                <span className="mono">LINKEDIN</span>
                <b>
                  <a className="ulink" href={`https://www.linkedin.com/in/${linkedin}/`} target="_blank" rel="noreferrer">
                    Profile ↗
                  </a>
                </b>
              </div>
            )}
            <div className="w">
              <span className="mono">EMAIL</span>
              <b><a className="ulink" href={`mailto:${email}`}>{email}</a></b>
            </div>
            {city && (
              <div>
                <span className="mono">LOCATION</span>
                <b>{city}, IN</b>
              </div>
            )}
            <div>
              <span className="mono">CV</span>
              <b><a className="ulink" href={CV_PATH} download>PDF ↓</a></b>
            </div>
          </div>
        </div>
        <footer className="mono colophon uppercase">
          End of drawing set · © {new Date().getFullYear()} {data.profile.name}
        </footer>
      </div>
    </section>
  )
}
