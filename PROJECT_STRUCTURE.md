# Project Structure Documentation

## Overview
This project contains a **Business Hub** that hosts multiple applications:
- **Business Hub** - Main dashboard and application selector
- **AutoFlow** - Invoice & Email Automation Platform  
- **Data Scraper** - Web scraping tool (ready for integration)

## Directory Structure

```
autoflow-final/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # 🏢 BUSINESS HUB: Landing page (redirects to dashboard)
│   ├── layout.tsx                # Global layout with theme provider
│   ├── globals.css               # Global styles and theme variables
│   │
│   ├── dashboard/                # 🏢 BUSINESS HUB: Main dashboard
│   │   └── page.tsx              # Application selector and hub overview
│   │
│   ├── autoflow/                 # ⚡ AUTOFLOW APPLICATION
│   │   ├── page.tsx              # AutoFlow dashboard entry point
│   │   ├── layout.tsx            # AutoFlow-specific layout
│   │   ├── DashboardClient.tsx   # Main AutoFlow dashboard component
│   │   ├── ai/                   # AI Assistant module
│   │   ├── automation/           # Workflow automation
│   │   ├── bookings/             # Booking management
│   │   ├── bulk-email/           # Bulk email sender
│   │   ├── clients/              # Client management
│   │   ├── components/           # AutoFlow-specific components
│   │   ├── dashboard/            # Dashboard components
│   │   ├── email-templates/      # Email template management
│   │   ├── invoices/             # Invoice management
│   │   ├── scheduled-emails/     # Email scheduling
│   │   └── settings/             # AutoFlow settings
│   │
│   ├── scraper/                  # 🌐 DATA SCRAPER APPLICATION
│   │   └── page.tsx              # Scraper dashboard (ready for Python integration)
│   │
│   ├── api/                      # API Routes
│   │   ├── auth/                 # 🔒 SHARED: Authentication
│   │   ├── user/                 # 🔒 SHARED: User management
│   │   ├── users/                # 🔒 SHARED: User administration
│   │   ├── scraper/              # 🌐 SCRAPER: API proxy to Python service
│   │   ├── email-templates/      # ⚡ AUTOFLOW: Email template API
│   │   ├── bulk-email/           # ⚡ AUTOFLOW: Bulk email API
│   │   ├── ai/                   # ⚡ AUTOFLOW: AI assistant API
│   │   ├── dashboard/            # ⚡ AUTOFLOW: Dashboard data API
│   │   ├── analytics/            # 📊 SHARED: Analytics API
│   │   └── setup/                # 🔧 SHARED: Setup and configuration
│   │
│   ├── settings/                 # 🔧 SHARED: Global settings
│   ├── analytics/                # 📊 SHARED: Analytics pages
│   └── unauthorized/             # 🔒 SHARED: Access control
│
├── components/                   # 🔧 SHARED: UI Components
│   ├── ui/                       # Shadcn/UI component library
│   ├── mode-toggle.tsx           # Theme switcher
│   ├── theme-provider.tsx        # Theme context
│   ├── currency-provider.tsx     # Currency context
│   ├── ai-chat.tsx               # AI chat component
│   ├── invoice-*.tsx             # Invoice-related components
│   └── global-search.tsx         # Global search component
│
├── lib/                          # 🔧 SHARED: Utilities & Logic
│   ├── utils.ts                  # General utilities
│   ├── auth.ts                   # Authentication logic
│   ├── db.ts                     # Database connection
│   ├── settings-store.ts         # Settings state management
│   └── currency.ts               # Currency utilities
│
├── hooks/                        # 🔧 SHARED: React Hooks
│   ├── use-mobile.ts             # Mobile detection
│   ├── use-toast.ts              # Toast notifications
│   ├── use-current-user.ts       # User state
│   ├── use-dashboard-data.ts     # Dashboard data fetching
│   └── useRoleAccess.ts          # Role-based access control
│
├── styles/                       # 🎨 SHARED: Styling
│   └── globals.css               # Global styles (duplicate of app/globals.css)
│
└── public/                       # 🔧 SHARED: Static assets
    └── [static files]
```

## Application Boundaries

### 🏢 Business Hub (Main Application)
**Routes:** `/`, `/dashboard`
**Purpose:** Application selector and main entry point
**Components:** Dashboard overview, application cards, user management

### ⚡ AutoFlow (Invoice & Email Automation)
**Routes:** `/autoflow/*`
**Purpose:** Complete invoice and email automation platform
**Features:**
- AI-powered invoice generation
- Email template management
- Workflow automation
- Client management
- Booking system
- Bulk email sending

### 🌐 Data Scraper (Web Scraping Tool)
**Routes:** `/scraper/*`
**Purpose:** Web data extraction and management
**Status:** Frontend ready, awaiting Python backend integration
**Features:**
- Job management interface
- Real-time status updates
- Data export functionality
- Service connection monitoring

## Shared Resources

### 🔧 Components (`/components`)
- **UI Library:** Shadcn/UI components with consistent theming
- **Business Logic:** Invoice, email, and data management components
- **Global Features:** Search, theme switching, currency handling

### 🔒 Authentication & Security (`/app/api/auth`, `/lib/auth.ts`)
- **Demo Mode:** Currently active for development
- **Role-Based Access:** Admin, manager, user roles
- **Token Management:** JWT-based authentication system

### 🎨 Theming (`/app/globals.css`, `/components/theme-provider.tsx`)
- **Design System:** Indigo primary, green success, blue info
- **Dark/Light Mode:** Full theme switching support
- **CSS Variables:** Consistent color palette across applications

## Development Guidelines

### Adding New Features
1. **AutoFlow features** → Add to `/app/autoflow/`
2. **Scraper features** → Add to `/app/scraper/`
3. **Shared features** → Add to `/components/` or `/lib/`
4. **API endpoints** → Add to appropriate `/app/api/` subdirectory

### Import Patterns
```typescript
// Shared components and utilities
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

// Application-specific imports
import { AutoFlowComponent } from "../components/AutoFlowComponent"
import { getInvoices } from "@/app/actions/invoices"
```

### Routing Structure
- **Business Hub:** `/` → `/dashboard`
- **AutoFlow:** `/autoflow` → AutoFlow dashboard
- **Scraper:** `/scraper` → Scraper dashboard
- **Settings:** `/settings` → Global settings
- **API:** `/api/{app}/{endpoint}` → Application-specific APIs

## Future Scalability

### Microservice Migration Path
If needed, applications can be extracted to separate services:
1. **AutoFlow** → Standalone Next.js app
2. **Scraper** → Python FastAPI + React frontend
3. **Business Hub** → Orchestration layer with SSO

### Database Organization
- **Shared tables:** users, roles, settings
- **AutoFlow tables:** invoices, clients, email_templates, workflows
- **Scraper tables:** scrape_jobs, scrape_results, schedules

This structure maintains clear separation while leveraging Next.js's powerful routing and shared component system. 