'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { Slider } from '@/shared/components/ui/slider'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip'
import { CANVAS_CONFIG, KEYBOARD_SHORTCUTS } from '@/shared/constants'
import { createDefaultTextLayer } from '@/shared/utils'
import {
  Download,
  Eye,
  EyeOff,
  Grid,
  Magnet,
  Move,
  Redo,
  RotateCcw,
  Save,
  Settings,
  Type,
  Undo,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useState } from 'react'
import { useSnappingControls } from '../hooks/useSnappingControls'

export function Toolbar() {
  const [zoomValue, setZoomValue] = useState(100)

  const {
    canvas,
    layers,
    selectedLayerId,
    history,
    imageUpload,
    exportState,
    addTextLayer,
    setCanvas,
    undo,
    redo,
    setExportState,
    toggleLayerVisibility,
  } = useAppStore()

  const selectedLayer = layers.layers.find(
    (layer) => layer.id === selectedLayerId
  )

  const canUndo = history.currentIndex > 0
  const canRedo = history.currentIndex < history.steps.length - 1

  // Use snapping controls hook
  const { toggleSnapToGrid, toggleSnapToCenter, toggleGrid } =
    useSnappingControls()

  const handleAddText = () => {
    // Calculate a better position - center of the canvas
    const centerX = canvas.dimensions.width / 2
    const centerY = canvas.dimensions.height / 2

    const newLayer = createDefaultTextLayer('Double click to edit', {
      x: centerX,
      y: centerY
    })

    addTextLayer(newLayer)
  }

  const handleZoomIn = () => {
    const newZoom = Math.min(canvas.zoom * 1.2, CANVAS_CONFIG.maxZoom)
    setCanvas({ ...canvas, zoom: newZoom })
    setZoomValue(Math.round(newZoom * 100))
  }

  const handleZoomOut = () => {
    const newZoom = Math.max(canvas.zoom / 1.2, CANVAS_CONFIG.minZoom)
    setCanvas({ ...canvas, zoom: newZoom })
    setZoomValue(Math.round(newZoom * 100))
  }

  const handleZoomChange = (value: number[]) => {
    if (value[0] !== undefined) {
      const newZoom = value[0] / 100
      setCanvas({ ...canvas, zoom: newZoom })
      setZoomValue(value[0])
    }
  }

  const handleResetZoom = () => {
    setCanvas({ ...canvas, zoom: 1 })
    setZoomValue(100)
  }

  // Snapping functions are now handled by the useSnappingControls hook

  const handleExport = () => {
    setExportState({ isExporting: true, error: null })
  }

  const handleUndo = () => {
    if (canUndo) {
      undo()
    }
  }

  const handleRedo = () => {
    if (canRedo) {
      redo()
    }
  }

  const handleToggleLayerVisibility = () => {
    if (selectedLayer) {
      toggleLayerVisibility(selectedLayer.id)
    }
  }

  return (
    <TooltipProvider>
      <div className="flex items-center justify-between border-b border-border bg-toolbar p-4">
        {/* Left Section - Text Tools */}
        <div className="flex items-center space-x-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleAddText}
                variant="default"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Type className="h-4 w-4" />
                <span>Add Text</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add new text layer</p>
            </TooltipContent>
          </Tooltip>

          {selectedLayer && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleToggleLayerVisibility}
                  variant="outline"
                  size="sm"
                >
                  {selectedLayer.isVisible ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Toggle layer visibility</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Center Section - Canvas Controls */}
        <div className="flex items-center space-x-4">
          {/* Zoom Controls */}
          <div className="flex items-center space-x-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleZoomOut}
                  variant="outline"
                  size="sm"
                  disabled={canvas.zoom <= CANVAS_CONFIG.minZoom}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Zoom out ({KEYBOARD_SHORTCUTS.zoomOut})</p>
              </TooltipContent>
            </Tooltip>

            <div className="flex w-24 items-center space-x-2">
              <Slider
                value={[zoomValue]}
                onValueChange={handleZoomChange}
                min={CANVAS_CONFIG.minZoom * 100}
                max={CANVAS_CONFIG.maxZoom * 100}
                step={5}
                className="flex-1"
              />
              <span className="min-w-[3rem] text-xs text-muted-foreground">
                {zoomValue}%
              </span>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleZoomIn}
                  variant="outline"
                  size="sm"
                  disabled={canvas.zoom >= CANVAS_CONFIG.maxZoom}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Zoom in ({KEYBOARD_SHORTCUTS.zoomIn})</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={handleResetZoom} variant="outline" size="sm">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Reset zoom to 100%</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Grid and Snap Controls */}
          <div className="flex items-center space-x-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={toggleGrid}
                  variant={canvas.showGrid ? 'default' : 'outline'}
                  size="sm"
                >
                  <Grid className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Toggle grid</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={toggleSnapToGrid}
                  variant={canvas.snapToGrid ? 'default' : 'outline'}
                  size="sm"
                >
                  <Magnet className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Snap to grid</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={toggleSnapToCenter}
                  variant={canvas.snapToCenter ? 'default' : 'outline'}
                  size="sm"
                >
                  <Move className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Snap to center</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Right Section - History and Export */}
        <div className="flex items-center space-x-2">
          {/* History Controls */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleUndo}
                variant="outline"
                size="sm"
                disabled={!canUndo}
              >
                <Undo className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Undo</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleRedo}
                variant="outline"
                size="sm"
                disabled={!canRedo}
              >
                <Redo className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Redo</p>
            </TooltipContent>
          </Tooltip>

          {/* History Indicator */}
          <div className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
            {history.currentIndex + 1} / {history.maxSteps}
          </div>

          {/* Export Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleExport}
                variant="default"
                size="sm"
                disabled={!imageUpload.uploadedImage || exportState.isExporting}
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export as PNG</p>
            </TooltipContent>
          </Tooltip>

          {/* Settings Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Save className="mr-2 h-4 w-4" />
                Save Design
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Download className="mr-2 h-4 w-4" />
                Export Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Grid className="mr-2 h-4 w-4" />
                Canvas Settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </TooltipProvider>
  )
}
