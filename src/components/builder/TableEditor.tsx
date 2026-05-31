import { useState } from 'react'
import type { Section, TableData, ColumnType } from '@/lib/types'
import { useStackStore } from '@/store'

import { Plus, Trash2, GripVertical, Copy } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CellRenderer } from './CellRenderer'

export function TableEditor({ section }: { section: Section }) {
  const table = section.data as TableData
  const addColumn = useStackStore((s) => s.addColumn)
  const removeColumn = useStackStore((s) => s.removeColumn)
  const reorderColumns = useStackStore((s) => s.reorderColumns)
  const resizeColumn = useStackStore((s) => s.resizeColumn)
  const addRow = useStackStore((s) => s.addRow)
  const reorderRows = useStackStore((s) => s.reorderRows)

  const [showColTypeMenu, setShowColTypeMenu] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
  )

  const sortedCols = [...table.columns].sort((a, b) => a.order - b.order)

  const handleColDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = sortedCols.findIndex((c) => c.id === active.id)
    const newIdx = sortedCols.findIndex((c) => c.id === over.id)
    reorderColumns(section.id, oldIdx, newIdx)
  }

  const handleRowDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = table.rows.findIndex((r) => r.id === active.id)
    const newIdx = table.rows.findIndex((r) => r.id === over.id)
    reorderRows(section.id, oldIdx, newIdx)
  }

  const handleResizeStart = (colId: string, e: React.MouseEvent) => {
    e.preventDefault()
    const col = sortedCols.find((c) => c.id === colId)
    if (!col) return
    const startX = e.clientX
    const startWidth = col.width

    const handleMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX
      const tableEl = (e.target as HTMLElement).closest('table')
      if (!tableEl) return
      const pxPerPercent = tableEl.offsetWidth / 100
      const dw = dx / pxPerPercent
      resizeColumn(section.id, colId, startWidth + dw)
    }

    const handleUp = () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
    }

    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleUp)
  }

  const addColType = (type: ColumnType) => {
    addColumn(section.id, type)
    setShowColTypeMenu(false)
  }

  return (
    <div className="space-y-3">
      <div className="border border-border rounded-lg overflow-hidden bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[11px]">
            <colgroup>
              <col style={{ width: '36px' }} />
              {sortedCols.map((col) => (
                <col key={col.id} style={{ width: `${col.width}%` }} />
              ))}
              <col style={{ width: '40px' }} />
            </colgroup>

            <thead>
              <tr>
                <th className="w-9 bg-surface-raised" />
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleColDragEnd}>
                  <SortableContext items={sortedCols.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
                    {sortedCols.map((col) => (
                      <th
                        key={col.id}
                        className="relative group bg-surface-raised font-medium text-[10px] uppercase tracking-wider text-muted border-b border-border px-2 py-2 text-left select-none"
                      >
                        <div className="flex items-center gap-1.5">
                          <GripVertical size={12} className="opacity-0 group-hover:opacity-100 cursor-grab" />
                          <span className="flex-1 truncate">{col.label}</span>
                          <span className="text-[8px] text-muted/60 font-normal">{col.type}</span>
                          <button
                            onClick={() => removeColumn(section.id, col.id)}
                            className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-500"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent/30 transition-colors"
                          onMouseDown={(e) => handleResizeStart(col.id, e)}
                        />
                      </th>
                    ))}
                  </SortableContext>
                </DndContext>
                <th className="w-10 bg-surface-raised" />
              </tr>
            </thead>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleRowDragEnd}>
              <SortableContext items={table.rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
                <tbody>
                  {table.rows.map((row, rowIdx) => (
                    <SortableRow
                      key={row.id}
                      row={row}
                      rowIdx={rowIdx}
                      sortedCols={sortedCols}
                      sectionId={section.id}
                    />
                  ))}
                </tbody>
              </SortableContext>
            </DndContext>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => addRow(section.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg bg-surface-raised hover:bg-border rounded-md transition-colors"
        >
          <Plus size={13} /> Add Row
        </button>

        <div className="relative">
          <button
            onClick={() => setShowColTypeMenu(!showColTypeMenu)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-accent hover:text-accent/80 bg-accent/10 rounded-md transition-colors"
          >
            <Plus size={13} /> Add Column
          </button>
          {showColTypeMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowColTypeMenu(false)} />
              <div className="absolute left-0 bottom-full mb-1 z-50 bg-surface border border-border rounded-lg shadow-lg py-1 min-w-[150px]">
                {(['text', 'day-grid', 'dose', 'tag', 'number', 'notes'] as ColumnType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => addColType(type)}
                    className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-surface-raised transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-accent" />
                    <span className="capitalize">{type.replace('-', ' ')}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SortableRow({ row, rowIdx, sortedCols, sectionId }: {
  row: { id: string; cells: Record<string, import('@/lib/types').CellValue> }
  rowIdx: number
  sortedCols: import('@/lib/types').ColumnDef[]
  sectionId: string
}) {
  const removeRow = useStackStore((s) => s.removeRow)
  const duplicateRow = useStackStore((s) => s.duplicateRow)
  const updateCell = useStackStore((s) => s.updateCell)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <tr ref={setNodeRef} style={style} className="group/row hover:bg-surface-raised/30 transition-colors">
      <td className="border-b border-border px-1">
        <div className="flex flex-col items-center gap-0.5">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-muted/40 hover:text-muted p-0.5"
          >
            <GripVertical size={12} />
          </button>
          <span className="text-[9px] text-muted/40">{rowIdx + 1}</span>
        </div>
      </td>
      {sortedCols.map((col) => (
        <td key={col.id} className="border-b border-border px-1 py-1">
          <CellRenderer
            column={col}
            value={row.cells[col.key]}
            onChange={(val) => updateCell(sectionId, row.id, col.key, val)}
          />
        </td>
      ))}
      <td className="border-b border-border px-1">
        <div className="flex flex-col gap-0.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
          <button
            onClick={() => duplicateRow(sectionId, row.id)}
            className="text-muted/40 hover:text-accent p-0.5"
            title="Duplicate row"
          >
            <Copy size={12} />
          </button>
          <button
            onClick={() => removeRow(sectionId, row.id)}
            className="text-muted/40 hover:text-red-500 p-0.5"
            title="Delete row"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </td>
    </tr>
  )
}
