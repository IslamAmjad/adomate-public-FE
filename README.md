# Adomate Image Text Composer

A professional, feature-rich image and text composition tool built with React, TypeScript, and Fabric.js. This application provides a comprehensive canvas-based editor for creating and manipulating text layers over images with advanced typography controls, snapping functionality, and professional-grade architecture.

## 🚀 Features

### ✅ **Core Functionality**

- **Image Upload & Background**: Support for PNG, JPG, JPEG formats with drag-and-drop interface
- **Text Layer Management**: Add, edit, and manage multiple text layers
- **Real-time Canvas Editing**: Interactive text editing with Fabric.js integration
- **Professional UI**: Modern, responsive interface with dark/light theme support

### ✅ **Typography & Text Controls**

- **Font Management**: 10+ font families including Inter, Arial, Helvetica, Times New Roman, Georgia, Verdana, Roboto, Open Sans, Lato, Poppins
- **Font Properties**: Size (8-200px), weight (100-900), line height (50-300%), letter spacing (-5 to 20px)
- **Text Alignment**: Left, center, right alignment with visual buttons
- **Color & Opacity**: Full color picker with opacity control (0-100%)
- **Text Rotation**: 360-degree rotation with precise angle control

### ✅ **Canvas & Layout Tools**

- **Zoom Controls**: Zoom in/out (10%-500%) with keyboard shortcuts and slider
- **Grid System**: Toggleable 10px grid overlay for precise alignment
- **Snapping Functionality**:
  - **Grid Snapping**: Objects snap to grid intersections
  - **Center Snapping**: Objects snap to canvas center when nearby
- **Multi-Selection**: Select and manipulate multiple text layers simultaneously
- **Layer Visibility**: Show/hide individual layers
- **Layer Locking**: Lock layers to prevent accidental modifications

### ✅ **Advanced Features**

- **Multi-Selection Support**: Select multiple layers with Ctrl+Click
- **Transform Preservation**: Maintains rotation, scaling, and position during text editing
- **History Management**: Undo/Redo functionality with visual history indicator
- **Auto-Save**: Automatic design saving to localStorage
- **Export Functionality**: Export designs as images (PNG/JPG)
- **Keyboard Shortcuts**: Comprehensive keyboard navigation

### ✅ **Professional Architecture**

- **Modular Hook System**: Feature-specific custom hooks for maintainability
- **TypeScript Integration**: Full type safety throughout the application
- **State Management**: Zustand-based global state with optimized updates
- **Performance Optimized**: Memoized components and efficient re-rendering
- **Error Boundaries**: Graceful error handling and recovery

## 🏗️ Architecture Overview

### **Technology Stack**

- **Frontend**: React 18 with TypeScript
- **Canvas Engine**: Fabric.js for advanced canvas manipulation
- **State Management**: Zustand for lightweight, performant state
- **Styling**: Tailwind CSS with shadcn/ui components
- **Build Tool**: Next.js 14 with App Router
- **Development**: ESLint, Prettier, TypeScript strict mode

### **Directory Structure**

```
src/
├── features/                          # Feature-based architecture
│   ├── canvas/                        # Canvas and Fabric.js integration
│   │   ├── components/
│   │   │   └── CanvasEditor.tsx       # Main canvas component
│   │   └── hooks/                     # Canvas-specific hooks
│   │       ├── useCanvasInitialization.ts
│   │       ├── useCanvasEvents.ts
│   │       ├── useCanvasSync.ts
│   │       ├── useCanvasScaling.ts
│   │       ├── useCanvasTransformState.ts
│   │       ├── useCanvasEffects.ts
│   │       ├── useCanvasSnapping.ts
│   │       ├── useSnappingKeyboardShortcuts.ts
│   │       └── index.ts
│   ├── text-editor/                   # Text editing functionality
│   │   ├── components/
│   │   │   └── PropertyPanel.tsx      # Text properties panel
│   │   └── hooks/                     # Text editor hooks
│   │       ├── usePropertyPanel.ts
│   │       ├── useTypographyControls.ts
│   │       ├── useLayerOperations.ts
│   │       ├── useContentAndColor.ts
│   │       └── index.ts
│   ├── toolbar/                       # Main toolbar functionality
│   │   ├── components/
│   │   │   └── Toolbar.tsx            # Main toolbar component
│   │   └── hooks/
│   │       └── useSnappingControls.ts
│   ├── layer-management/              # Layer panel and management
│   │   └── components/
│   │       └── LayerPanel.tsx         # Layer list and controls
│   ├── image-upload/                  # Image upload functionality
│   │   └── components/
│   │       └── ImageUpload.tsx        # Drag & drop image upload
│   ├── export/                        # Export functionality
│   │   └── components/
│   │       └── ExportDialog.tsx       # Export dialog and options
│   ├── history/                       # Undo/Redo functionality
│   │   └── components/
│   │       └── HistoryIndicator.tsx   # History status display
│   └── image-text-composer/           # Main application component
│       └── components/
│           └── ImageTextComposer.tsx  # Main app orchestrator
├── lib/                               # Core utilities and store
│   ├── store.ts                       # Zustand store configuration
│   └── utils.ts                       # Utility functions
├── shared/                            # Shared components and utilities
│   ├── components/                    # Reusable UI components
│   │   └── ui/                        # shadcn/ui components
│   ├── constants/                     # Application constants
│   │   └── index.ts                   # CANVAS_CONFIG, APP_CONFIG, etc.
│   ├── hooks/                         # Shared custom hooks
│   │   ├── useAutoSave.ts
│   │   ├── useKeyboardShortcuts.ts
│   │   └── usePerformanceMonitoring.ts
│   └── utils/                         # Shared utility functions
│       └── index.ts                   # Text utilities, color helpers, etc.
└── types/                             # TypeScript type definitions
    ├── index.ts                       # Core type definitions
    └── fabric-extensions.ts           # Fabric.js type extensions
```

