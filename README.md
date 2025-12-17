# KMP - Knowledge Management Platform

A production-ready Next.js 14+ application for document upload and search functionality, built with TypeScript, TailwindCSS, and following SOLID principles.

## Features

### File Upload Wizard
- **Multi-step wizard** (3 steps) for guided document upload
- **Drag & drop** file selection with visual feedback
- **File validation** (PDF, DOCX, XLSX, PNG, JPG, JPEG, max 50MB)
- **Metadata entry** with form validation
- **Review & submit** with edit capability
- **Progress indicator** with step navigation

### Search Results Page
- **Debounced search** (300ms delay) with loading indicators
- **Advanced filters**:
  - Category multi-select with document counts
  - Tag searchable multi-select
  - Date range picker with quick options
- **View modes**: Grid and List view (persisted in localStorage)
- **Pagination** with configurable page size (10, 20, 50)
- **Responsive design** for desktop, tablet, and mobile

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS
- **Form Management**: React Hook Form with Zod validation
- **Data Fetching**: TanStack Query (React Query)
- **Date Handling**: date-fns

## Architecture

The application follows a **feature-based architecture** with clear separation of concerns:

```
├── app/                    # Next.js App Router pages
│   ├── api/               # Mock API routes
│   ├── upload/            # Upload wizard page
│   ├── search/            # Search results page
│   └── documents/[id]/    # Document detail page
├── components/             # Shared UI components
│   └── ui/                # Reusable UI primitives
├── features/              # Feature modules
│   ├── upload/            # Upload wizard feature
│   │   ├── components/    # Feature-specific components
│   │   └── hooks/         # Feature-specific hooks
│   └── search/             # Search feature
│       ├── components/    # Feature-specific components
│       └── hooks/         # Feature-specific hooks
├── lib/                   # Shared utilities
│   └── api/               # API client and hooks
├── providers/             # React context providers
├── types/                 # TypeScript type definitions
└── README.md
```

### Design Principles

1. **Single Responsibility**: Each component/hook has one clear purpose
2. **Separation of Concerns**: Business logic extracted from UI components
3. **Reusability**: Shared components and utilities
4. **Type Safety**: Strong typing throughout the application
5. **Maintainability**: Clear folder structure and naming conventions

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

### API Layer (`app/api/`)
Mock API routes implementing the OpenAPI specification:
- `GET /api/categories` - List categories
- `GET /api/departments` - List departments
- `GET /api/tags` - List/search tags
- `POST /api/documents` - Upload document
- `POST /api/search` - Search documents

### Features

#### Upload Wizard (`features/upload/`)
- `use-upload-wizard.ts` - State management hook
- `upload-wizard.tsx` - Main wizard orchestrator
- `step-1-file-selection.tsx` - File selection step
- `step-2-metadata.tsx` - Metadata entry step
- `step-3-review.tsx` - Review and submit step
- `file-dropzone.tsx` - Drag & drop component
- `step-indicator.tsx` - Progress indicator

#### Search (`features/search/`)
- `use-search-filters.ts` - Filter state management
- `search-results-page.tsx` - Main search page
- `search-input.tsx` - Debounced search input
- `filter-panel.tsx` - Filter sidebar/panel
- `document-card.tsx` - Grid view card
- `document-list-item.tsx` - List view item
- `pagination.tsx` - Pagination controls
- `view-toggle.tsx` - Grid/List toggle

### Shared Components (`components/ui/`)
Reusable UI primitives:
- `button.tsx` - Button with variants
- `input.tsx` - Text input with error handling
- `textarea.tsx` - Textarea with error handling
- `select.tsx` - Select dropdown
- `toast.tsx` - Toast notifications

## Responsive Design

The application is fully responsive:

- **Desktop (≥1024px)**: Filters sidebar + 3-column grid
- **Tablet (768-1023px)**: Collapsible filter drawer + 2-column grid
- **Mobile (<768px)**: Filter modal + 1-column list

## Key Implementation Details

### Form Validation
- Uses React Hook Form with Zod schemas
- Inline error messages
- Character counters for text fields
- Real-time validation feedback

### State Management
- TanStack Query for server state (caching, refetching)
- Custom hooks for local state (wizard, filters)
- localStorage for view preferences

### API Integration
- Centralized API client with error handling
- Type-safe API contracts
- Simulated network delays (300-500ms)

### Error Handling
- User-friendly error messages
- Toast notifications for success/error
- Graceful degradation

## Future Enhancements

Potential improvements for production:
- Authentication and authorization
- Real backend API integration
- File preview functionality
- Document versioning
- Advanced search (full-text, fuzzy matching)
- Export/import functionality
- Analytics and usage tracking

## License

This project is created for demonstration purposes.
