import { useEffect, useState } from 'react'
import { SHEETS } from '../lib/trace'

/** Index of the sheet currently in view. */
export function useActiveSheet() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const update = () => {
      let current = 0
      SHEETS.forEach((sheet, i) => {
        const el = document.getElementById(sheet.id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) current = i
      })
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setActive(atBottom ? SHEETS.length - 1 : current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return active
}