## 🎯 Key Features Deep Dive

### **1. Professional Hook Architecture**

The application implements a sophisticated hook-based architecture that separates concerns and promotes reusability:

#### **Canvas Hooks**

- `useCanvasInitialization`: Canvas setup and Fabric.js initialization
- `useCanvasEvents`: Event handling for selection, modification, text editing
- `useCanvasSync`: Synchronization between Zustand store and Fabric.js canvas
- `useCanvasScaling`: Handles scaling operations and transform preservation
- `useCanvasSnapping`: Grid and center snapping functionality
- `useCanvasEffects`: Side effects and lifecycle management

#### **Text Editor Hooks**

- `usePropertyPanel`: Main orchestrator for property panel functionality
- `useTypographyControls`: Typography-specific controls and configuration
- `useLayerOperations`: Layer management (visibility, locking, position)
- `useContentAndColor`: Text content and color management

#### **Toolbar Hooks**

- `useSnappingControls`: Snapping toggle controls and state management

### **2. Advanced Canvas Functionality**

- **Multi-Selection**: Handles complex multi-object selection with transform preservation
- **Text Editing**: Seamless text editing with state preservation during editing
- **Transform Management**: Maintains rotation, scaling, and position across operations
- **Real-time Sync**: Immediate synchronization between UI and canvas state

### **3. Professional State Management**

- **Zustand Store**: Lightweight, performant state management
- **Optimized Updates**: Minimal re-renders with proper dependency management
- **History Integration**: Built-in undo/redo with visual indicators
- **Auto-Save**: Automatic design persistence

## 🎮 Usage Guide

### **Getting Started**

1. **Upload Image**: Drag and drop or click to upload a background image
2. **Add Text**: Click "Add Text" button or use keyboard shortcuts
3. **Edit Text**: Double-click text to edit content
4. **Customize**: Use the property panel to adjust typography, color, and position
5. **Arrange**: Use snapping tools for precise alignment
6. **Export**: Save your design as an image

### **Keyboard Shortcuts**

- `Ctrl+Z` / `Ctrl+Y`: Undo/Redo
- `Ctrl+S`: Save design
- `Ctrl+E`: Export dialog
- `Ctrl+Plus/Minus`: Zoom in/out
- `Ctrl+0`: Reset zoom
- `Ctrl+G`: Toggle grid
- `Ctrl+Shift+G`: Toggle grid snapping
- `Ctrl+Shift+C`: Toggle center snapping
- `Delete`: Delete selected layer
- `Escape`: Clear selection

### **Snapping Tools**

- **Grid Button**: Toggle 10px grid overlay
- **Magnet Button**: Toggle grid snapping (objects snap to grid intersections)
- **Move Button**: Toggle center snapping (objects snap to canvas center)

## 🧪 Testing Strategy

### **Current Testing Status**

- **Manual Testing**: All features manually tested and verified
- **Edge Case Identification**: Known edge cases documented below
- **Automated Testing**: Planned for future development phases

### **Planned Test Implementation**

Testing will be implemented at the end of each module development phase:

#### **Unit Tests**

- **Hook Testing**: Each custom hook will have comprehensive unit tests
- **Utility Testing**: All utility functions will be tested
- **Component Testing**: Critical UI components will be tested

#### **Integration Tests**

- **Canvas Integration**: Fabric.js integration testing
- **State Management**: Zustand store integration testing
- **User Workflows**: End-to-end user journey testing

#### **Performance Tests**

- **Canvas Performance**: Large canvas with many objects
- **Memory Leaks**: Long-running sessions
- **Rendering Performance**: Complex layouts and animations

