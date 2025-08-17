'use client'

import { CanvasEditor } from '@/features/canvas/components/CanvasEditor'
import { useSnappingKeyboardShortcuts } from '@/features/canvas/hooks/useSnappingKeyboardShortcuts'
import { ExportDialog } from '@/features/export/components/ExportDialog'
import { HistoryIndicator } from '@/features/history/components/HistoryIndicator'
import { ImageUpload } from '@/features/image-upload/components/ImageUpload'
import { LayerPanel } from '@/features/layer-management/components/LayerPanel'
import { PropertyPanel } from '@/features/text-editor/components/PropertyPanel'
import { Toolbar } from '@/features/toolbar/components/Toolbar'
import { useAppStore } from '@/lib/store'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { LoadingOverlay } from '@/shared/components/LoadingOverlay'
import { CANVAS_CONFIG } from '@/shared/constants'
import { useAutoSave } from '@/shared/hooks/useAutoSave'
import { useKeyboardShortcuts } from '@/shared/hooks/useKeyboardShortcuts'
import { usePerformanceMonitoring } from '@/shared/hooks/usePerformanceMonitoring'
import { useCallback, useEffect, useRef } from 'react'

export function ImageTextComposer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const {
    canvas,
    layers,
    imageUpload,
    exportState,
    settings,
    loadDesign,
    clearDesign,
    canUndo,
    canRedo,
    undo,
    redo,
  } = useAppStore()

  // Load saved design on mount
  useEffect(() => {
    loadDesign()
  }, [loadDesign])

  // Get snapping keyboard shortcuts
  const { getKeyboardShortcuts: getSnappingShortcuts } = useSnappingKeyboardShortcuts()

  // Keyboard shortcuts
  useKeyboardShortcuts({
    'Ctrl+Z': undo,
    'Ctrl+Y': redo,
    'Ctrl+S': () => useAppStore.getState().saveDesign(),
    'Ctrl+E': () => useAppStore.getState().setExporting(true),
    'Ctrl+Plus': () => {
      const currentZoom = useAppStore.getState().canvas.zoom
      const newZoom = Math.min(currentZoom * 1.2, CANVAS_CONFIG.maxZoom)
      useAppStore.getState().setCanvas({ zoom: newZoom })
    },
    'Ctrl+Minus': () => {
      const currentZoom = useAppStore.getState().canvas.zoom
      const newZoom = Math.max(currentZoom / 1.2, CANVAS_CONFIG.minZoom)
      useAppStore.getState().setCanvas({ zoom: newZoom })
    },
    'Ctrl+0': () => {
      useAppStore.getState().setCanvas({ zoom: 1 })
    },
    ...getSnappingShortcuts(),
    Delete: () => {
      if (layers.selectedLayerId) {
        useAppStore.getState().removeTextLayer(layers.selectedLayerId)
      }
    },
    Escape: () => useAppStore.getState().selectLayer(null),
  })

  // Auto-save hook
  useAutoSave()

  // Performance monitoring
  usePerformanceMonitoring()

  // Handle clicking outside canvas to clear selection
  const handleMainContentClick = useCallback((e: React.MouseEvent) => {
    // Only clear selection if clicking on the main content area (not on sidebars or toolbar)
    const target = e.target as HTMLElement
    const isCanvasArea = target.closest('.canvas-container')
    const isSidebar = target.closest('aside')
    const isToolbar = target.closest('.toolbar')
    const isInteractive = target.closest('button, input, select, textarea, [role="button"], [tabindex]')

    // If clicking on main content area but not on canvas or interactive elements, clear selection
    if (!isCanvasArea && !isSidebar && !isToolbar && !isInteractive) {
      console.log("🚀 ~ ImageTextComposer ~ clearing selection on outside click")
      useAppStore.getState().setSelectedLayerId(null)
    }
  }, [])

  return (
    <ErrorBoundary>
      <div className="flex h-screen flex-col bg-background">
        {/* Header */}
        <header
          className="flex h-16 items-center justify-between border-b border-border bg-card px-4 shadow-sm"
          onClick={() => {
            console.log("🚀 ~ ImageTextComposer ~ clearing selection on header click")
            useAppStore.getState().setSelectedLayerId(null)
          }}
        >
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-foreground">
              Adomate Image Text Composer
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>v{process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}</span>
              <span>•</span>
              <span>{layers.layers.length} layers</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <HistoryIndicator />

            <button
              onClick={undo}
              disabled={!canUndo}
              className="flex h-8 w-8 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              title="Undo (Ctrl+Z)"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                />
              </svg>
            </button>

            <button
              onClick={redo}
              disabled={!canRedo}
              className="flex h-8 w-8 items-center justify-center rounded border border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              title="Redo (Ctrl+Y)"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
                />
              </svg>
            </button>

            <button
              onClick={clearDesign}
              className="flex h-8 items-center gap-2 rounded border border-destructive bg-background px-3 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              Reset
            </button>
          </div>
        </header>

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left sidebar - Layer panel */}
          <aside className="w-64 border-r border-border bg-card">
            <LayerPanel />
          </aside>

          {/* Center - Canvas area */}
          <main className="flex flex-1 flex-col" onClick={handleMainContentClick}>
            {/* Toolbar */}
            <div className="toolbar">
              <Toolbar />
            </div>

            {/* Canvas container */}
            <div className="flex flex-1 items-center justify-center overflow-auto p-4">
              <div className="relative canvas-container">
                {/* Image upload overlay */}
                {!imageUpload.uploadedImage && <ImageUpload />}

                {/* Canvas editor */}
                {imageUpload.uploadedImage && <CanvasEditor ref={canvasRef} />}

                {/* Loading overlay */}
                {(imageUpload.isUploading || (exportState?.isExporting ?? false)) && (
                  <LoadingOverlay
                    message={
                      exportState?.isExporting ? 'Exporting...' : 'Uploading...'
                    }
                    progress={exportState?.progress ?? 0}
                  />
                )}
              </div>
            </div>
          </main>

          {/* Right sidebar - Property panel */}
          <aside className="w-80 border-l border-border bg-card">
            <PropertyPanel />
          </aside>
        </div>

        {/* Export dialog */}
        <ExportDialog />
      </div>
    </ErrorBoundary>
  )
}
