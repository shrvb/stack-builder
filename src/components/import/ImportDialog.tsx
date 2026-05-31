import { useState, useRef } from 'react'
import { useStackStore } from '@/store'
import type { StackProject, Section, TableData, ColumnDef, CellValue } from '@/lib/types'
import { X, Upload, FileJson, Clipboard, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ImportMode = 'json' | 'csv'

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const setProject = useStackStore((s) => s.setProject)
  const [mode, setMode] = useState<ImportMode>('json')
  const [csvText, setCsvText] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleJsonImport = (text: string) => {
    try {
      const data = JSON.parse(text) as StackProject
      if (!data.id || !data.sections || !Array.isArray(data.sections)) {
        throw new Error('Invalid project format')
      }
      setProject(data)
      setSuccess(true)
      setTimeout(onClose, 1000)
    } catch {
      setError('Invalid JSON format. Please check the file.')
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      if (mode === 'json') {
        handleJsonImport(text)
      } else {
        setCsvText(text)
      }
    }
    reader.readAsText(file)
  }

  const handleCsvImport = () => {
    try {
      const lines = csvText.trim().split('\n')
      if (lines.length < 2) throw new Error('CSV must have at least a header and one data row')

      const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''))
      const cols: ColumnDef[] = headers.map((h, i) => ({
        id: crypto.randomUUID(),
        key: crypto.randomUUID().slice(0, 8),
        label: h,
        type: 'text' as const,
        width: Math.floor(100 / headers.length),
        order: i,
      }))

      const rows = lines.slice(1).map((line) => {
        const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''))
        const cells: Record<string, CellValue> = {}
        cols.forEach((col, i) => {
          cells[col.key] = { text: values[i] || '' }
        })
        return { id: crypto.randomUUID(), cells }
      })

      const section: Section = {
        id: crypto.randomUUID(),
        type: 'table',
        title: 'Imported Table',
        order: 0,
        data: { columns: cols, rows } as TableData,
      }

      const project: StackProject = {
        id: crypto.randomUUID(),
        name: 'Imported Stack',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        theme: 'dark',
        sections: [section],
      }

      setProject(project)
      setSuccess(true)
      setTimeout(onClose, 1000)
    } catch (e) {
      setError(`CSV import failed: ${e instanceof Error ? e.message : 'Unknown error'}`)
    }
  }

  const handlePasteImport = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text.trim().startsWith('{')) {
        handleJsonImport(text)
      } else {
        setCsvText(text)
        setMode('csv')
      }
    } catch {
      setError('Could not read clipboard. Please paste manually.')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted hover:text-fg">
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-1">Import Stack</h2>
        <p className="text-sm text-muted mb-5">Import from a JSON file or paste CSV data</p>

        {/* Mode tabs */}
        <div className="flex gap-1 bg-surface-raised rounded-lg p-1 mb-5">
          {[
            { value: 'json' as const, label: 'JSON File', icon: FileJson },
            { value: 'csv' as const, label: 'CSV Data', icon: Clipboard },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => { setMode(opt.value); setError('') }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all',
                mode === opt.value ? 'bg-surface shadow-sm text-fg' : 'text-muted hover:text-fg'
              )}
            >
              <opt.icon size={14} />
              {opt.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg mb-4 text-sm text-red-500">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg mb-4 text-sm text-green-600">
            Imported successfully!
          </div>
        )}

        {mode === 'json' ? (
          <div className="space-y-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border hover:border-accent rounded-xl p-8 text-center cursor-pointer transition-colors"
            >
              <Upload size={32} className="mx-auto mb-3 text-muted" />
              <p className="text-sm font-medium mb-1">Click to upload JSON file</p>
              <p className="text-xs text-muted">or drag and drop</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div className="text-center text-xs text-muted">or</div>

            <button
              onClick={handlePasteImport}
              className="w-full py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-surface-raised transition-colors"
            >
              Paste from Clipboard
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              value={csvText}
              onChange={(e) => { setCsvText(e.target.value); setError('') }}
              placeholder={`Supplement,Dose,Frequency\nCreatine,5g,Daily\nWhey Protein,30g,Post-workout`}
              rows={8}
              className="w-full bg-surface-raised border border-border rounded-lg p-3 text-xs font-mono outline-none focus:border-accent resize-y"
            />

            <button
              onClick={handleCsvImport}
              disabled={!csvText.trim()}
              className="w-full py-2.5 bg-accent text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              Import CSV
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