## 🚧 Known Edge Cases & Future Improvements

### **Current Edge Cases**

1. **Large Text Objects**: Very large text may cause performance issues
2. **Many Layers**: 50+ layers may impact performance
3. **Complex Multi-Selection**: Very complex selections may have transform issues
4. **Memory Usage**: Long editing sessions may accumulate memory
5. **Browser Compatibility**: Some features may not work in older browsers

### **Planned Improvements**

1. **Performance Optimization**
   - Virtual scrolling for large layer lists
   - Canvas rendering optimization
   - Memory management improvements

2. **Additional Features**
   - Image filters and effects
   - Advanced text effects (shadows, outlines)
   - Template system
   - Collaboration features
   - Cloud storage integration

3. **Enhanced Typography**
   - Google Fonts integration
   - Custom font upload
   - Advanced text styling
   - Text on path functionality

4. **Advanced Tools**
   - Shape tools (rectangles, circles, etc.)
   - Drawing tools
   - Image cropping and masking
   - Advanced alignment tools

## 🚀 Deployment

### **Netlify Auto-Deployment**

This project is configured for automatic deployment on Netlify from the main branch. Every push to the main branch triggers a new deployment.

#### **Deployment Configuration**

The project includes the following deployment configuration files:

- **`netlify.toml`**: Netlify build configuration
- **`.nvmrc`**: Node.js version specification (v22)
- **`next.config.js`**: Next.js build configuration

#### **Build Settings**

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "22"
  HUSKY = "0"
  NPM_FLAGS = "--legacy-peer-deps"
  NPM_CONFIG_PRODUCTION = "false"
  NODE_ENV = "production"
  NEXT_PUBLIC_APP_VERSION = "1.0.0"
  NEXT_PUBLIC_GOOGLE_FONTS_API_KEY = "your_api_key_here"
```

#### **Auto-Deployment Setup**

1. **Connect Repository**: Link your GitHub repository to Netlify
2. **Build Settings**: Netlify automatically detects Next.js and uses the configuration from `netlify.toml`
3. **Environment Variables**: Set required environment variables in Netlify dashboard
4. **Deploy**: Every push to main branch triggers automatic deployment

#### **Deployment Process**

1. **Trigger**: Push to main branch
2. **Build**: Netlify runs `npm run build` with Node.js 22
3. **Install**: Dependencies installed with devDependencies included
4. **Build**: Next.js builds the application
5. **Deploy**: Built application deployed to Netlify CDN

#### **Environment Variables for Production**

Set these in your Netlify dashboard:

```env
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_GOOGLE_FONTS_API_KEY=your_google_fonts_api_key
```

#### **Deployment Status**

- **Build Status**: Check Netlify dashboard for build logs
- **Preview Deployments**: Automatic preview deployments for pull requests
- **Rollback**: Easy rollback to previous deployments
- **Custom Domain**: Configure custom domain in Netlify settings

### **Manual Deployment**

For manual deployment or other platforms:

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🛠️ Development Setup

### **Prerequisites**

- Node.js 22+ (recommended for consistency with deployment)
- npm or yarn
- Modern browser with Canvas support

### **Installation**

```bash
# Clone the repository
git clone <repository-url>
cd adomate-public-FE

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### **Environment Variables**

Create a `.env` file for local development:

```env
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_GOOGLE_FONTS_API_KEY=your_api_key_here
```

## 📝 Development Guidelines

### **Code Standards**

- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Enforced code quality rules
- **Prettier**: Consistent code formatting
- **Hooks**: Custom hooks for complex logic
- **Components**: Functional components with proper typing

### **Architecture Principles**

- **Feature Isolation**: Each feature has its own directory
- **Hook Composition**: Complex logic extracted into custom hooks
- **Type Safety**: Full TypeScript coverage
- **Performance**: Optimized re-renders and memory usage
- **Maintainability**: Clean, documented, testable code

### **Testing Strategy**

- **Test-First Development**: Tests written before feature completion
- **Comprehensive Coverage**: Unit, integration, and performance tests
- **Edge Case Testing**: Known edge cases covered
- **User Journey Testing**: End-to-end workflow validation

## 🤝 Contributing

### **Development Workflow**

1. **Feature Branch**: Create feature branch from main
2. **Development**: Implement feature with tests
3. **Code Review**: Submit pull request for review
4. **Testing**: Ensure all tests pass
5. **Merge**: Merge to main after approval

### **Code Review Checklist**

- [ ] TypeScript types are properly defined
- [ ] Custom hooks are used for complex logic
- [ ] Performance considerations are addressed
- [ ] Edge cases are handled
- [ ] Tests are included
- [ ] Documentation is updated

---

**Note**: This application is actively developed and may have additional features, improvements, and bug fixes in future releases. The documentation will be updated accordingly as the application evolves.
