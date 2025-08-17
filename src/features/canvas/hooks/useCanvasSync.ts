import { useAppStore } from '@/lib/store'
import type { TextLayer } from '@/types'
import { Canvas, IText, Shadow } from 'fabric'
import { useCallback } from 'react'
import { useCanvasScaling } from './useCanvasScaling'
import { useCanvasTransformState } from './useCanvasTransformState'

interface FabricObjectWithData {
  data?: { layerId?: string }
  left?: number
  top?: number
  angle?: number
  scaleX?: number
  scaleY?: number
  fontSize?: number
  fontFamily?: string
  fontWeight?: number
  fill?: string
  opacity?: number
  textAlign?: string
  lineHeight?: number
  charSpacing?: number
  width?: number
  height?: number
  text?: string
  type?: string
  visible?: boolean
  set?: (properties: Record<string, unknown>) => void
}

export const useCanvasSync = (
  fabricCanvasRef: React.MutableRefObject<Canvas | null>
) => {
  const { layers, updateLayer } = useAppStore()
  const { getEffectiveFontSize } = useCanvasTransformState()
  const { isScaling, isRecentlyModified } = useCanvasScaling()

  const syncLayersToCanvas = useCallback(() => {
    if (!fabricCanvasRef.current) {
      return
    }

    // Don't sync during scaling operations
    if (isScaling()) {
      return
    }

    const fabricCanvas = fabricCanvasRef.current

    // Check if objects are actively being scaled (prevent sync during scaling)
    const isCurrentlyScaling = isScaling()

    if (isCurrentlyScaling) {
      console.log(
        `🔧 [SYNC DEBUG] Skipping sync - objects are actively being scaled (isScaling: ${isCurrentlyScaling})`
      )
      return
    }

    // Log scaling state for debugging
    const activeObjects = fabricCanvas.getObjects()
    const objectsWithScaling = activeObjects.filter(
      (obj: any) => obj.data?.layerId && (obj.scaleX !== 1 || obj.scaleY !== 1)
    )
    if (objectsWithScaling.length > 0) {
      console.log(
        `🔧 [SYNC DEBUG] Objects with scaling applied:`,
        objectsWithScaling.map((obj: any) => ({
          layerId: obj.data?.layerId,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          isLocked: layers.layers.find((l) => l.id === obj.data?.layerId)
            ?.isLocked,
        }))
      )
    }

    // Check if we need to sync visibility or lock changes (always allow these)
    const hasVisibilityOrLockChanges = layers.layers.some((layer) => {
      const existingObject = fabricCanvas
        .getObjects()
        .find(
          (obj) => (obj as FabricObjectWithData).data?.layerId === layer.id
        ) as FabricObjectWithData
      if (!existingObject) return false

      const visibilityChanged = existingObject.visible !== layer.isVisible
      const lockChanged =
        (existingObject as any).selectable ===
        (layer.isLocked || !layer.isVisible)

      if (visibilityChanged || lockChanged) {
        console.log(`🔧 [LOCK DEBUG] Changes detected for layer ${layer.id}:`, {
          visibilityChanged,
          lockChanged,
          objectVisible: existingObject.visible,
          layerVisible: layer.isVisible,
          objectSelectable: (existingObject as any).selectable,
          layerLocked: layer.isLocked,
        })
      }

      return visibilityChanged || lockChanged
    })

    if (hasVisibilityOrLockChanges) {
      console.log(
        `🔧 [SYNC DEBUG] Visibility or lock changes detected - allowing sync even with active object`
      )
    }

    // Additional protection: check if we're in the middle of a modification
    const activeObject = fabricCanvas.getActiveObject()
    if (activeObject && !hasVisibilityOrLockChanges) {
      // For single objects, give more time for the modification to complete
      // But always allow visibility changes
      console.log(
        `🔧 [SYNC DEBUG] Skipping sync - single object is active (no visibility changes)`
      )
      return
    }

    const textLayers = layers.layers.filter(
      (layer) => layer.type === 'text'
    ) as TextLayer[]

    // Smart sync: Update existing objects or create new ones
    textLayers.forEach((layer) => {
      // Don't skip hidden layers - we need to sync them to make them invisible

      // Find existing object for this layer
      const existingObject = fabricCanvas
        .getObjects()
        .find(
          (obj) => (obj as FabricObjectWithData).data?.layerId === layer.id
        ) as FabricObjectWithData

      if (existingObject) {
        // Skip recently modified objects to prevent overriding their changes
        if (isRecentlyModified(layer.id)) {
          console.log(
            `🔧 [SYNC DEBUG] Skipping recently modified object:`,
            layer.id
          )
          return
        }

        // Calculate effective font size considering current scaling
        const effectiveFontSize = getEffectiveFontSize(
          existingObject,
          layer.fontSize
        )

        console.log(`🔧 [SYNC DEBUG] Syncing object:`, {
          layerId: layer.id,
          isVisible: layer.isVisible,
          originalScaleX: existingObject.scaleX,
          originalScaleY: existingObject.scaleY,
          originalFontSize: (existingObject as any).fontSize,
          effectiveFontSize,
          originalLeft: existingObject.left,
          originalTop: existingObject.top,
          originalAngle: existingObject.angle,
        })

        // Store current transform state before updating
        const currentTransform = {
          left: existingObject.left,
          top: existingObject.top,
          angle: existingObject.angle || 0,
          scaleX: existingObject.scaleX || 1,
          scaleY: existingObject.scaleY || 1,
        }

        // Update existing object properties with restored state
        if (existingObject.set) {
          const lockProperties = {
            selectable: !layer.isLocked && layer.isVisible,
            evented: !layer.isLocked && layer.isVisible,
            hasControls: !layer.isLocked && layer.isVisible,
            hasBorders: !layer.isLocked && layer.isVisible,
            lockMovementX: layer.isLocked,
            lockMovementY: layer.isLocked,
            lockRotation: layer.isLocked,
            lockScalingX: layer.isLocked,
            lockScalingY: layer.isLocked,
          }

          console.log(
            `🔧 [LOCK DEBUG] Applying lock properties for layer ${layer.id}:`,
            {
              isLocked: layer.isLocked,
              isVisible: layer.isVisible,
              lockProperties,
            }
          )

          existingObject.set({
            text: layer.text,
            fontSize: effectiveFontSize,
            fontFamily: layer.fontFamily,
            fontWeight: layer.fontWeight,
            fill: layer.color,
            opacity: layer.opacity,
            textAlign: layer.alignment,
            lineHeight: layer.lineHeight,
            charSpacing: layer.letterSpacing,
            visible: layer.isVisible,
            ...lockProperties,
          })
        }

        // If the layer is hidden or locked and it's currently selected, deselect it
        if (!layer.isVisible || layer.isLocked) {
          const activeObject = fabricCanvas.getActiveObject()
          if (activeObject) {
            console.log(
              `🔧 [SYNC DEBUG] Handling selection for ${!layer.isVisible ? 'hidden' : 'locked'} layer:`,
              {
                layerId: layer.id,
                activeObjectType: activeObject.type,
                activeObjectLayerId: activeObject.data?.layerId,
                isLocked: layer.isLocked,
                isVisible: layer.isVisible,
              }
            )

            if (activeObject.type === 'activeSelection') {
              // Handle multi-selection - remove the hidden object from selection
              const activeSelection = activeObject as any
              const objects = activeSelection.getObjects()
              const hiddenObject = objects.find(
                (obj: any) => obj.data?.layerId === layer.id
              )

              if (hiddenObject) {
                console.log(
                  `🔧 [SYNC DEBUG] Removing ${!layer.isVisible ? 'hidden' : 'locked'} object from multi-selection`
                )
                activeSelection.remove(hiddenObject)
                if (activeSelection.getObjects().length === 0) {
                  // If no objects left in selection, clear it
                  fabricCanvas.discardActiveObject()
                } else {
                  // Update the selection
                  fabricCanvas.setActiveObject(activeSelection)
                }
                fabricCanvas.renderAll()
              }
            } else if (activeObject.data?.layerId === layer.id) {
              // Handle single selection
              console.log(
                `🔧 [SYNC DEBUG] Clearing single selection for ${!layer.isVisible ? 'hidden' : 'locked'} layer`
              )
              fabricCanvas.discardActiveObject()
              fabricCanvas.renderAll()
            }
          }
        }

        // Restore current transform state to prevent position/scale reset
        if (existingObject.set) {
          existingObject.set({
            left: currentTransform.left,
            top: currentTransform.top,
            angle: currentTransform.angle,
            scaleX: currentTransform.scaleX,
            scaleY: currentTransform.scaleY,
            visible: layer.isVisible, // Ensure visibility is maintained after transform restore
          })
        }

        console.log(`🔧 [SYNC DEBUG] After sync:`, {
          layerId: layer.id,
          isVisible: layer.isVisible,
          objectVisible: existingObject.visible,
          scaleX: existingObject.scaleX,
          scaleY: existingObject.scaleY,
          fontSize: (existingObject as any).fontSize,
          left: existingObject.left,
          top: existingObject.top,
          angle: existingObject.angle,
        })

        if (existingObject.set) {
          existingObject.set({
            originX: 'left',
            originY: 'top',
            data: { layerId: layer.id }, // Preserve the layerId
          })
        }

        // Force canvas to render the changes
        fabricCanvas.renderAll()

        // Additional render to ensure visibility changes are applied
        setTimeout(() => {
          // Explicitly update visibility again to ensure it's applied
          if (existingObject.set) {
            existingObject.set({ visible: layer.isVisible })
          }
          fabricCanvas.renderAll()
        }, 10) // Small delay to ensure visibility changes are applied
      } else {
        // Create new object
        console.log(`🔧 [SYNC DEBUG] Creating new object for layer:`, {
          layerId: layer.id,
          isVisible: layer.isVisible,
          text: layer.text,
        })

        // Ensure positive coordinates relative to canvas top-left
        const adjustedLeft = Math.max(0, layer.position.x)
        const adjustedTop = Math.max(0, layer.position.y)

        const textObject = new IText(layer.text, {
          left: adjustedLeft,
          top: adjustedTop,
          width: layer.dimensions.width,
          height: layer.dimensions.height,
          fontSize: layer.fontSize,
          fontFamily: layer.fontFamily,
          fontWeight: layer.fontWeight,
          fill: layer.color,
          opacity: layer.opacity,
          textAlign: layer.alignment,
          lineHeight: layer.lineHeight,
          charSpacing: layer.letterSpacing,
          angle: layer.rotation,
          visible: layer.isVisible, // Handle visibility
          selectable: !layer.isLocked && layer.isVisible, // Disable selection for hidden layers
          evented: !layer.isLocked && layer.isVisible, // Disable events for hidden layers
          hasControls: !layer.isLocked && layer.isVisible, // Hide controls for hidden layers
          hasBorders: !layer.isLocked && layer.isVisible, // Hide borders for hidden layers
          lockMovementX: layer.isLocked,
          lockMovementY: layer.isLocked,
          lockRotation: layer.isLocked,
          lockScalingX: layer.isLocked,
          lockScalingY: layer.isLocked,
          editingBorderColor: '#0096fd',
          cursorColor: '#0096fd',
          cursorWidth: 2,
          scaleX: 1,
          scaleY: 1,
          originX: 'left',
          originY: 'top',
          data: { layerId: layer.id },
        })

        // Add text shadow if configured
        if (layer.textShadow) {
          textObject.set({
            shadow: new Shadow({
              color: layer.textShadow.color,
              blur: layer.textShadow.blur,
              offsetX: layer.textShadow.offsetX,
              offsetY: layer.textShadow.offsetY,
            }),
          })
        }

        fabricCanvas.add(textObject)

        // Update layer dimensions with actual text object dimensions
        const actualWidth = textObject.width || 0
        const actualHeight = textObject.height || 0

        if (actualWidth > 0 && actualHeight > 0) {
          updateLayer(layer.id, {
            dimensions: {
              width: actualWidth,
              height: actualHeight,
            },
          })
        }

        console.log(`🔧 [SYNC DEBUG] Added object to canvas:`, {
          layerId: layer.id,
          isVisible: layer.isVisible,
          objectVisible: textObject.visible,
          dimensions: { width: actualWidth, height: actualHeight },
        })

        // If the new object is hidden or locked, make sure it's not selected
        if (!layer.isVisible || layer.isLocked) {
          const activeObject = fabricCanvas.getActiveObject()
          if (activeObject && activeObject.data?.layerId === layer.id) {
            console.log(
              `🔧 [SYNC DEBUG] Clearing selection for newly created ${!layer.isVisible ? 'hidden' : 'locked'} object`
            )
            fabricCanvas.discardActiveObject()
            fabricCanvas.renderAll()
          }
        }
      }
    })

    // Remove objects that no longer exist in layers
    const layerIds = textLayers.map((layer) => layer.id)
    const objectsToRemove = fabricCanvas
      .getObjects()
      .filter(
        (obj: any) => obj.data?.layerId && !layerIds.includes(obj.data.layerId)
      )

    objectsToRemove.forEach((obj: any) => {
      fabricCanvas.remove(obj)
    })

    fabricCanvas.renderAll()
  }, [layers, getEffectiveFontSize, isScaling, isRecentlyModified])

  return {
    syncLayersToCanvas,
  }
}
