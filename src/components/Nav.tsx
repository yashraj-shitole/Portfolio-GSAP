import { useState } from 'react'
import { useTheme } from '../hooks/useTheme'
import { CV_PATH, SHEETS } from '../lib/trace'

export function Nav({ active }: { active: number }) {
  const [theme, toggleTheme] = useTheme()
  const [open, setOpen] = useState(false)

  const links = (
    <>
      {SHEETS.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className={`navlink${i === active ? ' on' : ''}`}
          aria-current={i === active ? 'location' : undefined}
          onClick={() => setOpen(false)}
        >
          {`0${i} ${s.title}`}
        </a>
      ))}
      <a href={CV_PATH} download className="navlink" onClick={() => setOpen(false)}>
        CV ↓
      </a>
    </>
  )

  return (
    <header className="topbar">
      <nav aria-label="Sheets">
        <div className="wrap">
          <a href="#top" className="brand">YS / TRACE</a>
          {links}
          <button
            type="button"
            className="btn menubtn"
            aria-expanded={open}
            aria-controls="sheet-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Index'}
          </button>
          <button type="button" className="btn" onClick={toggleTheme}>
            {theme === 'dark' ? 'Paper' : 'Blueprint'}
          </button>
        </div>
        {open && (
          <div id="sheet-menu" className="wrap menu">
            {links}
          </div>
        )}
      </nav>
    </header>
  )
}
