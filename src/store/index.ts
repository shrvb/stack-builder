import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { temporal } from 'zundo'
import { nanoid } from 'nanoid'
import type {
  StackProject,
  Section,
  SectionType,
  ColumnDef,
  ColumnType,
  CellValue,
  TableData,
  CardGridData,
  HorizontalBarData,
  TextNoteData,
  CardItem,
  BarSegment,
} from '@/lib/types'
import {
  createProject,
  createTableSection,
  createCardGridSection,
  createHorizontalBarSection,
  createTextNoteSection,
  createTableRow,
  createColumn,
} from '@/lib/types'
import { runnerStackTemplate } from '@/lib/templates'

interface StackState {
  project: StackProject

  setProject: (project: StackProject) => void
  resetToTemplate: (templateId: string) => void
  addSection: (type: SectionType) => void
  removeSection: (sectionId: string) => void
  updateSectionTitle: (sectionId: string, title: string) => void
  reorderSections: (fromIndex: number, toIndex: number) => void

  addColumn: (sectionId: string, type: ColumnType) => void
  removeColumn: (sectionId: string, columnId: string) => void
  updateColumn: (sectionId: string, columnId: string, updates: Partial<ColumnDef>) => void
  reorderColumns: (sectionId: string, fromIndex: number, toIndex: number) => void
  resizeColumn: (sectionId: string, columnId: string, newWidth: number) => void

  addRow: (sectionId: string) => void
  removeRow: (sectionId: string, rowId: string) => void
  updateCell: (sectionId: string, rowId: string, columnKey: string, value: CellValue) => void
  reorderRows: (sectionId: string, fromIndex: number, toIndex: number) => void
  duplicateRow: (sectionId: string, rowId: string) => void

  addCard: (sectionId: string) => void
  removeCard: (sectionId: string, cardId: string) => void
  updateCard: (sectionId: string, cardId: string, updates: Partial<CardItem>) => void

  addBarSegment: (sectionId: string) => void
  removeBarSegment: (sectionId: string, segmentId: string) => void
  updateBarSegment: (sectionId: string, segmentId: string, updates: Partial<BarSegment>) => void
  updateBarLabel: (sectionId: string, label: string) => void

  updateTextNote: (sectionId: string, content: string) => void

  toggleTheme: () => void
}

function getSectionData(project: StackProject, sectionId: string): Section | undefined {
  return project.sections.find((s) => s.id === sectionId)
}

function getTableData(section: Section): TableData {
  return section.data as TableData
}

function getDefaultCellValue(type: ColumnType): CellValue {
  switch (type) {
    case 'text':
      return { text: '' }
    case 'day-grid':
      return { dayGrid: { days: [false, false, false, false, false, false, false] } }
    case 'dose':
      return { dose: { amount: '', unit: 'g' } }
    case 'tag':
      return { tags: [] }
    case 'number':
      return { number: 0 }
    case 'notes':
      return { notes: '' }
  }
}

