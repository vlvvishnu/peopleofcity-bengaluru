import type { Metadata } from 'next'
import MuseumExperience from './MuseumExperience'

export const metadata: Metadata = {
  title: 'Museum of Us — Safal Park',
  description: 'A family memory brought to life at Safal Park, Nerul East, Navi Mumbai.',
  robots: { index: false, follow: false },
}

export default function MuseumPage() {
  return <MuseumExperience />
}
