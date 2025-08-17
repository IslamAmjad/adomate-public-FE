import '@testing-library/jest-dom'

// TODO
// Mock Fabric.js


;(global as any).fabric = {
  Canvas: jest.fn().mockImplementation(() => ({
    setDimensions: jest.fn(),
    add: jest.fn(),
    remove: jest.fn(),
    renderAll: jest.fn(),
    dispose: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
  })),
  Text: jest.fn().mockImplementation(() => ({
    set: jest.fn(),
    get: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
  })),
}

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
global.localStorage = localStorageMock

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})
