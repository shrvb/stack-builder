import { useEffect } from 'react'
import { useStackStore } from '@/store'

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey
      if (!isMeta) return

      switch (e.key.toLowerCase()) {
        case 'z': {
          e.preventDefault()
          const store = useStackStore.temporal.getState()
          if (e.shiftKey) {
            store.redo()
          } else {
            store.undo()
          }
          break
        }
        case 's': {
          e.preventDefault()
          // Save is automatic via persist, just flash a notification
          break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
