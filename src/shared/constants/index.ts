// Application configuration
export const APP_CONFIG = {
  name: 'Adomate Image Text Composer',
  version: '1.0.0',
  maxHistorySteps: 50,
  autosaveInterval: 30000, // 30 seconds
  maxFileSize: 10 * 1024 * 1024, // 10MB
  supportedFormats: ['image/png', 'image/jpeg', 'image/jpg'],
  defaultCanvasSize: {
    width: 800,
    height: 600,
  },
  defaultFontFamily: 'Inter',
  defaultFontSize: 24,
  defaultColor: '#000000',
  gridSize: 10,
  snapThreshold: 5,
} as const

// Canvas configuration
export const CANVAS_CONFIG = {
  minZoom: 0.1,
  maxZoom: 5,
  zoomStep: 0.1,
  panStep: 10,
  selectionColor: '#2196F3',
  selectionBorderColor: '#1976D2',
  selectionBorderWidth: 2,
  gridColor: '#E0E0E0',
  gridOpacity: 0.5,
  gridSize: 10,
  snapThreshold: 5,
} as const

// Text configuration
export const TEXT_CONFIG = {
  minFontSize: 8,
  maxFontSize: 200,
  fontSizeStep: 1,
  minOpacity: 0,
  maxOpacity: 1,
  opacityStep: 0.1,
  minLineHeight: 0.5,
  maxLineHeight: 3,
  lineHeightStep: 0.1,
  minLetterSpacing: -5,
  maxLetterSpacing: 20,
  letterSpacingStep: 0.5,
  fontWeightOptions: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  alignmentOptions: ['left', 'center', 'right'] as const,
} as const

// Color palette
export const COLOR_PALETTE = {
  primary: [
    '#000000',
    '#FFFFFF',
    '#FF0000',
    '#00FF00',
    '#0000FF',
    '#FFFF00',
    '#FF00FF',
    '#00FFFF',
    '#FFA500',
    '#800080',
  ],
  grayscale: [
    '#000000',
    '#1A1A1A',
    '#333333',
    '#4D4D4D',
    '#666666',
    '#808080',
    '#999999',
    '#B3B3B3',
    '#CCCCCC',
    '#E6E6E6',
    '#FFFFFF',
  ],
  brand: [
    '#2196F3',
    '#1976D2',
    '#0D47A1',
    '#42A5F5',
    '#90CAF9',
    '#E3F2FD',
    '#FF5722',
    '#E64A19',
    '#BF360C',
    '#FF8A65',
  ],
} as const

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Y',
  delete: 'Delete',
  duplicate: 'Ctrl+D',
  selectAll: 'Ctrl+A',
  deselect: 'Escape',
  save: 'Ctrl+S',
  export: 'Ctrl+E',
  zoomIn: 'Ctrl+Plus',
  zoomOut: 'Ctrl+Minus',
  resetZoom: 'Ctrl+0',
  toggleGrid: 'Ctrl+G',
  toggleRulers: 'Ctrl+R',
} as const

// Google Fonts API
export const GOOGLE_FONTS_API = {
  baseUrl: 'https://www.googleapis.com/webfonts/v1/webfonts',
  key: process.env.NEXT_PUBLIC_GOOGLE_FONTS_API_KEY || '',
  sort: 'popularity',
  maxResults: 100,
} as const

// Local storage keys
export const STORAGE_KEYS = {
  design: 'adomate_design',
  settings: 'adomate_settings',
  history: 'adomate_history',
  fonts: 'adomate_fonts',
  recentColors: 'adomate_recent_colors',
} as const

// Error messages
export const ERROR_MESSAGES = {
  fileTooLarge: 'File size exceeds the maximum limit of 10MB',
  unsupportedFormat: 'Only PNG files are supported',
  uploadFailed: 'Failed to upload image. Please try again.',
  saveFailed: 'Failed to save design. Please try again.',
  exportFailed: 'Failed to export image. Please try again.',
  fontLoadFailed: 'Failed to load fonts. Please check your connection.',
  canvasInitFailed: 'Failed to initialize canvas. Please refresh the page.',
} as const

// Success messages
export const SUCCESS_MESSAGES = {
  imageUploaded: 'Image uploaded successfully',
  designSaved: 'Design saved successfully',
  designExported: 'Design exported successfully',
  fontLoaded: 'Fonts loaded successfully',
} as const

// Performance thresholds
export const PERFORMANCE_THRESHOLDS = {
  maxCanvasObjects: 100,
  maxHistorySteps: 50,
  renderTimeout: 100, // ms
  autosaveTimeout: 30000, // ms
} as const

// Animation durations
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 250,
  slow: 350,
  verySlow: 500,
} as const

// Breakpoints
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const
