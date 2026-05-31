import { nanoid } from 'nanoid'

// ── Column Types ──────────────────────────────────────────────
export type ColumnType = 'text' | 'day-grid' | 'dose' | 'tag' | 'number' | 'notes'

export interface ColumnDef {
  id: string
  key: string
  label: string
  type: ColumnType
  width: number // percentage 0-100
  order: number
}

// ── Cell Values ───────────────────────────────────────────────
export interface DayGridValue {
  days: [boolean, boolean, boolean, boolean, boolean, boolean, boolean] // M T W T F S S
}

export interface DoseValue {
  amount: string
  unit: 'g' | 'mg' | 'ml' | 'IU' | 'mcg' | 'scoops' | 'capsules' | 'tablets'
}

export type TagType = 'daily' | 'weekly' | 'race' | 'fuel' | 'hydration'

export interface CellValue {
  text?: string
  dayGrid?: DayGridValue
  dose?: DoseValue
  tags?: TagType[]
  number?: number
  notes?: string
}

// ── Table Section ─────────────────────────────────────────────
export interface TableData {
  columns: ColumnDef[]
  rows: TableRow[]
}

export interface TableRow {
  id: string
  cells: Record<string, CellValue>
}

// ── Card Grid Section ─────────────────────────────────────────
export interface CardItem {
  id: string
  title: string
  value: string
  subtitle: string
  icon: string
}

export interface CardGridData {
  cards: CardItem[]
}

// ── Horizontal Bar Section ────────────────────────────────────
export interface BarSegment {
  id: string
  label: string
  value: string
  duration: string
}

export interface HorizontalBarData {
  barLabel: string
  segments: BarSegment[]
}

// ── Text Note Section ─────────────────────────────────────────
export interface TextNoteData {
  content: string
}

// ── Section ───────────────────────────────────────────────────
export type SectionType = 'table' | 'card-grid' | 'horizontal-bar' | 'text-note'

export interface Section {
  id: string
  type: SectionType
  title: string
  order: number
  data: TableData | CardGridData | HorizontalBarData | TextNoteData
}

// ── Project ───────────────────────────────────────────────────
export interface StackProject {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  theme: 'light' | 'dark'
  sections: Section[]
}

// ── Factory Functions ─────────────────────────────────────────
export function createEmptyDayGrid(): DayGridValue {
  return { days: [false, false, false, false, false, false, false] }
}

export function createAllDaysGrid(): DayGridValue {
  return { days: [true, true, true, true, true, true, true] }
}

export function createDose(amount = '', unit: DoseValue['unit'] = 'g'): DoseValue {
  return { amount, unit }
}

export function createColumn(label: string, type: ColumnType, order: number): ColumnDef {
  return {
    id: nanoid(),
    key: nanoid(8),
    label,
    type,
    width: Math.floor(100 / 4),
    order,
  }
}

export function createTableRow(columns: ColumnDef[]): TableRow {
  const cells: Record<string, CellValue> = {}
  for (const col of columns) {
    switch (col.type) {
      case 'text':
        cells[col.key] = { text: '' }
        break
      case 'day-grid':
        cells[col.key] = { dayGrid: createEmptyDayGrid() }
        break
      case 'dose':
        cells[col.key] = { dose: createDose() }
        break
      case 'tag':
        cells[col.key] = { tags: [] }
        break
      case 'number':
        cells[col.key] = { number: 0 }
        break
      case 'notes':
        cells[col.key] = { notes: '' }
        break
    }
  }
  return { id: nanoid(), cells }
}

export function createTableSection(title: string, order: number): Section {
  const cols = [
    createColumn('Supplement', 'text', 0),
    createColumn('When', 'text', 1),
    createColumn('Frequency', 'day-grid', 2),
    createColumn('Dose', 'dose', 3),
  ]
  return {
    id: nanoid(),
    type: 'table',
    title,
    order,
    data: {
      columns: cols,
      rows: [createTableRow(cols)],
    } as TableData,
  }
}

export function createCardGridSection(title: string, order: number): Section {
  return {
    id: nanoid(),
    type: 'card-grid',
    title,
    order,
    data: {
      cards: [
        { id: nanoid(), title: 'Card 1', value: '0', subtitle: 'Subtitle', icon: 'heart' },
      ],
    } as CardGridData,
  }
}

export function createHorizontalBarSection(title: string, order: number): Section {
  return {
    id: nanoid(),
    type: 'horizontal-bar',
    title,
    order,
    data: {
      barLabel: title,
      segments: [
        { id: nanoid(), label: 'Segment 1', value: 'Value', duration: 'Duration' },
      ],
    } as HorizontalBarData,
  }
}

export function createTextNoteSection(title: string, order: number): Section {
  return {
    id: nanoid(),
    type: 'text-note',
    title,
    order,
    data: { content: '' } as TextNoteData,
  }
}

export function createProject(name: string): StackProject {
  return {
    id: nanoid(),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    theme: 'dark',
    sections: [createTableSection('Supplements', 0)],
  }
}
