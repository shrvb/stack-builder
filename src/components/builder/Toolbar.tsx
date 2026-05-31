import { useState } from 'react'
import { useStackStore } from '@/store'
import { cn } from '@/lib/utils'
import {
  Undo2,
  Redo2,
  Sun,
  Moon,
  Download,
  Upload,
  LayoutTemplate,
  Plus,
  Table2,
  CreditCard,
  BarChart3,
  FileText,
} from 'lucide-react'
import { ExportDialog } from '@/components/export/ExportDialog'
import { ImportDialog } from '@/components/import/ImportDialog'

export function Toolbar() {
  const project = useStackStore((s) => s.project)
  const toggleTheme = useStackStore((s) => s.toggleTheme)
  const addSection = useStackStore((s) => s.addSection)
  const resetToTemplate = useStackStore((s) => s.resetToTemplate)

  const [showExport, setShowExport] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showAddSection, setShowAddSection] = useState(false)

  const handleUndo = () => {
    const store = useStackStore.temporal.getState()
    store.undo()
  }
  const handleRedo = () => {
    const store = useStackStore.temporal.getState()
    store.redo()
  }

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-md no-print">
        <div className="max-w-[1200px] mx-auto px-4 h-12 flex items-center gap-1">
          {/* Logo */}
          <div className="flex items-center gap-2 mr-4">
            <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-semibold leading-tight">{project.name}</div>
              <div className="text-[10px] text-muted leading-tight">Stack Builder</div>
            </div>
          </div>

          <div className="h-6 w-px bg-border mx-1" />

          {/* Undo/Redo */}
          <ToolBtn icon={Undo2} label="Undo" onClick={handleUndo} />
          <ToolBtn icon={Redo2} label="Redo" onClick={handleRedo} />

          <div className="h-6 w-px bg-border mx-1" />

          {/* Add Section */}
          <div className="relative">
            <ToolBtn icon={Plus} label="Add Section" onClick={() => setShowAddSection(!showAddSection)} active={showAddSection} />
            {showAddSection && (
              <Dropdown onClose={() => setShowAddSection(false)}>
                <DropdownItem icon={Table2} label="Table" onClick={() => { addSection('table'); setShowAddSection(false) }} />
                <DropdownItem icon={CreditCard} label="Card Grid" onClick={() => { addSection('card-grid'); setShowAddSection(false) }} />
                <DropdownItem icon={BarChart3} label="Horizontal Bar" onClick={() => { addSection('horizontal-bar'); setShowAddSection(false) }} />
                <DropdownItem icon={FileText} label="Text Note" onClick={() => { addSection('text-note'); setShowAddSection(false) }} />
              </Dropdown>
            )}
          </div>

          <div className="flex-1" />

          {/* Right actions */}
          <div className="relative">
            <ToolBtn icon={LayoutTemplate} label="Templates" onClick={() => setShowTemplates(!showTemplates)} active={showTemplates} />
            {showTemplates && (
              <Dropdown onClose={() => setShowTemplates(false)}>
                <DropdownItem icon={FileText} label="Blank" onClick={() => { resetToTemplate('blank'); setShowTemplates(false) }} />
                <DropdownItem icon={FileText} label="Runner Stack" onClick={() => { resetToTemplate('runner'); setShowTemplates(false) }} />
              </Dropdown>
            )}
          </div>
          <ToolBtn icon={Upload} label="Import" onClick={() => setShowImport(true)} />
          <ToolBtn icon={Download} label="Export" onClick={() => setShowExport(true)} />

          <div className="h-6 w-px bg-border mx-1" />

          <ToolBtn
            icon={project.theme === 'dark' ? Sun : Moon}
            label={project.theme === 'dark' ? 'Light' : 'Dark'}
            onClick={toggleTheme}
          />
        </div>
      </div>

      {showExport && <ExportDialog onClose={() => setShowExport(false)} />}
      {showImport && <ImportDialog onClose={() => setShowImport(false)} />}
    </>
  )
}

function ToolBtn({ icon: Icon, label, onClick, active }: {
  icon: React.ComponentType<{ size?: number }>
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        'h-8 px-2 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors',
        active
          ? 'bg-accent/10 text-accent'
          : 'text-muted hover:text-fg hover:bg-surface-raised'
      )}
    >
      <Icon size={15} />
      <span className="hidden md:inline">{label}</span>
    </button>
  )
}

function Dropdown({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-full mt-1 z-50 bg-surface border border-border rounded-lg shadow-lg py-1 min-w-[160px]">
        {children}
      </div>
    </>
  )
}

function DropdownItem({ icon: Icon, label, onClick }: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-fg hover:bg-surface-raised transition-colors"
    >
      <Icon size={14} className="text-muted" />
      {label}
    </button>
  )
}
