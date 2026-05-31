import { useState } from 'react'
import type { Section } from '@/lib/types'
import { useStackStore } from '@/store'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { GripVertical, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import { TableEditor } from './TableEditor'
import { CardGridEditor } from './CardGridEditor'
import { HorizontalBarEditor } from './HorizontalBarEditor'
import { TextNoteEditor } from './TextNoteEditor'

const sectionColors: Record<Section['type'], string> = {
  table: 'bg-accent',
  'card-grid': 'bg-emerald-500',
  'horizontal-bar': 'bg-amber-500',
  'text-note': 'bg-purple-500',
}

const sectionLabels: Record<Section['type'], string> = {
  table: 'Table',
  'card-grid': 'Cards',
  'horizontal-bar': 'Bar',
  'text-note': 'Note',
}

export function SectionCard({ section }: { section: Section }) {
  const updateSectionTitle = useStackStore((s) => s.updateSectionTitle)
  const removeSection = useStackStore((s) => s.removeSection)
  const [collapsed, setCollapsed] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'border border-border rounded-xl bg-surface overflow-hidden',
        isDragging && 'z-50 shadow-lg'
      )}
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-surface-raised/50">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted hover:text-fg p-1 rounded"
        >
          <GripVertical size={16} />
        </button>

        {/* Section number badge */}
        <span className="w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold text-white bg-accent">
          {String(section.order + 1).padStart(2, '0')}
        </span>

        {/* Section type badge */}
        <span className="text-[9px] font-medium text-muted uppercase tracking-wider text-xs">
          {sectionLabels[section.type]}
        </span>

        {/* Title */}
        {editingTitle ? (
          <input
            autoFocus
            value={section.title}
            onChange={(e) => updateSectionTitle(section.id, e.target.value)}
            onBlur={() => setEditingTitle(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditingTitle(false)}
            className="flex-1 text-base font-semibold bg-transparent border-b border-accent outline-none px-1"
          />
        ) : (
          <span
            className="flex-1 text-base font-semibold cursor-text hover:text-accent transition-colors"
            onClick={() => setEditingTitle(true)}
          >
            {section.title}
          </span>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-muted hover:text-fg p-1 rounded"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>

        {/* Delete */}
        <button
          onClick={() => removeSection(section.id)}
          className="text-muted hover:text-red-500 p-1 rounded transition-colors"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Section Content */}
      {!collapsed && (
        <div className="p-4">
          {section.type === 'table' && <TableEditor section={section} />}
          {section.type === 'card-grid' && <CardGridEditor section={section} />}
          {section.type === 'horizontal-bar' && <HorizontalBarEditor section={section} />}
          {section.type === 'text-note' && <TextNoteEditor section={section} />}
        </div>
      )}
    </div>
  )
}