export const useStackStore = create<StackState>()(
  persist(
    temporal(
      (set) => ({
        project: createProject('My Supplement Stack'),

        setProject: (project) => set({ project }),

        resetToTemplate: (templateId) => {
          const templates: Record<string, StackProject> = {
            blank: createProject('My Supplement Stack'),
            runner: runnerStackTemplate,
          }
          set({ project: templates[templateId] || templates.blank })
        },

        addSection: (type) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const order = project.sections.length
            let section: Section
            switch (type) {
              case 'table':
                section = createTableSection('New Section', order)
                break
              case 'card-grid':
                section = createCardGridSection('New Cards', order)
                break
              case 'horizontal-bar':
                section = createHorizontalBarSection('New Bar', order)
                break
              case 'text-note':
                section = createTextNoteSection('New Note', order)
                break
            }
            return { project: { ...project, sections: [...project.sections, section] } }
          }),

        removeSection: (sectionId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            return {
              project: {
                ...project,
                sections: project.sections.filter((s) => s.id !== sectionId),
              },
            }
          }),

        updateSectionTitle: (sectionId, title) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, title } : s
                ),
              },
            }
          }),

        reorderSections: (fromIndex, toIndex) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const sections = [...project.sections]
            const [moved] = sections.splice(fromIndex, 1)
            sections.splice(toIndex, 0, moved)
            return {
              project: {
                ...project,
                sections: sections.map((s, i) => ({ ...s, order: i })),
              },
            }
          }),

        addColumn: (sectionId, type) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const newCol = createColumn(`Column ${table.columns.length + 1}`, type, table.columns.length)
            const updatedRows = table.rows.map((row) => ({
              ...row,
              cells: { ...row.cells, [newCol.key]: getDefaultCellValue(type) },
            }))
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, columns: [...table.columns, newCol], rows: updatedRows } }
                    : s
                ),
              },
            }
          }),

        removeColumn: (sectionId, columnId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const col = table.columns.find((c) => c.id === columnId)
            if (!col) return state
            const updatedRows = table.rows.map((row) => {
              const cells = { ...row.cells }
              delete cells[col.key]
              return { ...row, cells }
            })
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, columns: table.columns.filter((c) => c.id !== columnId), rows: updatedRows } }
                    : s
                ),
              },
            }
          }),

        updateColumn: (sectionId, columnId, updates) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, columns: table.columns.map((c) => (c.id === columnId ? { ...c, ...updates } : c)) } }
                    : s
                ),
              },
            }
          }),

        reorderColumns: (sectionId, fromIndex, toIndex) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const cols = [...table.columns]
            const [moved] = cols.splice(fromIndex, 1)
            cols.splice(toIndex, 0, moved)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, columns: cols.map((c, i) => ({ ...c, order: i })) } }
                    : s
                ),
              },
            }
          }),

        resizeColumn: (sectionId, columnId, newWidth) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const clamped = Math.max(5, Math.min(80, newWidth))
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, columns: table.columns.map((c) => (c.id === columnId ? { ...c, width: clamped } : c)) } }
                    : s
                ),
              },
            }
          }),

        addRow: (sectionId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, rows: [...table.rows, createTableRow(table.columns)] } }
                    : s
                ),
              },
            }
          }),

        removeRow: (sectionId, rowId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...table, rows: table.rows.filter((r) => r.id !== rowId) } }
                    : s
                ),
              },
            }
          }),

        updateCell: (sectionId, rowId, columnKey, value) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? {
                        ...s,
                        data: {
                          ...table,
                          rows: table.rows.map((r) =>
                            r.id === rowId ? { ...r, cells: { ...r.cells, [columnKey]: value } } : r
                          ),
                        },
                      }
                    : s
                ),
              },
            }
          }),

        reorderRows: (sectionId, fromIndex, toIndex) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const rows = [...table.rows]
            const [moved] = rows.splice(fromIndex, 1)
            rows.splice(toIndex, 0, moved)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) => (s.id === sectionId ? { ...s, data: { ...table, rows } } : s)),
              },
            }
          }),

        duplicateRow: (sectionId, rowId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'table') return state
            const table = getTableData(section)
            const row = table.rows.find((r) => r.id === rowId)
            if (!row) return state
            const newRow = { id: nanoid(), cells: JSON.parse(JSON.stringify(row.cells)) }
            const idx = table.rows.findIndex((r) => r.id === rowId)
            const rows = [...table.rows]
            rows.splice(idx + 1, 0, newRow)
            return {
              project: {
                ...project,
                sections: project.sections.map((s) => (s.id === sectionId ? { ...s, data: { ...table, rows } } : s)),
              },
            }
          }),

        addCard: (sectionId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'card-grid') return state
            const data = section.data as CardGridData
            const newCard: CardItem = { id: nanoid(), title: 'New Card', value: '0', subtitle: 'Subtitle', icon: 'heart' }
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, data: { ...data, cards: [...data.cards, newCard] } } : s
                ),
              },
            }
          }),

        removeCard: (sectionId, cardId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'card-grid') return state
            const data = section.data as CardGridData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, data: { ...data, cards: data.cards.filter((c) => c.id !== cardId) } } : s
                ),
              },
            }
          }),

        updateCard: (sectionId, cardId, updates) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'card-grid') return state
            const data = section.data as CardGridData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...data, cards: data.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)) } }
                    : s
                ),
              },
            }
          }),

        addBarSegment: (sectionId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'horizontal-bar') return state
            const data = section.data as HorizontalBarData
            const newSeg: BarSegment = { id: nanoid(), label: 'New Segment', value: '0', duration: 'Duration' }
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, data: { ...data, segments: [...data.segments, newSeg] } } : s
                ),
              },
            }
          }),

        removeBarSegment: (sectionId, segmentId) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'horizontal-bar') return state
            const data = section.data as HorizontalBarData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...data, segments: data.segments.filter((sg) => sg.id !== segmentId) } }
                    : s
                ),
              },
            }
          }),

        updateBarSegment: (sectionId, segmentId, updates) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'horizontal-bar') return state
            const data = section.data as HorizontalBarData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId
                    ? { ...s, data: { ...data, segments: data.segments.map((sg) => (sg.id === segmentId ? { ...sg, ...updates } : sg)) } }
                    : s
                ),
              },
            }
          }),

        updateBarLabel: (sectionId, label) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'horizontal-bar') return state
            const data = section.data as HorizontalBarData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, data: { ...data, barLabel: label } } : s
                ),
              },
            }
          }),

        updateTextNote: (sectionId, content) =>
          set((state) => {
            const project = { ...state.project, updatedAt: Date.now() }
            const section = getSectionData(project, sectionId)
            if (!section || section.type !== 'text-note') return state
            const data = section.data as TextNoteData
            return {
              project: {
                ...project,
                sections: project.sections.map((s) =>
                  s.id === sectionId ? { ...s, data: { ...data, content } } : s
                ),
              },
            }
          }),

        toggleTheme: () =>
          set((state) => ({
            project: {
              ...state.project,
              theme: state.project.theme === 'dark' ? 'light' : 'dark',
              updatedAt: Date.now(),
            },
          })),
      }),
      { limit: 50 }
    ),
    {
      name: 'supplement-stack-builder',
      partialize: (state) => ({ project: state.project }),
      version: 1,
    }
  )
)
