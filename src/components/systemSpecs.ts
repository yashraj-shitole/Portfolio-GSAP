// Block diagrams and walkthrough steps for the featured projects, keyed by project id.
// Coordinates are in a 640×340 viewBox. A link lights up on the step numbers it lists.
export interface SystemSpec {
  id: string
  boxes: { x: number; y: number; w: number; h: number; title: string; lines: string[]; optional?: boolean }[]
  links: { d: string; steps: number[]; reverse?: boolean }[]
  caption?: { x: number; y: number; text: string }
  steps: string[]
  restingStep: number
}

export const SYSTEMS: SystemSpec[] = [
  {
    id: 'glidr-screen',
    boxes: [
      { x: 10, y: 170, w: 190, h: 110, title: 'WINDOWS PC', lines: ['Electron tray app', 'H.264 capture'] },
      { x: 440, y: 170, w: 190, h: 110, title: 'ANDROID PHONE', lines: ['Kotlin + Compose', 'trackpad + keys'] },
      { x: 210, y: 14, w: 220, h: 70, title: 'RENDEZVOUS', lines: ['sealed messages only'], optional: true },
    ],
    links: [
      { d: 'M105 170V49H210', steps: [1, 2] },
      { d: 'M535 170V49H430', steps: [1, 2], reverse: true },
      { d: 'M200 205H440', steps: [3, 4] },
      { d: 'M200 250H440', steps: [3, 5], reverse: true },
    ],
    steps: [
      'Scan the QR code to pair',
      'Three sealed setup messages, keys derived with HKDF-SHA256',
      'Direct peer-to-peer link. No media server, no relay',
      'PC streams its screen: hardware H.264 at 24 fps',
      'Phone sends mouse and keys; PC injects them with SendInput',
    ],
    restingStep: 4,
  },
  {
    id: 'glidr',
    boxes: [
      { x: 10, y: 110, w: 190, h: 110, title: 'ANDROID PHONE', lines: ['HID Device profile', 'trackpad + voice'] },
      { x: 440, y: 110, w: 190, h: 110, title: 'WINDOWS PC', lines: ['sees a mouse', 'and keyboard'] },
      { x: 210, y: 266, w: 220, h: 62, title: 'TRAY COMPANION', lines: ['optional · .NET 8'], optional: true },
    ],
    links: [
      { d: 'M200 140H440', steps: [1, 2, 3, 4] },
      { d: 'M200 188H440', steps: [1, 5], reverse: true },
      { d: 'M535 220V297H430', steps: [5], reverse: true },
      { d: 'M210 297H105V220', steps: [5], reverse: true },
    ],
    caption: { x: 320, y: 128, text: 'Bluetooth' },
    steps: [
      'Pair the phone with the PC over Bluetooth',
      'Phone registers as a HID device. Basic control needs no PC software',
      'Mouse reports are batched at about 125 Hz',
      'Typing sends key codes, using US, UK or DE tables',
      'Optional companion adds now-playing with cover art',
    ],
    restingStep: 3,
  },
]
