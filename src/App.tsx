import { useEffect } from 'react'
import { useStackStore } from '@/store'
import { StackBuilder } from '@/components/builder/StackBuilder'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import {
  Undo2,
  Redo2,
  Download,
  Upload,
  Sun,
  Moon,
} from 'lucide-react'

export default function App() {
  const theme = useStackStore((s) => s.project.theme)
  const { project, updateProject } = useStackStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useKeyboardShortcuts()

  return (
    <div className="bg-bg text-fg min-h-screen flex flex-col">
      <div className="border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="max-w-[1100px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold cursor-text hover:text-accent transition-colors" 
                      onClick={() => {
                        const newName = prompt("Enter project name", project.name)
                        if (newName !== null && newName.trim() !== '') {
                          updateProject({ name: newName.trim() })
                        }
                      }}>
                  {project.name}
                </span>
                <span className="text-[10px] text-muted">Stack Builder</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const store = useStackStore.temporal.getState()
                store.undo()
              }}
              className="h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-muted hover:text-fg hover:bg-surface-raised"
            >
              <Undo2 size={15} />
              <span className="hidden md:inline">Undo</span>
            </button>
            <button
              onClick={() => {
                const store = useStackStore.temporal.getState()
                store.redo()
              }}
              className="h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-muted hover:text-fg hover:bg-surface-raised"
            >
              <Redo2 size={15} />
              <span className="hidden md:inline">Redo</span>
            </button>
            <button
              onClick={() => {
                // Trigger file export
                const exportDialog = document.createElement('export-dialog')
                document.body.appendChild(exportDialog)
                exportDialog.show()
              }}
              className="h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-muted hover:text-fg hover:bg-surface-raised"
            >
              <Download size={15} />
              <span className="hidden md:inline">Export</span>
            </button>
            <button
              onClick={() => {
                // Trigger file import
                const importDialog = document.createElement('import-dialog')
                document.body.appendChild(importDialog)
                importDialog.show()
              }}
              className="h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-muted hover:text-fg hover:bg-surface-raised"
            >
              <Upload size={15} />
              <span className="hidden md:inline">Import</span>
            </button>
            <button
              onClick={() => {
                // Toggle theme
                useStackStore.getState().toggleTheme()
              }}
              className="h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors text-muted hover:text-fg hover:bg-surface-raised"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span className="hidden md:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
      
      <main className="flex-1 max-w-[1100px] mx-auto px-4 py-6">
        <StackBuilder />
      </main>
    </div>
  )
}
