import { Canvas, Object } from 'fabric'

// Global application types
export interface AppConfig {
  maxHistorySteps: number
  autosaveInterval: number
  maxFileSize: number
  supportedFormats: string[]
  defaultCanvasSize: {
    width: number
    height: number
  }
}

// Canvas and rendering types
export interface CanvasDimensions {
  width: number
  height: number
  aspectRatio: number
}

export interface CanvasState {
  fabricCanvas: Canvas | null
  dimensions: CanvasDimensions
  backgroundImage: string | null
  zoom: number
  pan: { x: number; y: number }
  backgroundColor: string
  viewportTransform: number[]
  snapToGrid: boolean
  snapToCenter: boolean
  showGrid: boolean
}

// Text layer types
export interface TextLayer {
  id: string
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  color: string
  opacity: number
  alignment: 'left' | 'center' | 'right'
  position: { x: number; y: number }
  dimensions: { width: number; height: number }
  rotation: number
  lineHeight: number
  letterSpacing: number
  textShadow?: TextShadow
  isLocked: boolean
  isVisible: boolean
  fabricObject?: Text
  createdAt: number
  updatedAt: number
}

export interface TextShadow {
  color: string
  blur: number
  offsetX: number
  offsetY: number
}

// Layer management types
export interface LayerState {
  layers: TextLayer[]
  selectedLayerId: string | null
  layerOrder: string[]
  multiSelect: string[]
}

// History management types
export interface HistoryStep {
  id: string
  timestamp: number
  description: string
  state: {
    layers: TextLayer[]
    layerOrder: string[]
    selectedLayerId: string | null
  }
}

export interface HistoryState {
  steps: HistoryStep[]
  currentIndex: number
  maxSteps: number
}

// Image upload types
export interface ImageUploadState {
  isUploading: boolean
  error: string | null
  uploadedImage: string | null // This will now store base64 data
  originalDimensions: CanvasDimensions | null
  progress: number
  dimensions?: CanvasDimensions
  base64Data?: string // Store the actual base64 data for persistence
}

// Export types
export interface ExportOptions {
  format: 'png'
  quality: number
  scale: number
  backgroundColor: string
  includeBackground: boolean
  filename: string
}

export interface ExportState {
  isOpen: boolean
  isExporting: boolean
  progress: number
  error: string | null
}

// Persistence types
export interface SavedDesign {
  id: string
  name: string
  thumbnail: string
  data: {
    layers: TextLayer[]
    layerOrder: string[]
    canvasDimensions: CanvasDimensions
    backgroundImage: string | null
  }
  createdAt: number
  updatedAt: number
}

// Settings types
export interface EditorSettings {
  snapToGrid: boolean
  gridSize: number
  showGrid: boolean
  showRulers: boolean
  autoSave: boolean
  autoSaveInterval: number
  defaultFontFamily: string
  defaultFontSize: number
  defaultColor: string
}

// Event types
export interface CanvasEvent {
  type:
    | 'object:added'
    | 'object:modified'
    | 'object:removed'
    | 'selection:created'
    | 'selection:cleared'
  target?: Object
  selected?: Object[]
}

// Tool types
export interface Tool {
  id: string
  name: string
  icon: string
  shortcut?: string
  isActive: boolean
  category: 'text' | 'transform' | 'view' | 'export'
}

// Font types
export interface GoogleFont {
  family: string
  variants: string[]
  category: string
  subsets: string[]
  version: string
  lastModified: string
  files: Record<string, string>
}

// API response types
export interface GoogleFontsResponse {
  kind: string
  items: GoogleFont[]
}

// Error types
export interface AppError {
  code: string
  message: string
  details?: unknown
  timestamp: number
}

// Performance types
export interface PerformanceMetrics {
  renderTime: number
  memoryUsage: number
  canvasObjects: number
  lastUpdate: number
}
