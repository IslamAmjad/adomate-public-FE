import { APP_CONFIG, STORAGE_KEYS } from '@/shared/constants'
import {
  canRedo,
  canUndo,
  createHistoryStep,
  loadFromLocalStorage,
  saveToLocalStorage,
} from '@/shared/utils'
import {
  CanvasDimensions,
  CanvasState,
  EditorSettings,
  ExportState,
  HistoryState,
  ImageUploadState,
  LayerState,
  TextLayer,
} from '@/types'
import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'

// Design persistence type
interface SavedDesign {
  layers: TextLayer[]
  layerOrder: string[]
  canvasDimensions: CanvasDimensions
  backgroundImage: string | null // This will now store base64 data
  imageUploadState?: Partial<ImageUploadState> // Store additional image upload state
}

// Main application state interface
interface AppState {
  // Feature states
  canvas: CanvasState
  layers: LayerState
  history: HistoryState
  imageUpload: ImageUploadState
  exportState: ExportState
  settings: EditorSettings

  // Computed states
  selectedLayerId: string | null
  selectedLayer: TextLayer | null
  canUndo: boolean
  canRedo: boolean

  // Actions
  // Canvas actions
  setCanvasDimensions: (dimensions: CanvasDimensions) => void
  setBackgroundImage: (imageUrl: string | null) => void
  setZoom: (zoom: number) => void
  setPan: (pan: { x: number; y: number }) => void
  setCanvas: (canvas: Partial<CanvasState>) => void

  // Layer actions
  addTextLayer: (
    layer: Omit<TextLayer, 'id' | 'createdAt' | 'updatedAt'>
  ) => void
  updateTextLayer: (id: string, updates: Partial<TextLayer>) => void
  removeTextLayer: (id: string) => void
  selectLayer: (id: string | null) => void
  setMultiSelect: (layerIds: string[]) => void
  addToMultiSelect: (layerId: string) => void
  removeFromMultiSelect: (layerId: string) => void
  clearMultiSelect: () => void
  reorderLayers: (layerOrder: string[]) => void
  duplicateLayer: (id: string) => void
  lockLayer: (id: string, locked: boolean) => void
  toggleLayerVisibility: (id: string) => void
  updateLayer: (id: string, updates: Partial<TextLayer>) => void
  removeLayer: (id: string) => void
  setSelectedLayerId: (id: string | null) => void

  // History actions
  addHistoryStep: (description: string) => void
  undo: () => void
  redo: () => void
  clearHistory: () => void

  // Image upload actions
  setUploading: (uploading: boolean) => void
  setUploadError: (error: string | null) => void
  setUploadedImage: (imageUrl: string | null) => void
  setOriginalDimensions: (dimensions: CanvasDimensions | null) => void
  setImageUploadState: (imageUpload: Partial<ImageUploadState>) => void

  // Export actions
  setExporting: (exporting: boolean) => void
  setExportProgress: (progress: number) => void
  setExportError: (error: string | null) => void
  setExportState: (exportState: Partial<ExportState>) => void

  // Settings actions
  updateSettings: (settings: Partial<EditorSettings>) => void
  resetSettings: () => void

  // Persistence actions
  saveDesign: () => void
  loadDesign: () => void
  clearDesign: () => void

  // Utility actions
  reset: () => void
}

// Default settings
const defaultSettings: EditorSettings = {
  snapToGrid: true,
  gridSize: APP_CONFIG.gridSize,
  showGrid: false,
  showRulers: false,
  autoSave: true,
  autoSaveInterval: APP_CONFIG.autosaveInterval,
  defaultFontFamily: APP_CONFIG.defaultFontFamily,
  defaultFontSize: APP_CONFIG.defaultFontSize,
  defaultColor: APP_CONFIG.defaultColor,
}

