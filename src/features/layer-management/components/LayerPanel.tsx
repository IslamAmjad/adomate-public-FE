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
import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/utils/cn'
import {
  Copy,
  Eye,
  EyeOff,
  Lock,
  MoreHorizontal,
  MoveDown,
  MoveUp,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react'
import { useState } from 'react'

export function LayerPanel() {
  const [searchTerm, setSearchTerm] = useState('')

  const {
    layers,
    selectLayer,
    setMultiSelect,
    removeTextLayer,
    duplicateLayer,
    toggleLayerVisibility,
    lockLayer,
    reorderLayers,
  } = useAppStore()

  // Subscribe directly to the selectedLayerId and multiSelect
  const selectedLayerId = useAppStore((state) => state.layers.selectedLayerId)
  const multiSelect = useAppStore((state) => state.layers.multiSelect)

  const filteredLayers = layers.layers.filter((layer) =>
    layer.text.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleLayerSelect = (layerId: string, event: React.MouseEvent) => {
    if (event.shiftKey || event.metaKey || event.ctrlKey) {
      // Multi-selection: add/remove from selection
      if (multiSelect.includes(layerId)) {
        // Remove from multi-selection
        const newMultiSelect = multiSelect.filter((id) => id !== layerId)
        if (newMultiSelect.length === 1) {
          // If only one left, make it single selection
          selectLayer(newMultiSelect[0] || null)
        } else if (newMultiSelect.length === 0) {
          // If none left, clear selection
          selectLayer(null)
        } else {
          // Keep multi-selection
          setMultiSelect(newMultiSelect)
        }
      } else {
        // Add to multi-selection
        const newMultiSelect = [...multiSelect, layerId]
        setMultiSelect(newMultiSelect)
        selectLayer(null) // Clear single selection
      }
    } else {
      // Single selection
      selectLayer(layerId)
    }
  }

  const handleLayerDelete = (layerId: string) => {
    removeTextLayer(layerId)
  }

  const handleLayerDuplicate = (layerId: string) => {
    duplicateLayer(layerId)
  }

  const handleLayerVisibilityToggle = (layerId: string) => {
    toggleLayerVisibility(layerId)
  }

  const handleLayerLockToggle = (layerId: string) => {
    const layer = layers.layers.find((l) => l.id === layerId)
    if (layer) {
      lockLayer(layerId, !layer.isLocked)
    }
  }

  const handleMoveLayer = (layerId: string, direction: 'up' | 'down') => {
    const currentIndex = layers.layerOrder.indexOf(layerId)
    if (currentIndex === -1) return

    const newOrder = [...layers.layerOrder]
    if (direction === 'up' && currentIndex > 0) {
      const temp = newOrder[currentIndex]
      const prevItem = newOrder[currentIndex - 1]
      if (temp && prevItem) {
        newOrder[currentIndex] = prevItem
        newOrder[currentIndex - 1] = temp
      }
    } else if (direction === 'down' && currentIndex < newOrder.length - 1) {
      const temp = newOrder[currentIndex]
      const nextItem = newOrder[currentIndex + 1]
      if (temp && nextItem) {
        newOrder[currentIndex] = nextItem
        newOrder[currentIndex + 1] = temp
      }
    }

    reorderLayers(newOrder)
  }

  return (
    <div className="flex h-full flex-col border-r border-border bg-background">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <h3 className="text-lg font-semibold">Layers</h3>
        <div className="text-sm text-muted-foreground">
          {multiSelect.length > 0 ? (
            <span className="font-medium text-blue-500">
              {multiSelect.length} selected
            </span>
          ) : (
            `${layers.layers.length} layer${layers.layers.length !== 1 ? 's' : ''}`
          )}
        </div>
      </div>

      {/* Search */}
      <div className="border-b border-border p-4">
        <Input
          placeholder="Search layers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Layer List */}
      <div className="flex-1 overflow-y-auto">
        {filteredLayers.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <Type className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {searchTerm ? 'No layers found' : 'No layers yet'}
            </p>
            {!searchTerm && (
              <p className="mt-1 text-xs text-muted-foreground">
                Add text layers from the toolbar
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredLayers.map((layer) => {
              const isSelected =
                selectedLayerId === layer.id || multiSelect.includes(layer.id)
              const isMultiSelected = multiSelect.includes(layer.id)
              const isSingleSelected = selectedLayerId === layer.id
              const canMoveUp = layers.layerOrder.indexOf(layer.id) > 0
              const canMoveDown =
                layers.layerOrder.indexOf(layer.id) <
                layers.layerOrder.length - 1

              return (
                <div
                  key={layer.id}
                  className={cn(
                    'group flex cursor-pointer items-center gap-2 rounded-md p-2 transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-1',
                    isSingleSelected
                      ? 'border-2 border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20'
                      : isMultiSelected
                        ? 'border-2 border-blue-500 bg-blue-500/10 shadow-sm ring-2 ring-blue-500/20'
                        : 'border border-transparent hover:border-muted-foreground/20 hover:bg-muted/50',
                    !layer.isVisible && 'opacity-50' // Dim hidden layers
                  )}
                  onClick={(e) => handleLayerSelect(layer.id, e)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleLayerSelect(layer.id, e as any)
                    }
                  }}
                >
                  {/* Layer Icon */}
                  <div
                    className={cn(
                      'flex-shrink-0',
                      isSingleSelected
                        ? 'text-primary'
                        : isMultiSelected
                          ? 'text-blue-500'
                          : 'text-muted-foreground'
                    )}
                  >
                    <Type className="h-4 w-4" />
                  </div>

                  {/* Layer Info */}
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        'truncate text-sm font-medium',
                        isSingleSelected
                          ? 'font-semibold text-primary'
                          : isMultiSelected
                            ? 'font-semibold text-blue-500'
                            : 'text-foreground',
                        !layer.isVisible && 'text-muted-foreground' // Dim text for hidden layers
                      )}
                    >
                      {layer.text || 'Empty text'}
                    </div>
                    <div
                      className={cn(
                        'text-xs',
                        isSingleSelected
                          ? 'text-primary/70'
                          : isMultiSelected
                            ? 'text-blue-500/70'
                            : 'text-muted-foreground'
                      )}
                    >
                      {layer.fontFamily} • {layer.fontSize}px
                    </div>
                  </div>

                  {/* Layer Controls */}
                  <div
                    className={cn(
                      'flex items-center gap-1 transition-opacity',
                      isSelected
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100'
                    )}
                  >
                    {/* Visibility Toggle */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLayerVisibilityToggle(layer.id)
                      }}
                      className="h-6 w-6 p-0"
                    >
                      {layer.isVisible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                    </Button>

                    {/* Lock Toggle */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLayerLockToggle(layer.id)
                      }}
                      className="h-6 w-6 p-0"
                    >
                      {layer.isLocked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </Button>

                    {/* More Options */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                          className="h-6 w-6 p-0"
                        >
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleLayerDuplicate(layer.id)}
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() => handleMoveLayer(layer.id, 'up')}
                          disabled={!canMoveUp}
                        >
                          <MoveUp className="mr-2 h-4 w-4" />
                          Move Up
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => handleMoveLayer(layer.id, 'down')}
                          disabled={!canMoveDown}
                        >
                          <MoveDown className="mr-2 h-4 w-4" />
                          Move Down
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() => handleLayerDelete(layer.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Selected: {selectedLayerId ? '1' : '0'}</span>
          <span>
            Visible: {layers.layers.filter((l) => l.isVisible).length}
          </span>
        </div>
      </div>
    </div>
  )
}
