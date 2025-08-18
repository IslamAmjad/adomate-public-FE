'use client'

import { AlertCircle, CheckCircle, Download, Settings } from 'lucide-react'
import { useEffect } from 'react'

import { useAppStore } from '@/lib/store'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Slider } from '@/shared/components/ui/slider'
import {
  useExportAction,
  useExportCanvas,
  useExportDialog,
  useExportOptions,
  useExportPreview,
} from '../hooks'

export function ExportDialog() {
  const { canvas, imageUpload } = useAppStore()

  // Hooks
  const {
    isOpen,
    handleClose,
  } = useExportDialog()

  const {
    exportOptions,
    handleQualityChange,
    handleScaleChange,
    handleBackgroundColorChange,
    handleFilenameChange,
    qualityPresets,
    scalePresets,
  } = useExportOptions()

  const {
    downloadCanvas,
  } = useExportCanvas()

  const {
    previewCanvasRef,
    setCanvasRef,
    renderPreview,
  } = useExportPreview()

  const {
    isExporting,
    exportError,
    exportSuccess,
    handleExport: handleExportAction,
  } = useExportAction()

  const handleExport = async () => {
    await handleExportAction(exportOptions, downloadCanvas)
  }

  // Re-render preview when export options change
  useEffect(() => {
    if (isOpen) {
      renderPreview(exportOptions)
    }
  }, [exportOptions, isOpen, renderPreview])

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Design
          </DialogTitle>
          <DialogDescription>
            Export your design as a high-quality PNG image with customizable
            settings.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Export Preview */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Preview</label>
            <div className="relative overflow-hidden rounded-lg border border-border bg-muted/20">
              <canvas
                ref={setCanvasRef}
                width={canvas.dimensions.width}
                height={canvas.dimensions.height}
                className="h-auto max-h-48 w-full object-contain"
                style={{
                  backgroundColor: exportOptions.backgroundColor,
                }}
              />
              <div className="pointer-events-none absolute inset-0 border-2 border-dashed border-primary/20" />
            </div>
            <p className="text-xs text-muted-foreground">
              {canvas.dimensions.width} × {canvas.dimensions.height} pixels
            </p>
          </div>

          {/* Export Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <h4 className="text-sm font-medium">Export Settings</h4>
            </div>

            {/* Filename */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Filename</label>
              <Input
                value={exportOptions.filename}
                onChange={(e) => handleFilenameChange(e.target.value)}
                placeholder="Enter filename..."
                className="w-full"
              />
            </div>

            {/* Quality */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Quality</label>
                <span className="text-xs text-muted-foreground">
                  {Math.round(exportOptions.quality * 100)}%
                </span>
              </div>
              <Slider
                value={[exportOptions.quality * 100]}
                onValueChange={handleQualityChange}
                min={10}
                max={100}
                step={5}
                className="w-full"
              />
              <div className="flex gap-2">
                {qualityPresets.map((preset) => (
                  <Button
                    key={preset.label}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQualityChange([preset.value * 100])}
                    className="flex-1 text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Scale */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Scale</label>
                <span className="text-xs text-muted-foreground">
                  {exportOptions.scale}x
                </span>
              </div>
              <Slider
                value={[exportOptions.scale * 100]}
                onValueChange={handleScaleChange}
                min={50}
                max={400}
                step={25}
                className="w-full"
              />
              <div className="flex gap-2">
                {scalePresets.map((preset) => (
                  <Button
                    key={preset.label}
                    variant="outline"
                    size="sm"
                    onClick={() => handleScaleChange([preset.value * 100])}
                    className="flex-1 text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Background Color */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="color"
                  value={exportOptions.backgroundColor}
                  onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  className="h-8 w-12 rounded border p-1"
                />
                <Input
                  value={exportOptions.backgroundColor}
                  onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  className="flex-1"
                  placeholder="#ffffff"
                />
              </div>
            </div>
          </div>

          {/* Error Display */}
          {exportError && (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
                <div className="text-sm text-destructive">
                  <p className="font-medium">Export Error</p>
                  <p className="text-destructive/80">{exportError}</p>
                </div>
              </div>
            </div>
          )}

          {/* Success Display */}
          {exportSuccess && (
            <div className="rounded-md border border-green-500/20 bg-green-500/10 p-3">
              <div className="flex items-start space-x-2">
                <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <div className="text-sm text-green-700 dark:text-green-400">
                  <p className="font-medium">Export Successful!</p>
                  <p className="text-green-600/80 dark:text-green-400/80">
                    Your design has been exported and downloaded.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isExporting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || !imageUpload.uploadedImage}
            className="flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Export PNG
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
