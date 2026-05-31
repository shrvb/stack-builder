import type { Section, CardGridData } from '@/lib/types'
import { useStackStore } from '@/store'
import { Plus, Trash2 } from 'lucide-react'

export function CardGridEditor({ section }: { section: Section }) {
  const data = section.data as CardGridData
  const addCard = useStackStore((s) => s.addCard)
  const removeCard = useStackStore((s) => s.removeCard)
  const updateCard = useStackStore((s) => s.updateCard)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {data.cards.map((card) => (
          <div
            key={card.id}
            className="group relative border border-border rounded-lg p-3 bg-surface-raised/50 hover:border-accent/30 transition-colors"
          >
            <button
              onClick={() => removeCard(section.id, card.id)}
              className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 text-muted hover:text-red-500 transition-all"
            >
              <Trash2 size={12} />
            </button>

            <div className="space-y-2">
              <input
                value={card.title}
                onChange={(e) => updateCard(section.id, card.id, { title: e.target.value })}
                className="w-full text-[10px] font-medium text-muted uppercase tracking-wider bg-transparent outline-none border-b border-transparent focus:border-accent"
                placeholder="Title"
              />
              <input
                value={card.value}
                onChange={(e) => updateCard(section.id, card.id, { value: e.target.value })}
                className="w-full text-xl font-bold bg-transparent outline-none border-b border-transparent focus:border-accent"
                placeholder="Value"
              />
              <input
                value={card.subtitle}
                onChange={(e) => updateCard(section.id, card.id, { subtitle: e.target.value })}
                className="w-full text-[10px] text-muted bg-transparent outline-none border-b border-transparent focus:border-accent"
                placeholder="Subtitle"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => addCard(section.id)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg bg-surface-raised hover:bg-border rounded-md transition-colors"
      >
        <Plus size={13} /> Add Card
      </button>
    </div>
  )
}
