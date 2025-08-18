import { APP_CONFIG } from '@/shared/constants'
import { CanvasDimensions, HistoryStep, TextLayer } from '@/types'

// Canvas utilities
export const calculateAspectRatio = (width: number, height: number): number => {
  return width / height
}

export const calculateCanvasDimensions = (
  imageWidth: number,
  imageHeight: number,
  maxWidth: number = 800,
  maxHeight: number = 600
): CanvasDimensions => {
  const aspectRatio = calculateAspectRatio(imageWidth, imageHeight)

  let width = imageWidth
  let height = imageHeight

  if (width > maxWidth) {
    width = maxWidth
    height = width / aspectRatio
  }

  if (height > maxHeight) {
    height = maxHeight
    width = height * aspectRatio
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
    aspectRatio,
  }
}

export const snapToGrid = (
  value: number,
  gridSize: number = APP_CONFIG.gridSize
): number => {
  return Math.round(value / gridSize) * gridSize
}

export const snapToCenter = (
  value: number,
  containerSize: number,
  threshold: number = APP_CONFIG.snapThreshold
): number => {
  const center = containerSize / 2
  const distance = Math.abs(value - center)

  if (distance <= threshold) {
    return center
  }

  return value
}

// Text utilities
export const generateTextId = (): string => {
  return `text_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const createDefaultTextLayer = (
  text: string = 'Double click to edit',
  position: { x: number; y: number } = { x: 100, y: 100 }
): TextLayer => {
  return {
    id: generateTextId(),
    type: 'text',
    text,
    fontFamily: APP_CONFIG.defaultFontFamily,
    fontSize: APP_CONFIG.defaultFontSize,
    fontWeight: 400,
    color: APP_CONFIG.defaultColor,
    opacity: 1,
    alignment: 'left',
    position,
    dimensions: { width: 0, height: 0 }, // Will be calculated by Fabric.js
    rotation: 0,
    lineHeight: 1.2,
    letterSpacing: 0,
    isLocked: false,
    isVisible: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

export const validateTextLayer = (layer: Partial<TextLayer>): boolean => {
  return !!(
    layer.id &&
    layer.text !== undefined &&
    layer.fontFamily &&
    layer.fontSize &&
    layer.color &&
    layer.position
  )
}

// Color utilities
export const hexToRgba = (hex: string, alpha: number = 1): string => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export const rgbaToHex = (rgba: string): string => {
  const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (!match) return '#000000'

  const r = parseInt(match[1]!)
  const g = parseInt(match[2]!)
  const b = parseInt(match[3]!)

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

export const isValidHexColor = (color: string): boolean => {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)
}

// File utilities
export const validateImageFile = (
  file: File
): { isValid: boolean; error?: string } => {
  if (file.size > APP_CONFIG.maxFileSize) {
    return { isValid: false, error: 'File size exceeds the maximum limit' }
  }

  const supportedFormats = ['image/png', 'image/jpeg', 'image/jpg']
  if (!supportedFormats.includes(file.type)) {
    return {
      isValid: false,
      error: 'Unsupported file format. Please use PNG, JPEG, or JPG.',
    }
  }

  return { isValid: true }
}

export const getImageDimensions = (
  file: File
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: img.width, height: img.height })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }

    img.src = url
  })
}

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const result = reader.result as string
      resolve(result)
    }

    reader.onerror = () => {
      reject(new Error('Failed to convert file to base64'))
    }

    reader.readAsDataURL(file)
  })
}

export const getImageDimensionsFromBase64 = (
  base64Data: string
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      resolve({ width: img.width, height: img.height })
    }

    img.onerror = () => {
      reject(new Error('Failed to load image from base64'))
    }

    img.src = base64Data
  })
}

// History utilities
export const createHistoryStep = (
  description: string,
  state: {
    layers: TextLayer[]
    layerOrder: string[]
    selectedLayerId: string | null
  }
): HistoryStep => {
  return {
    id: `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    description,
    state: {
      layers: state.layers.map((layer) => ({ ...layer })),
      layerOrder: [...state.layerOrder],
      selectedLayerId: state.selectedLayerId,
    },
  }
}

export const canUndo = (currentIndex: number): boolean => {
  return currentIndex > 0
}

export const canRedo = (currentIndex: number, totalSteps: number): boolean => {
  return currentIndex < totalSteps - 1
}

// Performance utilities
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout

  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// Storage utilities
export const saveToLocalStorage = (key: string, data: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error('Failed to save to localStorage:', error)
  }
}

export const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    if (typeof window === 'undefined') {
      return defaultValue
    }
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('Failed to load from localStorage:', error)
    return defaultValue
  }
}

export const clearLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error('Failed to clear localStorage:', error)
  }
}

// Math utilities
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max)
}

export const roundToDecimals = (
  value: number,
  decimals: number = 2
): number => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals)
}

export const calculateDistance = (
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number => {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2))
}

// String utilities
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}

export const capitalizeFirst = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Date utilities
export const formatTimestamp = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString()
}

export const getRelativeTime = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  return `${seconds} second${seconds > 1 ? 's' : ''} ago`
}
