'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { Slider } from '@/shared/components/ui/slider'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Eye,
  EyeOff,
  Lock,
  Type,
  Unlock
} from 'lucide-react'
import {
  useContentAndColor,
  useLayerOperations,
  usePropertyPanel,
  useTypographyControls
} from '../hooks'

export function PropertyPanel() {
  const {
    layers,
    selectedLayerId,
    updateTextLayer,
    toggleLayerVisibility,
    lockLayer,
  } = useAppStore()

  // Use the main property panel hook
  const {
    selectedLayer,
    shouldShowEmptyState
  } = usePropertyPanel()

  // Use specialized hooks for different functionality
  const { state: contentState, handlers: contentHandlers } = useContentAndColor(
    selectedLayer,
    updateTextLayer
  )

  const { config: typographyConfig, handlers: typographyHandlers } = useTypographyControls(
    selectedLayer,
    updateTextLayer
  )

  const layerOperations = useLayerOperations(
    selectedLayer,
    toggleLayerVisibility,
    lockLayer,
    updateTextLayer
  )

  // Show empty state if no layer is selected
  if (shouldShowEmptyState()) {
    return (
      <div className="flex h-full flex-col border-l border-border bg-background">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="text-lg font-semibold">Properties</h3>
        </div>
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="text-center">
            <Type className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Select a layer to edit its properties
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col border-l border-border bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <h3 className="text-lg font-semibold">Properties</h3>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={layerOperations.handleVisibilityToggle}
            className="h-8 w-8 p-0"
          >
            {selectedLayer?.isVisible ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={layerOperations.handleLockToggle}
            className="h-8 w-8 p-0"
          >
            {selectedLayer?.isLocked ? (
              <Lock className="h-4 w-4" />
            ) : (
              <Unlock className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        {/* Text Content */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Text Content</h4>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Text</label>
            <Input
              value={contentState.localText}
              onChange={(e) => contentHandlers.handleTextChange(e.target.value)}
              placeholder="Enter text..."
              className="w-full"
            />
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Typography</h4>

          {/* Font Family */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Font Family</label>
            <Select
              value={selectedLayer?.fontFamily || ''}
              onValueChange={typographyHandlers.handleFontFamilyChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typographyConfig.fontFamilies.map((font: string) => (
                  <SelectItem key={font} value={font}>
                    <span style={{ fontFamily: font }}>{font}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Font Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">Font Size</label>
              <span className="text-xs text-muted-foreground">
                {selectedLayer?.fontSize}px
              </span>
            </div>
            <Slider
              value={[selectedLayer?.fontSize || 16]}
              onValueChange={typographyHandlers.handleFontSizeChange}
              min={typographyConfig.fontSizeRange.min}
              max={typographyConfig.fontSizeRange.max}
              step={typographyConfig.fontSizeRange.step}
              className="w-full"
            />
          </div>

          {/* Font Weight */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Font Weight</label>
            <Select
              value={selectedLayer?.fontWeight.toString() || '400'}
              onValueChange={typographyHandlers.handleFontWeightChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typographyConfig.fontWeights.map((weight: { value: string; label: string }) => (
                  <SelectItem key={weight.value} value={weight.value}>
                    {weight.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Line Height */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">
                Line Height
              </label>
              <span className="text-xs text-muted-foreground">
                {((selectedLayer?.lineHeight || 1.2) * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[(selectedLayer?.lineHeight || 1.2) * 100]}
              onValueChange={typographyHandlers.handleLineHeightChange}
              min={typographyConfig.lineHeightRange.min}
              max={typographyConfig.lineHeightRange.max}
              step={typographyConfig.lineHeightRange.step}
              className="w-full"
            />
          </div>

          {/* Letter Spacing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">
                Letter Spacing
              </label>
              <span className="text-xs text-muted-foreground">
                {selectedLayer?.letterSpacing}px
              </span>
            </div>
            <Slider
              value={[selectedLayer?.letterSpacing || 0]}
              onValueChange={typographyHandlers.handleLetterSpacingChange}
              min={typographyConfig.letterSpacingRange.min}
              max={typographyConfig.letterSpacingRange.max}
              step={typographyConfig.letterSpacingRange.step}
              className="w-full"
            />
          </div>
        </div>

        {/* Color & Opacity */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">
            Color & Opacity
          </h4>

          {/* Color */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Color</label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={contentState.localColor}
                onChange={(e) => contentHandlers.handleColorChange(e.target.value)}
                className="h-8 w-12 rounded border p-1"
              />
              <Input
                value={contentState.localColor}
                onChange={(e) => contentHandlers.handleColorChange(e.target.value)}
                className="flex-1"
                placeholder="#000000"
              />
            </div>
          </div>

          {/* Opacity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">Opacity</label>
              <span className="text-xs text-muted-foreground">
                {Math.round((selectedLayer?.opacity || 1) * 100)}%
              </span>
            </div>
            <Slider
              value={[(selectedLayer?.opacity || 1) * 100]}
              onValueChange={typographyHandlers.handleOpacityChange}
              min={typographyConfig.opacityRange.min}
              max={typographyConfig.opacityRange.max}
              step={typographyConfig.opacityRange.step}
              className="w-full"
            />
          </div>
        </div>

        {/* Alignment */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Alignment</h4>
          <div className="flex items-center gap-1">
            <Button
              variant={
                selectedLayer?.alignment === 'left' ? 'default' : 'outline'
              }
              size="sm"
              onClick={() => typographyHandlers.handleAlignmentChange('left')}
              className="flex-1"
            >
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button
              variant={
                selectedLayer?.alignment === 'center' ? 'default' : 'outline'
              }
              size="sm"
              onClick={() => typographyHandlers.handleAlignmentChange('center')}
              className="flex-1"
            >
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button
              variant={
                selectedLayer?.alignment === 'right' ? 'default' : 'outline'
              }
              size="sm"
              onClick={() => typographyHandlers.handleAlignmentChange('right')}
              className="flex-1"
            >
              <AlignRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Transform */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Transform</h4>

          {/* Position */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Position</label>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">X</label>
                <Input
                  type="number"
                  value={Math.round(selectedLayer?.position.x || 0)}
                  onChange={(e) =>
                    layerOperations.handlePositionChange('x', parseFloat(e.target.value) || 0)
                  }
                  className="w-full"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Y</label>
                <Input
                  type="number"
                  value={Math.round(selectedLayer?.position.y || 0)}
                  onChange={(e) =>
                    layerOperations.handlePositionChange('y', parseFloat(e.target.value) || 0)
                  }
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Rotation */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">Rotation</label>
              <span className="text-xs text-muted-foreground">
                {Math.round(selectedLayer?.rotation || 0)}°
              </span>
            </div>
            <Slider
              value={[selectedLayer?.rotation || 0]}
              onValueChange={typographyHandlers.handleRotationChange}
              min={typographyConfig.rotationRange.min}
              max={typographyConfig.rotationRange.max}
              step={typographyConfig.rotationRange.step}
              className="w-full"
            />
          </div>
        </div>

        {/* Layer Info */}
        <div className="space-y-3 border-t border-border pt-4">
          <h4 className="text-sm font-medium text-foreground">Layer Info</h4>
          <div className="space-y-2 text-xs text-muted-foreground">
            {(() => {
              const layerInfo = layerOperations.getLayerInfo()
              if (!layerInfo) return null

              return (
                <>
                  <div className="flex justify-between">
                    <span>ID:</span>
                    <span className="font-mono">{layerInfo.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span>{layerInfo.createdAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Updated:</span>
                    <span>{layerInfo.updatedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dimensions:</span>
                    <span>
                      {layerInfo.dimensions.width} × {layerInfo.dimensions.height}
                    </span>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}
