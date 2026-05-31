import { useState } from 'react'
import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'
import { X, Download, FileImage, FileText, FileType } from 'lucide-react'
import { cn } from '@/lib/utils'

type ExportFormat = 'png' | 'jpg' | 'pdf'

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const [format, setFormat] = useState<ExportFormat>('png')
  const [quality, setQuality] = useState(2)
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const el = document.getElementById('stack-export-area')
      if (!el) return

      const canvas = await html2canvas(el, {
        scale: quality,
        useCORS: true,
        backgroundColor: undefined,
      })

      if (format === 'pdf') {
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
        pdf.save('supplement-stack.pdf')
      } else {
        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg'
        const ext = format
        const link = document.createElement('a')
        link.download = `supplement-stack.${ext}`
        link.href = canvas.toDataURL(mimeType, 0.92)
        link.click()
      }
    } catch (err) {
      console.error('Export failed:', err)
    } finally {
      setExporting(false)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface border border-border rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted hover:text-fg">
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-1">Export Stack</h2>
        <p className="text-sm text-muted mb-5">Download your supplement stack as an image or PDF</p>

        {/* Format selection */}
        <div className="space-y-3 mb-5">
          <label className="text-xs font-medium text-muted uppercase tracking-wider">Format</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'png' as const, label: 'PNG', icon: FileImage, desc: 'Lossless' },
              { value: 'jpg' as const, label: 'JPG', icon: FileType, desc: 'Compressed' },
              { value: 'pdf' as const, label: 'PDF', icon: FileText, desc: 'Document' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFormat(opt.value)}
                className={cn(
                  'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                  format === opt.value
                    ? 'border-accent bg-accent/5 text-accent'
                    : 'border-border hover:border-muted text-muted'
                )}
              >
                <opt.icon size={20} />
                <span className="text-sm font-medium">{opt.label}</span>
                <span className="text-[10px]">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quality selector */}
        {format !== 'pdf' && (
          <div className="space-y-2 mb-5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted uppercase tracking-wider">Resolution</label>
              <span className="text-xs text-accent font-medium">{quality}x</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.5}
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>1x (Standard)</span>
              <span>2x (Retina)</span>
              <span>3x (Print)</span>
            </div>
          </div>
        )}

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full flex items-center justify-center gap-2 py-3 bg-accent text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Download size={16} />
          {exporting ? 'Exporting...' : `Export as ${format.toUpperCase()}`}
        </button>
      </div>
    </div>
  )
}
