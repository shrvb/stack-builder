import type { Section, TextNoteData } from '@/lib/types'
import { useStackStore } from '@/store'

export function TextNoteEditor({ section }: { section: Section }) {
  const data = section.data as TextNoteData
  const updateTextNote = useStackStore((s) => s.updateTextNote)

  return (
    <textarea
      value={data.content}
      onChange={(e) => updateTextNote(section.id, e.target.value)}
      placeholder="Type your notes here..."
      rows={4}
      className="w-full bg-transparent border border-border rounded-lg p-3 text-sm outline-none focus:border-accent transition-colors resize-y min-h-[80px]"
    />
  )
}
