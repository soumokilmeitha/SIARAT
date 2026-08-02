import { useState, useEffect } from 'react'

export function SkipToContent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Tab') {
        const skipLink = document.getElementById('skip-to-content')
        if (skipLink && document.activeElement === skipLink) {
          setVisible(true)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <a
      id="skip-to-content"
      href="#main-content"
      className={`fixed left-4 top-4 z-[100] rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition-transform focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 ${visible ? 'translate-y-0' : '-translate-y-20'}`}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      Langsung ke konten utama
    </a>
  )
}
