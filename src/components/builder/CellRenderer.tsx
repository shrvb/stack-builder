import type { ColumnDef, CellValue, DayGridValue, TagType } from '@/lib/types'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UNITS = ['g', 'mg', 'ml', 'IU', 'mcg', 'scoops', 'capsules', 'tablets'] as const
const TAG_OPTIONS: { value: TagType; label: string; className: string }[] = [
  { value: 'daily', label: 'Daily', className: 'tag-daily' },
  { value: 'weekly', label: 'Weekly', className: 'tag-weekly' },
  { value: 'race', label: 'Race', className: 'tag-race' },
  { value: 'fuel', label: 'Fuel', className: 'tag-fuel' },
  { value: 'hydration', label: 'Hydration', className: 'tag-hydration' },
]

interface CellRendererProps {
  column: ColumnDef
  value: CellValue | undefined
  onChange: (value: CellValue) => void
}

export function CellRenderer({ column, value, onChange }: CellRendererProps) {
  switch (column.type) {
    case 'text':
      return <TextCell value={value?.text ?? ''} onChange={(text) => onChange({ text })} />
    case 'day-grid':
      return <DayGridCell value={value?.dayGrid} onChange={(dayGrid) => onChange({ dayGrid })} />
    case 'dose':
      return <DoseCell value={value?.dose} onChange={(dose) => onChange({ dose })} />
    case 'tag':
      return <TagCell value={value?.tags ?? []} onChange={(tags) => onChange({ tags })} />
    case 'number':
      return <NumberCell value={value?.number ?? 0} onChange={(number) => onChange({ number })} />
    case 'notes':
      return <NotesCell value={value?.notes ?? ''} onChange={(notes) => onChange({ notes })} />
    default:
      return <span className="text-muted text-xs">Unknown type</span>
  }
}

function TextCell({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [editing, setEditing] = useState(false)
  return editing ? (
    <input
      autoFocus
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
      className="w-full bg-transparent border-b border-accent outline-none text-[11px] font-medium px-1 py-0.5"
    />
  ) : (
    <div
      onClick={() => setEditing(true)}
      className="text-[11px] font-medium px-1 py-0.5 cursor-text min-h-[22px] flex items-center truncate hover:bg-accent/5 rounded"
    >
      {value || <span className="text-muted/40 italic">Click to edit</span>}
    </div>
  )
}

function DayGridCell({ value, onChange }: { value: DayGridValue | undefined; onChange: (v: DayGridValue) => void }) {
  const days = value?.days ?? [false, false, false, false, false, false, false]

  const toggle = (idx: number) => {
    const newDays = [...days] as typeof days
    newDays[idx] = !newDays[idx]
    onChange({ days: newDays })
  }

  return (
    <div className="flex gap-0.5 justify-center py-0.5">
      {DAYS.map((day, i) => (
        <button
          key={i}
          onClick={() => toggle(i)}
          className={cn('day-btn', days[i] && 'active')}
        >
          {day}
        </button>
      ))}
    </div>
  )
}

function DoseCell({ value, onChange }: { value: CellValue['dose']; onChange: (v: NonNullable<CellValue['dose']>) => void }) {
  const dose = value ?? { amount: '', unit: 'g' as const }
  const [editing, setEditing] = useState(false)

  return (
    <div className="flex items-center gap-1 px-1">
      {editing ? (
        <>
          <input
            autoFocus
            type="text"
            value={dose.amount}
            onChange={(e) => onChange({ ...dose, amount: e.target.value })}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
            className="w-16 bg-transparent border-b border-accent outline-none text-[11px] font-semibold text-accent px-0.5"
          />
          <select
            value={dose.unit}
            onChange={(e) => onChange({ ...dose, unit: e.target.value as typeof dose.unit })}
            className="text-[9px] bg-surface-raised border border-border rounded px-1 py-0.5 text-muted"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </>
      ) : (
        <div
          onClick={() => setEditing(true)}
          className="text-[11px] font-semibold text-accent cursor-text min-h-[22px] flex items-center"
        >
          {dose.amount ? (
            <>
              <strong>{dose.amount}</strong>
              <span className="text-muted font-normal ml-1 text-[10px]">{dose.unit}</span>
            </>
          ) : (
            <span className="text-muted/40 italic font-normal">Set dose</span>
          )}
        </div>
      )}
    </div>
  )
}

function TagCell({ value, onChange }: { value: TagType[]; onChange: (v: TagType[]) => void }) {
  const [open, setOpen] = useState(false)

  const toggleTag = (tag: TagType) => {
    if (value.includes(tag)) {
      onChange(value.filter((t) => t !== tag))
    } else {
      onChange([...value, tag])
    }
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-1 px-1 py-0.5 min-h-[22px] items-center cursor-pointer" onClick={() => setOpen(!open)}>
        {value.length === 0 ? (
          <span className="text-[10px] text-muted/40 italic">Select tags</span>
        ) : (
          value.map((tag) => {
            const opt = TAG_OPTIONS.find((t) => t.value === tag)
            return opt ? (
              <span key={tag} className={cn('tag-pill', opt.className)}>
                {opt.label}
              </span>
            ) : null
          })
        )}
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 bottom-full mb-1 z-50 bg-surface border border-border rounded-lg shadow-lg py-1 min-w-[120px]">
            {TAG_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => toggleTag(opt.value)}
                className={cn(
                  'w-full text-left flex items-center gap-2 px-3 py-1.5 text-[11px] hover:bg-surface-raised transition-colors',
                  value.includes(opt.value) && 'bg-surface-raised'
                )}
              >
                <span className={cn('tag-pill text-[8px]', opt.className)}>{opt.label}</span>
                {value.includes(opt.value) && <span className="text-accent text-[10px]">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function NumberCell({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [editing, setEditing] = useState(false)
  return editing ? (
    <input
      autoFocus
      type="number"
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
      className="w-20 bg-transparent border-b border-accent outline-none text-[11px] font-semibold text-center px-1"
    />
  ) : (
    <div
      onClick={() => setEditing(true)}
      className="text-[11px] font-semibold text-center cursor-text min-h-[22px] flex items-center justify-center tabular-nums"
    >
      {value || <span className="text-muted/40">0</span>}
    </div>
  )
}

function NotesCell({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [editing, setEditing] = useState(false)
  return editing ? (
    <textarea
      autoFocus
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => setEditing(false)}
      rows={2}
      className="w-full bg-transparent border-b border-accent outline-none text-[10px] text-muted px-1 py-0.5 resize-none"
    />
  ) : (
    <div
      onClick={() => setEditing(true)}
      className="text-[10px] text-muted cursor-text min-h-[22px] flex items-center leading-relaxed"
    >
      {value || <span className="text-muted/30 italic">Add notes</span>}
    </div>
  )
}
