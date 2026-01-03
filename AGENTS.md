# AGENTS.md - LexiLens/DefineX

Guidelines for AI coding agents working in this repository.

## Project Overview

LexiLens (DefineX) is a Chrome browser extension providing instant word definitions, phrase translations, and text-to-speech.

- **Extension** (`extension/`): Chrome extension built with React 19 + TypeScript + Vite (ESM)
- **API Server** (`api-server/`): Node.js/Express backend server (CommonJS)

## Project Structure

```
LexiLens/
├── api-server/                 # Backend API (Node.js/Express)
│   ├── server.js               # Entry point
│   └── data.js                 # API routes and logic
├── extension/                  # Chrome extension (React + TypeScript + Vite)
│   ├── config/api-config.js    # API endpoint configuration
│   ├── src/options/            # Options page (React)
│   ├── src/popup/              # Popup UI (React)
│   ├── background.js           # Service worker
│   ├── content.js              # Content script
│   └── manifest.json           # Chrome extension manifest v3
└── render.yaml                 # Deployment config for Render
```

## Build/Lint/Test Commands

### Extension (`extension/`)
```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server (hot reload)
npm run build        # Build for production
npm run preview      # Preview production build
```

### API Server (`api-server/`)
```bash
npm install          # Install dependencies
npm start            # Start server (node server.js)
```

### Testing
No testing framework configured. When adding tests: use Vitest for extension, Jest for API server.

### Linting
No ESLint/Prettier configured. Maintain consistency with existing code patterns.

## TypeScript Configuration

Extension uses TypeScript (`extension/tsconfig.json`): ES2020 target, strict mode, react-jsx, Bundler module resolution, chrome/react types.

## Code Style Guidelines

### Imports
**React/TypeScript:**
```typescript
import React, { useEffect, useState } from 'react';
import * as RadixSelect from '@radix-ui/react-select';
import './options.css';
import { API_URLS } from '../../config/api-config.js';
```

**API Server (CommonJS):**
```javascript
const express = require("express");
const axios = require("axios");
```

### Naming Conventions
| Element | Convention | Example |
|---------|------------|---------|
| Components | PascalCase | `PopupApp`, `FilterPanel` |
| Functions | camelCase | `handleSave`, `toggleColumnMenu` |
| Variables | camelCase | `savedWords`, `preferredSource` |
| Constants | UPPER_SNAKE_CASE | `API_URLS`, `MAX_CACHE_SIZE` |
| Types/Interfaces | PascalCase | `SavedWord`, `FilterPanelProps` |
| CSS classes | kebab-case with prefix | `qdp-header`, `qdp-word` |

### Formatting
- 2-space indentation
- Single quotes for strings (preferred)
- Semicolons (generally used)
- Self-closing JSX tags where appropriate

### Types
Define types at the top of files:
```typescript
type SavedWord = {
  id: string;
  type: 'word' | 'phrase' | 'sentence' | string;
  text: string;
  definitions?: { text: string; translation?: string }[];
};

interface FilterPanelProps {
  column: 'contentType' | 'partOfSpeech' | 'dateAdded';
  values: string[];
  onClose: () => void;
}
```

### Error Handling
**API Server:** Use specific error codes and descriptive messages:
```javascript
if (res.status === 401) throw new Error(`API authentication failed.`);
if (res.status === 429) throw new Error(`Rate limit exceeded.`);
```

**Extension:** Check Chrome runtime errors:
```javascript
chrome.storage.local.get('key', (data) => {
  if (chrome.runtime.lastError) {
    console.error('Storage error:', chrome.runtime.lastError);
    return;
  }
});
```

### State Management
- React hooks (`useState`, `useEffect`, `useMemo`, `useRef`)
- Chrome storage API (`chrome.storage.local`) for persistence
- In-memory caching with `Map` for API responses

## Architecture Patterns

### Communication Flow
```
Content Script <-> Background Service Worker <-> API Server <-> External APIs
```

### API Caching Pattern
```javascript
const cache = new Map();
const CACHE_TTL = 60 * 60 * 1000;  // 1 hour
const MAX_CACHE_SIZE = 1000;
const getCacheKey = (type, language, entry) => `${type}:${language}:${entry.toLowerCase()}`;
```

## Environment Configuration

### API Server (`.env`)
```
GEMINI_API_KEY=your_key_here
ELEVENLABS_API_KEY=your_key_here
PORT=3000
ALLOWED_ORIGINS=  # Optional comma-separated CORS origins
```

### Extension (`config/api-config.js`)
Toggle `USE_LOCAL_API` for development vs production.

## Key Dependencies

**Extension:** React 19, @radix-ui/react-select, Vite 6.3, @crxjs/vite-plugin, TypeScript 5.9
**API Server:** Express 5.1, @google/generative-ai, axios, cheerio, express-rate-limit

## Important Notes

1. **Module Systems**: Extension uses ESM, API server uses CommonJS
2. **CSS Scoping**: Content script CSS uses `#quick-def-popup` and `qdp-` prefixes
3. **Node Version**: API server requires Node.js >= 20
4. **Manifest V3**: Extension uses Chrome Manifest V3 with service workers
