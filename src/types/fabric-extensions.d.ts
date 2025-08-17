import { FabricObject } from 'fabric'

// Extend Fabric.js types with our custom properties
declare module 'fabric' {
  interface FabricObject {
    data?: {
      layerId?: string
      [key: string]: any
    }
  }

  interface Canvas {
    setBackgroundImage(image: any, callback?: () => void): void
    setBackgroundColor(color: string): void
  }

  interface FabricText {
    data?: {
      layerId?: string
      [key: string]: any
    }
  }
}

// Custom event types for better type safety
export interface CanvasSelectionEvent {
  selected?: FabricObject[]
  deselected?: FabricObject[]
}

export interface CanvasModificationEvent {
  target: FabricObject
  transform?: any
}

export interface CanvasKeyboardEvent {
  key: string
  shiftKey: boolean
  ctrlKey: boolean
  preventDefault(): void
}
