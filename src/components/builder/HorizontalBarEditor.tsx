import type { Section, HorizontalBarData } from '@/lib/types'
import { useStackStore } from '@/store'
import { Plus, Trash2 } from 'lucide-react'

export function HorizontalBarEditor({ section }: { section: Section }) {
  const data = section.data as HorizontalBarData
  const addBarSegment = useStackStore((s) => s.addBarSegment)
  const removeBarSegment = useStackStore((s) => s.removeBarSegment)
  const updateBarSegment = useStackStore((s) => s.updateBarSegment)
  const updateBarLabel = useStackStore((s) => s.updateBarLabel)

  const segCount = data.segments.length || 1

  return (
    <div className="space-y-3">
      {/* Bar label */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 px-2 py-0.5 rounded">
          <input
            value={data.barLabel}
            onChange={(e) => updateBarLabel(section.id, e.target.value)}
            className="bg-transparent outline-none w-24 text-[10px] font-bold uppercase tracking-wider text-accent"
          />
        </span>
      </div>

      {/* Segments */}
      <div
        className="grid gap-0 border border-border rounded-lg overflow-hidden bg-surface"
        style={{ gridTemplateColumns: `repeat(${segCount}, 1fr)` }}
      >
        {data.segments.map((seg) => (
          <div key={seg.id} className="group relative p-3 text-center border-r border-border last:border-r-0">
            <button
              onClick={() => removeBarSegment(section.id, seg.id)}
              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-muted hover:text-red-500 transition-all"
            >
              <Trash2 size={10} />
            </button>

            <div className="space-y-1">
              <input
                value={seg.duration}
                onChange={(e) => updateBarSegment(section.id, seg.id, { duration: e.target.value })}
                className="w-full text-[9px] text-muted bg-transparent outline-none text-center border-b border-transparent focus:border-accent"
                placeholder="Duration"
              />
              <input
                value={seg.value}
                onChange={(e) => updateBarSegment(section.id, seg.id, { value: e.target.value })}
                className="w-full text-sm font-semibold bg-transparent outline-none text-center border-b border-transparent focus:border-accent"
                placeholder="Value"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => addBarSegment(section.id)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg bg-surface-raised hover:bg-border rounded-md transition-colors"
      >
        <Plus size={13} /> Add Segment
      </button>
    </div>
  )
}
