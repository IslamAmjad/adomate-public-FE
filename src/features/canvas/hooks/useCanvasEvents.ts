import { useAppStore } from '@/lib/store'
import type { CanvasSelectionEvent } from '@/types/fabric-extensions'
import { Canvas, IText, Point } from 'fabric'
import { useCallback, useRef } from 'react'
import { useCanvasScaling } from './useCanvasScaling'
import { useCanvasSnapping } from './useCanvasSnapping'
import { useCanvasTransformState } from './useCanvasTransformState'

interface TextObject extends IText {
  data?: { layerId: string }
  _preEditState?: {
    left: number
    top: number
    angle: number
    scaleX: number
    scaleY: number
    fontSize: number
    fontFamily: string
    fontWeight: number
    fill: string
    opacity: number
    textAlign: string
    lineHeight: number
    charSpacing: number
  }
}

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
  isEditing?: boolean
  enterEditing?: () => void
  selectAll?: () => void
  set?: (properties: Record<string, unknown>) => void
  getCenterPoint?: () => Point
  setPositionByOrigin?: (point: Point, originX: string, originY: string) => void
}

export const useCanvasEvents = (
  fabricCanvasRef: React.MutableRefObject<Canvas | null>
) => {
  const {
    canvas,
    layers,
    setSelectedLayerId,
    setMultiSelect,
    updateLayer,
    addHistoryStep,
    removeLayer,
  } = useAppStore()
  const { storeTransformState, debugRotationScaling } =
    useCanvasTransformState()
  const { setScalingFlag, markAsRecentlyModified } = useCanvasScaling()
  const { applySnapping } = useCanvasSnapping()
  const multiSelectionHistoryTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const preEditSelectionRef = useRef<any>(null)

  const setupTextEditingEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const fabricCanvas = fabricCanvasRef.current

    // Add event handlers for text editing
    fabricCanvas.on('mouse:dblclick', (options) => {
      const target = options.target as FabricObjectWithData
      if (target && target.type === 'i-text') {
        const textObject = target as TextObject
        // IText automatically handles editing on double-click
        if (
          !textObject.isEditing &&
          textObject.enterEditing &&
          textObject.selectAll
        ) {
          textObject.enterEditing()
          textObject.selectAll()
        }
      }
    })

    // Handle text editing completion
    fabricCanvas.on('text:changed', (options) => {
      const target = options.target as FabricObjectWithData
      if (target && target.data?.layerId) {
        const layerId = target.data.layerId
        const newText = target.text || ''
        updateLayer(layerId, { text: newText })
      }
    })

    // Handle text editing start
    fabricCanvas.on('text:editing:entered', (options) => {
      // Store the current state of all selected objects before editing starts
      const activeSelection = fabricCanvas.getActiveObject()
      if (activeSelection && activeSelection.type === 'activeselection') {
        const activeObjects = (activeSelection as any).getObjects()

        // Store the current visual state of all selected objects
        activeObjects.forEach((obj: any) => {
          if (obj.data?.layerId) {
            // Debug rotation/scaling before storing
            debugRotationScaling(obj, 'Before storing pre-edit state')

            // Store current properties in the object itself for later restoration
            obj._preEditState = {
              left: obj.left,
              top: obj.top,
              angle: obj.angle,
              scaleX: obj.scaleX,
              scaleY: obj.scaleY,
              fontSize: obj.fontSize,
              fontFamily: obj.fontFamily,
              fontWeight: obj.fontWeight,
              fill: obj.fill,
              opacity: obj.opacity,
              textAlign: obj.textAlign,
              lineHeight: obj.lineHeight,
              charSpacing: obj.charSpacing,
              visible: obj.visible, // Preserve visibility state
            }
          }
        })

        // Also store the active selection state globally
        preEditSelectionRef.current = {
          objects: activeObjects.map((obj: any) => ({
            layerId: obj.data?.layerId,
            preEditState: obj._preEditState,
          })),
          selectionState: {
            left: activeSelection.left,
            top: activeSelection.top,
            width: activeSelection.width,
            height: activeSelection.height,
            angle: activeSelection.angle,
            scaleX: activeSelection.scaleX,
            scaleY: activeSelection.scaleY,
          },
        }
      }
    })

    // Handle text editing exit
    fabricCanvas.on('text:editing:exited', (options) => {
      const target = options.target as FabricObjectWithData
      if (target && target.data?.layerId) {
        const layerId = target.data.layerId
        const finalText = target.text || ''
        updateLayer(layerId, { text: finalText })

        // Restore all objects from the stored pre-edit selection
        if (preEditSelectionRef.current) {
          console.log(
            '🔧 [DEBUG] Restoring from pre-edit selection:',
            preEditSelectionRef.current
          )

          preEditSelectionRef.current.objects.forEach((item: any) => {
            if (item.layerId !== layerId) {
              // Don't restore the edited object
              const obj = fabricCanvas
                .getObjects()
                .find((o: any) => o.data?.layerId === item.layerId)
              if (obj && item.preEditState) {
                console.log(
                  `🔧 [DEBUG] Found object to restore: ${item.layerId}`
                )
                // Debug rotation/scaling before restoration
                debugRotationScaling(obj, `Before restoring ${item.layerId}`)

                // Restore the pre-edit state
                obj.set(item.preEditState)

                // Debug rotation/scaling after restoration
                debugRotationScaling(obj, `After restoring ${item.layerId}`)

                // Update the store with the restored properties
                const layer = layers.layers.find((l) => l.id === item.layerId)
                if (layer) {
                  const restoredState = item.preEditState
                  const updatedLayer: any = {
                    position: {
                      x: restoredState.left || layer.position.x,
                      y: restoredState.top || layer.position.y,
                    },
                    rotation: restoredState.angle || layer.rotation,
                    fontSize: restoredState.fontSize || layer.fontSize,
                    fontFamily: restoredState.fontFamily || layer.fontFamily,
                    fontWeight: restoredState.fontWeight || layer.fontWeight,
                    color: restoredState.fill || layer.color,
                    opacity: restoredState.opacity || layer.opacity,
                    alignment: restoredState.textAlign || layer.alignment,
                    lineHeight: restoredState.lineHeight || layer.lineHeight,
                    letterSpacing:
                      restoredState.charSpacing || layer.letterSpacing,
                    isVisible:
                      restoredState.visible !== undefined
                        ? restoredState.visible
                        : layer.isVisible, // Preserve visibility
                  }
                  updateLayer(item.layerId, updatedLayer)
                }
              }
            }
          })

          // Restore the multi-selection if we had one
          if (preEditSelectionRef.current.objects.length > 1) {
            // Find all the objects that were in the original selection
            const objectsToSelect = fabricCanvas
              .getObjects()
              .filter((obj: any) =>
                preEditSelectionRef.current.objects.some(
                  (item: any) => item.layerId === obj.data?.layerId
                )
              )

            if (objectsToSelect.length > 1) {
              // Create a new active selection
              const newSelection = new (fabricCanvas as any).ActiveSelection(
                objectsToSelect,
                {
                  canvas: fabricCanvas,
                }
              )

              // Restore the selection's transform properties
              if (preEditSelectionRef.current.selectionState) {
                const state = preEditSelectionRef.current.selectionState
                newSelection.set({
                  left: state.left,
                  top: state.top,
                  width: state.width,
                  height: state.height,
                  angle: state.angle,
                  scaleX: state.scaleX,
                  scaleY: state.scaleY,
                })
              }

              fabricCanvas.setActiveObject(newSelection)
              fabricCanvas.requestRenderAll()
            }
          }

          // Clean up
          preEditSelectionRef.current = null
          fabricCanvas.renderAll()
        }
      }
    })
  }, [fabricCanvasRef, updateLayer, debugRotationScaling, layers])

  const setupSelectionEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const fabricCanvas = fabricCanvasRef.current

    // Selection handling with multi-selection support
    fabricCanvas.on('selection:created', (e: CanvasSelectionEvent) => {
      const selectedObjects = e.selected || []

      // Store transform states for all selected objects
      selectedObjects.forEach((obj: any) => {
        storeTransformState(obj)
      })

      if (selectedObjects.length === 1) {
        const activeObject = selectedObjects[0]
        if (activeObject?.data?.layerId) {
          setSelectedLayerId(activeObject.data.layerId)
          setMultiSelect([]) // Clear multi-select for single selection
        }
      } else if (selectedObjects.length > 1) {
        // Multi-selection: get all layer IDs and update multi-select
        const layerIds = selectedObjects
          .map((obj: any) => obj.data?.layerId)
          .filter(Boolean) as string[]

        setSelectedLayerId(null) // Clear single selection
        setMultiSelect(layerIds) // Set multi-select
      }
    })

    fabricCanvas.on('selection:updated', (e: CanvasSelectionEvent) => {
      const selectedObjects = e.selected || []

      // Store transform states for all selected objects
      selectedObjects.forEach((obj: any) => {
        storeTransformState(obj)
      })

      if (selectedObjects.length === 1) {
        const activeObject = selectedObjects[0]
        if (activeObject?.data?.layerId) {
          setSelectedLayerId(activeObject.data.layerId)
          setMultiSelect([]) // Clear multi-select for single selection
        }
      } else if (selectedObjects.length > 1) {
        // Multi-selection: get all layer IDs and update multi-select
        const layerIds = selectedObjects
          .map((obj: any) => obj.data?.layerId)
          .filter(Boolean) as string[]

        setSelectedLayerId(null) // Clear single selection
        setMultiSelect(layerIds) // Set multi-select
      }
    })

    fabricCanvas.on('selection:cleared', () => {
      // Store transform states of all objects before clearing selection
      const allObjects = fabricCanvas.getObjects()
      allObjects.forEach((obj: any) => {
        if (obj.data?.layerId) {
          storeTransformState(obj)
        }
      })

      setSelectedLayerId(null)
      setMultiSelect([]) // Clear multi-select when selection is cleared
    })

    // Mouse down event for single-click selection
    fabricCanvas.on('mouse:down', (e) => {
      const target = e.target as FabricObjectWithData
      if (target?.data?.layerId) {
        setSelectedLayerId(target.data.layerId)
      }
    })
  }, [fabricCanvasRef, storeTransformState, setSelectedLayerId, setMultiSelect])

  const setupModificationEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const fabricCanvas = fabricCanvasRef.current

    // Combined object modification handler
    fabricCanvas.on('object:modified', (e) => {
      const modifiedObject = e.target as FabricObjectWithData
      if (!modifiedObject) return

      // Debug rotation/scaling on modification
      debugRotationScaling(modifiedObject, 'Object modified')

      // Check if this is an ActiveSelection (multi-selection)
      if (modifiedObject.type === 'activeselection') {
        // Get all objects in the active selection
        const activeObjects = (modifiedObject as any).getObjects()

        // Debug rotation/scaling for each object in multi-selection
        activeObjects.forEach((obj: any) => {
          debugRotationScaling(obj, 'Multi-selection modified')
        })

        // Collect all updates first, then apply them in a batch
        const updates: Array<{ layerId: string; updateData: any }> = []

        activeObjects.forEach((obj: any) => {
          if (obj.data?.layerId) {
            const layerId = obj.data.layerId
            const layer = layers.layers.find((l) => l.id === layerId)
            if (!layer || layer.type !== 'text') return

            // Get the current transformed position of this object
            const transformedLeft = obj.left || 0
            const transformedTop = obj.top || 0
            const transformedScaleX = obj.scaleX || 1
            const transformedScaleY = obj.scaleY || 1

            // Calculate font size based on scaling
            const hasScaling =
              transformedScaleX !== 1 || transformedScaleY !== 1
            let fontSize = layer.fontSize
            if (hasScaling) {
              const baseFontSize = obj.fontSize || layer.fontSize
              fontSize = Math.round(
                baseFontSize * Math.max(transformedScaleX, transformedScaleY)
              )
            }

            const updateData = {
              position: {
                x: transformedLeft,
                y: transformedTop,
              },
              fontSize,
              dimensions: {
                width: (obj.width || 0) * transformedScaleX,
                height: (obj.height || 0) * transformedScaleY,
              },
            }

            updates.push({ layerId, updateData })
          }
        })

        // Apply all updates in a batch
        updates.forEach(({ layerId, updateData }) => {
          updateLayer(layerId, updateData)
        })

        // Handle scaling properly for multi-selection
        setScalingFlag(true)

        activeObjects.forEach((obj: any) => {
          if (obj.data?.layerId) {
            const layerId = obj.data.layerId
            const update = updates.find((u) => u.layerId === layerId)
            if (update) {
              console.log(`🔧 [MULTI-SELECTION DEBUG] Processing object:`, {
                layerId,
                originalScaleX: obj.scaleX,
                originalScaleY: obj.scaleY,
                originalFontSize: obj.fontSize,
                newFontSize: update.updateData.fontSize,
                originalLeft: obj.left,
                originalTop: obj.top,
              })

              // Store current transform state
              const currentTransform = {
                angle: obj.angle || 0,
                left: obj.left || 0,
                top: obj.top || 0,
              }

              console.log(
                `🔧 [MULTI-SELECTION DEBUG] Stored transform:`,
                currentTransform
              )

              // Update fontSize and reset scale to prevent compounding
              obj.set({
                fontSize: update.updateData.fontSize,
                scaleX: 1,
                scaleY: 1,
                visible: obj.visible, // Preserve visibility
              })

              console.log(`🔧 [MULTI-SELECTION DEBUG] After fontSize update:`, {
                fontSize: obj.fontSize,
                scaleX: obj.scaleX,
                scaleY: obj.scaleY,
                left: obj.left,
                top: obj.top,
              })

              // Restore angle and position
              obj.set({
                angle: currentTransform.angle,
                left: currentTransform.left,
                top: currentTransform.top,
                visible: obj.visible, // Preserve visibility
              })

              console.log(
                `🔧 [MULTI-SELECTION DEBUG] After position restore:`,
                {
                  fontSize: obj.fontSize,
                  scaleX: obj.scaleX,
                  scaleY: obj.scaleY,
                  left: obj.left,
                  top: obj.top,
                  angle: obj.angle,
                }
              )
            }
          }
        })

        // Reset scaling flag after a shorter delay for smoother experience
        setTimeout(() => {
          setScalingFlag(false)
          console.log(
            `🔧 [SCALING DEBUG] Multi-selection scaling flag reset to false`
          )
        }, 200)
        fabricCanvas.renderAll()

        // Debounce history step to avoid multiple entries during dragging
        if (multiSelectionHistoryTimeoutRef.current) {
          clearTimeout(multiSelectionHistoryTimeoutRef.current)
        }
        multiSelectionHistoryTimeoutRef.current = setTimeout(() => {
          addHistoryStep('Modified multiple text layers')
          multiSelectionHistoryTimeoutRef.current = null
        }, 200)
      } else {
        // Handle single object modification
        if (!modifiedObject?.data?.layerId) return

        const layerId = modifiedObject.data.layerId
        const layer = layers.layers.find((l) => l.id === layerId)
        if (!layer || layer.type !== 'text') return

        // Only update font size if there's actual scaling
        const scaleX = modifiedObject.scaleX || 1
        const scaleY = modifiedObject.scaleY || 1
        const hasScaling = scaleX !== 1 || scaleY !== 1

        let fontSize = layer.fontSize
        if (hasScaling) {
          const baseFontSize =
            (modifiedObject as any).fontSize || layer.fontSize
          fontSize = Math.round(baseFontSize * Math.max(scaleX, scaleY))
        }

        // Handle scaling properly by updating fontSize and resetting scale
        if (hasScaling) {
          setScalingFlag(true)

          console.log(
            `🔧 [SCALING DEBUG] Processing scaling for single object:`,
            {
              layerId: modifiedObject.data?.layerId,
              originalScaleX: modifiedObject.scaleX,
              originalScaleY: modifiedObject.scaleY,
              originalFontSize: (modifiedObject as any).fontSize,
              newFontSize: fontSize,
              originalLeft: modifiedObject.left,
              originalTop: modifiedObject.top,
            }
          )

          // Store current transform state
          const currentTransform = {
            angle: modifiedObject.angle || 0,
            left: modifiedObject.left || 0,
            top: modifiedObject.top || 0,
          }

          console.log(
            `🔧 [SCALING DEBUG] Stored transform for single object:`,
            currentTransform
          )

          // Update fontSize and reset scale to prevent compounding
          if (modifiedObject.set) {
            modifiedObject.set({
              fontSize,
              scaleX: 1,
              scaleY: 1,
              visible: modifiedObject.visible, // Preserve visibility
            })
          }

          console.log(
            `🔧 [SCALING DEBUG] After fontSize update for single object:`,
            {
              fontSize: (modifiedObject as any).fontSize,
              scaleX: modifiedObject.scaleX,
              scaleY: modifiedObject.scaleY,
              left: modifiedObject.left,
              top: modifiedObject.top,
            }
          )

          // Restore angle and position
          if (modifiedObject.set) {
            modifiedObject.set({
              angle: currentTransform.angle,
              left: currentTransform.left,
              top: currentTransform.top,
              visible: modifiedObject.visible, // Preserve visibility
            })
          }

          console.log(
            `🔧 [SCALING DEBUG] After position restore for single object:`,
            {
              fontSize: (modifiedObject as any).fontSize,
              scaleX: modifiedObject.scaleX,
              scaleY: modifiedObject.scaleY,
              left: modifiedObject.left,
              top: modifiedObject.top,
              angle: modifiedObject.angle,
            }
          )

          fabricCanvas.renderAll()

          // Reset scaling flag after a longer delay to prevent sync interference
          setTimeout(() => {
            setScalingFlag(false)
            console.log(
              `🔧 [SCALING DEBUG] Single object scaling flag reset to false`
            )
          }, 500)
        }

        // Update layer properties from fabric object AFTER scaling is processed
        const updatedLayer: any = {
          position: {
            x: modifiedObject.left || 0,
            y: modifiedObject.top || 0,
          },
          dimensions: {
            width: modifiedObject.width || 0,
            height: modifiedObject.height || 0,
          },
          rotation: modifiedObject.angle || 0,
          fontSize: hasScaling
            ? fontSize
            : (modifiedObject as any).fontSize || layer.fontSize,
          fontFamily: (modifiedObject as any).fontFamily || layer.fontFamily,
          fontWeight:
            ((modifiedObject as any).fontWeight as number) || layer.fontWeight,
          color: (modifiedObject.fill as string) || layer.color,
          opacity: modifiedObject.opacity || layer.opacity,
          alignment:
            ((modifiedObject as any).textAlign as
              | 'left'
              | 'center'
              | 'right') || layer.alignment,
          lineHeight: (modifiedObject as any).lineHeight || layer.lineHeight,
          letterSpacing:
            (modifiedObject as any).charSpacing || layer.letterSpacing,
        }

        updateLayer(layerId, updatedLayer)

        // Track this object as recently modified
        markAsRecentlyModified(layerId, 1000)

        // Add history step for single object modifications too
        if (multiSelectionHistoryTimeoutRef.current) {
          clearTimeout(multiSelectionHistoryTimeoutRef.current)
        }
        multiSelectionHistoryTimeoutRef.current = setTimeout(() => {
          addHistoryStep('Modified text layer')
          multiSelectionHistoryTimeoutRef.current = null
        }, 200)
      }
    })
  }, [
    fabricCanvasRef,
    debugRotationScaling,
    layers,
    updateLayer,
    setScalingFlag,
    markAsRecentlyModified,
    addHistoryStep,
  ])

  const setupMovementEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const fabricCanvas = fabricCanvasRef.current

    // Mouse events for snapping (single objects only)
    fabricCanvas.on('object:moving', (e) => {
      const target = e.target as FabricObjectWithData
      if (!target) return

      // Only handle single object movement
      if (target.type === 'activeSelection') return

      // Store transform state during movement
      if (target.data?.layerId) {
        storeTransformState(target)
      }

      // Apply snapping using the new hook
      applySnapping(target as any, fabricCanvas)
    })
  }, [fabricCanvasRef, applySnapping, storeTransformState])

  const setupKeyboardEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const fabricCanvas = fabricCanvasRef.current

    // Keyboard events
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeObject = fabricCanvas.getActiveObject()
      if (!activeObject) return

      const key = e.key.toLowerCase()
      const isShift = e.shiftKey

      switch (key) {
        case 'delete':
        case 'backspace':
          if (activeObject.data?.layerId) {
            removeLayer(activeObject.data.layerId)
            fabricCanvas.remove(activeObject)
            fabricCanvas.renderAll()
          }
          break
        case 'arrowup':
          e.preventDefault()
          activeObject.set('top', (activeObject.top || 0) - (isShift ? 10 : 1))
          fabricCanvas.renderAll()
          break
        case 'arrowdown':
          e.preventDefault()
          activeObject.set('top', (activeObject.top || 0) + (isShift ? 10 : 1))
          fabricCanvas.renderAll()
          break
        case 'arrowleft':
          e.preventDefault()
          activeObject.set(
            'left',
            (activeObject.left || 0) - (isShift ? 10 : 1)
          )
          fabricCanvas.renderAll()
          break
        case 'arrowright':
          e.preventDefault()
          activeObject.set(
            'left',
            (activeObject.left || 0) + (isShift ? 10 : 1)
          )
          fabricCanvas.renderAll()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    // Return cleanup function
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [fabricCanvasRef, removeLayer])

  const setupAllEvents = useCallback(() => {
    if (!fabricCanvasRef.current) return

    setupTextEditingEvents()
    setupSelectionEvents()
    setupModificationEvents()
    setupMovementEvents()
    const cleanupKeyboard = setupKeyboardEvents()

    return cleanupKeyboard
  }, [
    setupTextEditingEvents,
    setupSelectionEvents,
    setupModificationEvents,
    setupMovementEvents,
    setupKeyboardEvents,
  ])

  return {
    setupAllEvents,
    setupTextEditingEvents,
    setupSelectionEvents,
    setupModificationEvents,
    setupMovementEvents,
    setupKeyboardEvents,
  }
}
