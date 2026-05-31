import { nanoid } from 'nanoid'
import type { StackProject, Section, ColumnDef, TableRow, CellValue, TableData } from './types'

function col(label: string, type: ColumnDef['type'], width: number, order: number): ColumnDef {
  return { id: nanoid(), key: nanoid(8), label, type, width, order }
}

function textCell(text: string): CellValue {
  return { text }
}

function dayCell(days: [boolean, boolean, boolean, boolean, boolean, boolean, boolean]): CellValue {
  return { dayGrid: { days } }
}

function doseCell(amount: string, unit: CellValue['dose'] extends undefined ? never : NonNullable<CellValue['dose']>['unit']): CellValue {
  return { dose: { amount, unit } }
}

function row(cells: Record<string, CellValue>): TableRow {
  return { id: nanoid(), cells }
}

const allDays: [boolean, boolean, boolean, boolean, boolean, boolean, boolean] = [true, true, true, true, true, true, true]
const monWedFri: [boolean, boolean, boolean, boolean, boolean, boolean, boolean] = [true, false, true, false, true, false, false]
const oncePerWeek: [boolean, boolean, boolean, boolean, boolean, boolean, boolean] = [true, false, false, false, false, false, false]

// ── Runner Stack Template ─────────────────────────────────────
const supplementsCols = [
  col('Supplement', 'text', 38, 0),
  col('When', 'text', 15, 1),
  col('Frequency', 'day-grid', 19, 2),
  col('Dose', 'dose', 28, 3),
]

const supplementsRows = [
  row({ [supplementsCols[0].key]: textCell('MuscleBlaze Biozyme Gold Whey'), [supplementsCols[1].key]: textCell('Post Workout'), [supplementsCols[2].key]: dayCell(allDays), [supplementsCols[3].key]: doseCell('120-140', 'g') }),
  row({ [supplementsCols[0].key]: textCell('Wellcore Creatine Monohydrate'), [supplementsCols[1].key]: textCell('With Whey'), [supplementsCols[2].key]: dayCell(allDays), [supplementsCols[3].key]: doseCell('4-6', 'g') }),
  row({ [supplementsCols[0].key]: textCell('Unived Elite Hydration Mix'), [supplementsCols[1].key]: textCell('During Workout'), [supplementsCols[2].key]: textCell('As needed'), [supplementsCols[3].key]: doseCell('2', 'scoops') }),
  row({ [supplementsCols[0].key]: textCell('Unived Gel'), [supplementsCols[1].key]: textCell('During Workout'), [supplementsCols[2].key]: textCell('As needed'), [supplementsCols[3].key]: doseCell('', 'g') }),
  row({ [supplementsCols[0].key]: textCell('Unived Ovegha Omega-3'), [supplementsCols[1].key]: textCell('With Lunch'), [supplementsCols[2].key]: dayCell(allDays), [supplementsCols[3].key]: doseCell('As per label', 'g') }),
  row({ [supplementsCols[0].key]: textCell('Magnesium Bisglycinate'), [supplementsCols[1].key]: textCell('Before Bed'), [supplementsCols[2].key]: dayCell(allDays), [supplementsCols[3].key]: doseCell('1', 'capsules') }),
  row({ [supplementsCols[0].key]: textCell('Vitamin B12'), [supplementsCols[1].key]: textCell('With Breakfast'), [supplementsCols[2].key]: dayCell(monWedFri), [supplementsCols[3].key]: doseCell('1000', 'mcg') }),
  row({ [supplementsCols[0].key]: textCell('Vitamin D3'), [supplementsCols[1].key]: textCell('With Lunch'), [supplementsCols[2].key]: dayCell(oncePerWeek), [supplementsCols[3].key]: doseCell('60000', 'IU') }),
]

const runDayCols = [
  col('Run Type', 'text', 22, 0),
  col('Before', 'text', 24, 1),
  col('During', 'text', 28, 2),
  col('After', 'text', 26, 3),
]

const runDayRows = [
  row({ [runDayCols[0].key]: textCell('Easy <60 min'), [runDayCols[1].key]: textCell('Banana / Dates'), [runDayCols[2].key]: textCell('Water (If Needed)'), [runDayCols[3].key]: textCell('Whey + Light Meal') }),
  row({ [runDayCols[0].key]: textCell('Moderate 60-90 min'), [runDayCols[1].key]: textCell('Banana / Dates + Bread & Honey'), [runDayCols[2].key]: textCell('Water + Hydration Mix'), [runDayCols[3].key]: textCell('Whey + Balanced Meal') }),
  row({ [runDayCols[0].key]: textCell('Long 90-150 min'), [runDayCols[1].key]: textCell('Banana / Dates + Bread & Honey'), [runDayCols[2].key]: textCell('Hydration Mix + Gels (40-60g carbs/hr)'), [runDayCols[3].key]: textCell('Whey + Carb-Dense Meal') }),
  row({ [runDayCols[0].key]: textCell('Very Long 150-210 min'), [runDayCols[1].key]: textCell('Banana + Dates + Bread & Honey'), [runDayCols[2].key]: textCell('Hydration Mix + Gels (60-75g carbs/hr)'), [runDayCols[3].key]: textCell('Whey + Carb-Dense Meal') }),
]

function makeTableSection(title: string, columns: ColumnDef[], rows: TableRow[], order: number): Section {
  return {
    id: nanoid(),
    type: 'table',
    title,
    order,
    data: { columns, rows } as TableData,
  }
}

function makeBarSection(title: string, barLabel: string, order: number, segments: { label: string; value: string; duration: string }[]): Section {
  return {
    id: nanoid(),
    type: 'horizontal-bar',
    title,
    order,
    data: {
      barLabel,
      segments: segments.map((s) => ({ id: nanoid(), ...s })),
    },
  }
}

export const runnerStackTemplate: StackProject = {
  id: nanoid(),
  name: 'Runner Stack',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  theme: 'dark',
  sections: [
    makeTableSection('Supplements', supplementsCols, supplementsRows, 0),
    makeTableSection('Run Day', runDayCols, runDayRows, 1),
    makeBarSection('Fueling', 'Carb Fueling', 2, [
      { label: '<60 min run', value: '-', duration: '<60 min run' },
      { label: '60-90 min run', value: '20-40g', duration: '60-90 min run' },
      { label: '90-150 min run', value: '40-60g', duration: '90-150 min run' },
      { label: '150+ min run', value: '60-75g', duration: '150+ min run' },
    ]),
    makeBarSection('Hydration', 'Hydration', 3, [
      { label: '<60 min', value: '400-600 ml', duration: '<60 min' },
      { label: '60-90 min', value: '600-800 ml', duration: '60-90 min' },
      { label: '90-150 min', value: '800-1000 ml', duration: '90-150 min' },
      { label: '150+ min', value: '1000-1200 ml', duration: '150+ min' },
    ]),
  ],
}
