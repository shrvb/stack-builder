import { useStackStore } from '@/store'
import { SectionCard } from './SectionCard'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'

export function StackBuilder() {
  const project = useStackStore((s) => s.project)
  const reorderSections = useStackStore((s) => s.reorderSections)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const sorted = [...project.sections].sort((a, b) => a.order - b.order)

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = sorted.findIndex((s) => s.id === active.id)
    const newIndex = sorted.findIndex((s) => s.id === over.id)
    reorderSections(oldIndex, newIndex)
  }

  return (
    <div className="py-6 space-y-5" id="stack-export-area">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sorted.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {sorted.map((section) => (
            <SectionCard key={section.id} section={section} />
          ))}
        </SortableContext>
      </DndContext>

      {sorted.length === 0 && (
        <div className="text-center py-20 text-muted">
          <p className="text-lg mb-2">No sections yet</p>
          <p className="text-sm">Click "Add Section" in the toolbar to get started</p>
        </div>
      )}
    </div>
  )
}
