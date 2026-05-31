import { useEffect } from 'react'
import { useStackStore } from '@/store'
import { StackBuilder } from '@/components/builder/StackBuilder'
import { Toolbar } from '@/components/builder/Toolbar'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

export default function App() {
  const theme = useStackStore((s) => s.project.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useKeyboardShortcuts()

  return (
    <div className="bg-bg text-fg min-h-screen">
      <Toolbar />
      <main className="max-w-[960px] mx-auto p-[32px] p-[36px]">
        <StackBuilder />
      </main>
    </div>
  )
}
