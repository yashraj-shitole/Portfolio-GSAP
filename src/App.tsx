import { useEffect } from 'react'
import { Nav } from './components/Nav'
import { Wire } from './components/Wire'
import { Cover } from './components/Cover'
import { Timeline } from './components/Timeline'
import { Systems } from './components/Systems'
import { PartsList } from './components/PartsList'
import { Revisions } from './components/Revisions'
import { Contact } from './components/Contact'
import { useActiveSheet } from './hooks/useActiveSheet'
import { SHEETS } from './lib/trace'

export default function App() {
  const active = useActiveSheet()

  // The page renders after load, so honour a #section link ourselves.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'auto' })
  }, [])

  return (
    <>
      <Nav active={active} />
      <main>
        <Wire />
        <Cover />
        <Timeline />
        <Systems />
        <PartsList />
        <Revisions />
        <Contact />
      </main>
      {/* Hidden on the cover, where it would sit over the portrait controls. */}
      {active > 0 && (
        <div className="hud" aria-hidden="true">
          <div>
            <span className="mono">SHEET</span>
            <b>{`0${active} / 0${SHEETS.length - 1}`}</b>
          </div>
          <div>
            <span className="mono">TITLE</span>
            <b>{SHEETS[active].title}</b>
          </div>
        </div>
      )}
    </>
  )
}
