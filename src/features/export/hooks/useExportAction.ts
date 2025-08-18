import type { ExportOptions } from '@/types'
import { useState } from 'react'

export function useExportAction() {
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportSuccess, setExportSuccess] = useState(false)

  const handleExport = async (
    exportOptions: ExportOptions,
    downloadCanvas: (
      options: ExportOptions
    ) => Promise<{ success: boolean; filename: string }>
  ) => {
    setIsExporting(true)
    setExportError(null)
    setExportSuccess(false)

    try {
      const result = await downloadCanvas(exportOptions)

      if (result.success) {
        setExportSuccess(true)

        // Close dialog after a short delay
        setTimeout(() => {
          setExportSuccess(false)
        }, 2000)
      }
    } catch (error) {
      console.error('Export error:', error)
      setExportError(error instanceof Error ? error.message : 'Export failed')
    } finally {
      setIsExporting(false)
    }
  }

  const resetExportState = () => {
    setExportError(null)
    setExportSuccess(false)
  }

  return {
    isExporting,
    exportError,
    exportSuccess,
    handleExport,
    resetExportState,
  }
}