// Default canvas state
const defaultCanvasState: CanvasState = {
  fabricCanvas: null,
  dimensions: {
    width: APP_CONFIG.defaultCanvasSize.width,
    height: APP_CONFIG.defaultCanvasSize.height,
    aspectRatio:
      APP_CONFIG.defaultCanvasSize.width / APP_CONFIG.defaultCanvasSize.height,
  },
  backgroundImage: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  backgroundColor: '#FFFFFF',
  viewportTransform: [1, 0, 0, 1, 0, 0],
  snapToGrid: true,
  snapToCenter: false,
  showGrid: false,
}

// Default layer state
const defaultLayerState: LayerState = {
  layers: [],
  selectedLayerId: null,
  layerOrder: [],
  multiSelect: [],
}

// Default history state
const defaultHistoryState: HistoryState = {
  steps: [],
  currentIndex: -1,
  maxSteps: APP_CONFIG.maxHistorySteps,
}

// Default image upload state
const defaultImageUploadState: ImageUploadState = {
  isUploading: false,
  error: null,
  uploadedImage: null,
  originalDimensions: null,
  progress: 0,
}

// Default export state
const defaultExportState: ExportState = {
  isOpen: false,
  isExporting: false,
  progress: 0,
  error: null,
}

// Create the store
export const useAppStore = create<AppState>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      // Initial state
      canvas: defaultCanvasState,
      layers: defaultLayerState,
      history: defaultHistoryState,
      imageUpload: defaultImageUploadState,
      exportState: defaultExportState,
      settings:
        typeof window !== 'undefined'
          ? loadFromLocalStorage(STORAGE_KEYS.settings, defaultSettings)
          : defaultSettings,

      // Computed states
      get selectedLayerId() {
        return get().layers.selectedLayerId
      },

      get selectedLayer() {
        const { layers } = get()
        return layers.selectedLayerId
          ? layers.layers.find(
              (layer) => layer.id === layers.selectedLayerId
            ) || null
          : null
      },

      get canUndo() {
        const { history } = get()
        return canUndo(history.currentIndex)
      },

      get canRedo() {
        const { history } = get()
        return canRedo(history.currentIndex, history.steps.length)
      },

      setCanvasDimensions: (dimensions: CanvasDimensions) => {
        set((state) => ({
          canvas: {
            ...state.canvas,
            dimensions,
          },
        }))
      },

      setBackgroundImage: (imageUrl: string | null) => {
        set((state) => ({
          canvas: {
            ...state.canvas,
            backgroundImage: imageUrl,
          },
        }))
      },

      setZoom: (zoom: number) => {
        set((state) => ({
          canvas: {
            ...state.canvas,
            zoom,
          },
        }))
      },

      setPan: (pan: { x: number; y: number }) => {
        set((state) => ({
          canvas: {
            ...state.canvas,
            pan,
          },
        }))
      },

      setCanvas: (canvas: Partial<CanvasState>) => {
        set((state) => ({
          canvas: {
            ...state.canvas,
            ...canvas,
          },
        }))
      },

      // Layer actions
      addTextLayer: (layerData) => {
        const newLayer: TextLayer = {
          ...layerData,
          id: `text_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }

        set((state) => {
          const newLayers = [...state.layers.layers, newLayer]
          const newLayerOrder = [...state.layers.layerOrder, newLayer.id]

          const newState = {
            layers: {
              ...state.layers,
              layers: newLayers,
              layerOrder: newLayerOrder,
              selectedLayerId: newLayer.id,
            },
          }

          console.log(
            '🚀 ~ Store ~ new state:',
            JSON.stringify(newState, null, 2)
          )
          return newState
        })

        get().addHistoryStep('Added text layer')

        // Trigger immediate save for new layers
        setTimeout(() => {
          console.log('💾 [LAYER ACTION] Triggering save after adding layer')
          get().saveDesign()
        }, 100)
      },

      updateTextLayer: (id: string, updates: Partial<TextLayer>) => {
        console.log(
          '🚀 ~ Store ~ updateTextLayer called with id:',
          id,
          'updates:',
          JSON.stringify(updates, null, 2)
        )

        set((state) => {
          console.log(
            '🚀 ~ Store ~ updateTextLayer set callback, current layers:',
            state.layers.layers.length
          )
          const newState = {
            layers: {
              ...state.layers,
              layers: state.layers.layers.map((layer) =>
                layer.id === id
                  ? { ...layer, ...updates, updatedAt: Date.now() }
                  : layer
              ),
            },
          }
          console.log(
            '🚀 ~ Store ~ updateTextLayer new state:',
            JSON.stringify(newState, null, 2)
          )
          return newState
        })

        // Trigger immediate save for layer updates
        setTimeout(() => {
          console.log('💾 [LAYER ACTION] Triggering save after updating layer')
          get().saveDesign()
        }, 100)
      },

      removeTextLayer: (id: string) => {
        set((state) => ({
          layers: {
            ...state.layers,
            layers: state.layers.layers.filter((layer) => layer.id !== id),
            layerOrder: state.layers.layerOrder.filter(
              (layerId) => layerId !== id
            ),
            selectedLayerId:
              state.layers.selectedLayerId === id
                ? null
                : state.layers.selectedLayerId,
          },
        }))

        get().addHistoryStep('Removed text layer')

        // Trigger immediate save for layer removal
        setTimeout(() => {
          console.log('💾 [LAYER ACTION] Triggering save after removing layer')
          get().saveDesign()
        }, 100)
      },

      selectLayer: (id: string | null) => {
        set((state) => ({
          layers: {
            ...state.layers,
            selectedLayerId: id,
          },
        }))
      },

      setMultiSelect: (layerIds: string[]) => {
        set((state) => ({
          layers: {
            ...state.layers,
            multiSelect: layerIds,
          },
        }))
      },

      addToMultiSelect: (layerId: string) => {
        set((state) => ({
          layers: {
            ...state.layers,
            multiSelect: state.layers.multiSelect.includes(layerId)
              ? state.layers.multiSelect
              : [...state.layers.multiSelect, layerId],
          },
        }))
      },

      removeFromMultiSelect: (layerId: string) => {
        set((state) => ({
          layers: {
            ...state.layers,
            multiSelect: state.layers.multiSelect.filter(
              (id) => id !== layerId
            ),
          },
        }))
      },

      clearMultiSelect: () => {
        set((state) => ({
          layers: {
            ...state.layers,
            multiSelect: [],
          },
        }))
      },

      reorderLayers: (layerOrder: string[]) => {
        set((state) => ({
          layers: {
            ...state.layers,
            layerOrder,
          },
        }))

        get().addHistoryStep('Reordered layers')

        // Trigger immediate save for layer reordering
        setTimeout(() => {
          console.log(
            '💾 [LAYER ACTION] Triggering save after reordering layers'
          )
          get().saveDesign()
        }, 100)
      },

      duplicateLayer: (id: string) => {
        const { layers } = get()
        const originalLayer = layers.layers.find((layer) => layer.id === id)

        if (originalLayer) {
          const duplicatedLayer: TextLayer = {
            ...originalLayer,
            id: `text_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            position: {
              x: originalLayer.position.x + 20,
              y: originalLayer.position.y + 20,
            },
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }

          set((state) => {
            const newLayers = [...state.layers.layers, duplicatedLayer]
            const newLayerOrder = [
              ...state.layers.layerOrder,
              duplicatedLayer.id,
            ]

            return {
              layers: {
                ...state.layers,
                layers: newLayers,
                layerOrder: newLayerOrder,
                selectedLayerId: duplicatedLayer.id,
              },
            }
          })

          get().addHistoryStep('Duplicated layer')

          // Trigger immediate save for layer duplication
          setTimeout(() => {
            console.log(
              '💾 [LAYER ACTION] Triggering save after duplicating layer'
            )
            get().saveDesign()
          }, 100)
        }
      },

      lockLayer: (id: string, locked: boolean) => {
        get().updateTextLayer(id, { isLocked: locked })

        // Clear all selections when any layer gets locked
        get().setSelectedLayerId(null)
        get().setMultiSelect([])

        get().addHistoryStep(locked ? 'Locked layer' : 'Unlocked layer')

        // Trigger immediate save for layer lock/unlock
        setTimeout(() => {
          console.log(
            '💾 [LAYER ACTION] Triggering save after lock/unlock layer'
          )
          get().saveDesign()
        }, 100)
      },

      toggleLayerVisibility: (id: string) => {
        const { layers } = get()
        const layer = layers.layers.find((l) => l.id === id)
        if (layer) {
          get().updateTextLayer(id, { isVisible: !layer.isVisible })
          get().addHistoryStep(
            layer.isVisible ? 'Hidden layer' : 'Showed layer'
          )

          // Trigger immediate save for layer visibility toggle
          setTimeout(() => {
            console.log(
              '💾 [LAYER ACTION] Triggering save after visibility toggle'
            )
            get().saveDesign()
          }, 100)
        }
      },

      updateLayer: (id: string, updates: Partial<TextLayer>) => {
        get().updateTextLayer(id, updates)
      },

      removeLayer: (id: string) => {
        get().removeTextLayer(id)
      },

      setSelectedLayerId: (id: string | null) => {
        set((state) => ({
          layers: {
            ...state.layers,
            selectedLayerId: id,
          },
        }))
      },

      // History actions
      addHistoryStep: (description: string) => {
        const { layers } = get()
        const step = createHistoryStep(description, {
          layers: layers.layers,
          layerOrder: layers.layerOrder,
          selectedLayerId: layers.selectedLayerId,
        })

        set((state) => {
          const newSteps = [
            ...state.history.steps.slice(0, state.history.currentIndex + 1),
            step,
          ]

          // Limit history steps
          if (newSteps.length > state.history.maxSteps) {
            newSteps.shift()
          }

          return {
            history: {
              ...state.history,
              steps: newSteps,
              currentIndex: newSteps.length - 1,
            },
          }
        })
      },

      undo: () => {
        const { history } = get()
        if (canUndo(history.currentIndex)) {
          const step = history.steps[history.currentIndex - 1]
          if (step) {
            set((state) => ({
              layers: {
                ...state.layers,
                layers: step.state.layers,
                layerOrder: step.state.layerOrder,
                selectedLayerId: step.state.selectedLayerId,
              },
              history: {
                ...state.history,
                currentIndex: history.currentIndex - 1,
              },
            }))
          }
        }
      },

      redo: () => {
        const { history } = get()
        if (canRedo(history.currentIndex, history.steps.length)) {
          const step = history.steps[history.currentIndex + 1]
          if (step) {
            set((state) => ({
              layers: {
                ...state.layers,
                layers: step.state.layers,
                layerOrder: step.state.layerOrder,
                selectedLayerId: step.state.selectedLayerId,
              },
              history: {
                ...state.history,
                currentIndex: history.currentIndex + 1,
              },
            }))
          }
        }
      },

      clearHistory: () => {
        set((state) => ({
          history: {
            ...state.history,
            steps: [],
            currentIndex: -1,
          },
        }))
      },

      // Image upload actions
      setUploading: (uploading: boolean) => {
        set((state) => ({
          imageUpload: {
            ...state.imageUpload,
            isUploading: uploading,
            error: uploading ? null : state.imageUpload.error,
          },
        }))
      },

      setUploadError: (error: string | null) => {
        set((state) => ({
          imageUpload: {
            ...state.imageUpload,
            error,
          },
        }))
      },

      setUploadedImage: (imageUrl: string | null) => {
        set((state) => ({
          imageUpload: {
            ...state.imageUpload,
            uploadedImage: imageUrl,
          },
        }))
      },

      setOriginalDimensions: (dimensions: CanvasDimensions | null) => {
        set((state) => ({
          imageUpload: {
            ...state.imageUpload,
            originalDimensions: dimensions,
          },
        }))
      },

      setImageUploadState: (imageUpload: Partial<ImageUploadState>) => {
        set((state) => ({
          imageUpload: {
            ...state.imageUpload,
            ...imageUpload,
          },
        }))
      },

      // Export actions
      setExporting: (exporting: boolean) => {
        set((state) => ({
          exportState: {
            ...state.exportState,
            isExporting: exporting,
            error: exporting ? null : state.exportState.error,
          },
        }))
      },

      setExportProgress: (progress: number) => {
        set((state) => ({
          exportState: {
            ...state.exportState,
            progress,
          },
        }))
      },

      setExportError: (error: string | null) => {
        set((state) => ({
          exportState: {
            ...state.exportState,
            error,
          },
        }))
      },

      setExportState: (exportState: Partial<ExportState>) => {
        set((state) => ({
          exportState: {
            ...state.exportState,
            ...exportState,
          },
        }))
      },

      // Settings actions
      updateSettings: (settings: Partial<EditorSettings>) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...settings,
          },
        }))

        // Save settings to localStorage
        const newSettings = { ...get().settings, ...settings }
        saveToLocalStorage(STORAGE_KEYS.settings, newSettings)
      },

      resetSettings: () => {
        set({ settings: defaultSettings })
        saveToLocalStorage(STORAGE_KEYS.settings, defaultSettings)
      },

      // Persistence actions
      saveDesign: () => {
        const { layers, canvas, imageUpload } = get()
        const design = {
          layers: layers.layers,
          layerOrder: layers.layerOrder,
          canvasDimensions: canvas.dimensions,
          backgroundImage: imageUpload.uploadedImage, // This will be base64 data
          imageUploadState: {
            uploadedImage: imageUpload.uploadedImage,
            base64Data: imageUpload.base64Data,
            dimensions: imageUpload.dimensions,
            originalDimensions: imageUpload.originalDimensions,
          },
        }

        console.log('💾 [SAVE DESIGN] Saving design to localStorage:', {
          layersCount: layers.layers.length,
          layerOrder: layers.layerOrder,
          hasBackgroundImage: !!imageUpload.uploadedImage,
          design,
        })

        saveToLocalStorage(STORAGE_KEYS.design, design)
      },

      loadDesign: () => {
        const design = loadFromLocalStorage(
          STORAGE_KEYS.design,
          null
        ) as SavedDesign | null

        console.log('📂 [LOAD DESIGN] Loading design from localStorage:', {
          hasDesign: !!design,
          design,
        })

        if (design) {
          console.log('📂 [LOAD DESIGN] Restoring design:', {
            layersCount: design.layers?.length || 0,
            layerOrder: design.layerOrder,
            hasBackgroundImage: !!design.backgroundImage,
          })

          set((state) => ({
            layers: {
              ...state.layers,
              layers: design.layers || [],
              layerOrder: design.layerOrder || [],
              selectedLayerId: null,
            },
            canvas: {
              ...state.canvas,
              dimensions: design.canvasDimensions || state.canvas.dimensions,
            },
            imageUpload: {
              ...state.imageUpload,
              uploadedImage: design.backgroundImage || null,
              ...(design.imageUploadState?.base64Data && {
                base64Data: design.imageUploadState.base64Data,
              }),
              ...(design.imageUploadState?.dimensions && {
                dimensions: design.imageUploadState.dimensions,
              }),
              ...(design.imageUploadState?.originalDimensions && {
                originalDimensions: design.imageUploadState.originalDimensions,
              }),
            },
          }))
        }
      },

      clearDesign: () => {
        set({
          layers: defaultLayerState,
          canvas: defaultCanvasState,
          imageUpload: defaultImageUploadState,
          history: defaultHistoryState,
          exportState: defaultExportState,
        })

        // Clear from localStorage
        saveToLocalStorage(STORAGE_KEYS.design, null)
      },

      // Utility actions
      reset: () => {
        set({
          canvas: defaultCanvasState,
          layers: defaultLayerState,
          history: defaultHistoryState,
          imageUpload: defaultImageUploadState,
          exportState: defaultExportState,
        })
      },
    })),
    {
      name: 'adomate-image-composer-store',
      enabled: process.env.NODE_ENV === 'development',
    }
  )
)

// Auto-save subscription - removed to avoid conflicts with useAutoSave hook
// The useAutoSave hook handles all auto-saving functionality
