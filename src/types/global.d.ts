import { Canvas, Image, Point, Shadow, Text } from 'fabric'

declare global {
  interface Window {
    fabric: {
      Canvas: typeof Canvas
      Image: typeof Image
      Text: typeof Text
      Shadow: typeof Shadow
      Point: typeof Point
    }
  }
}

export {}
