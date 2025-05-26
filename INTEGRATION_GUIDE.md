# Python Scraper Integration Guide

## Architecture Overview

```
Business Hub (Next.js)
├── AutoFlow (/autoflow/*)
└── Data Scraper (/scraper/*)
    ├── Next.js Frontend (UI)
    └── Python Backend (API)
```

## Implementation Options

### Option 1: Microservice Architecture (Recommended)

#### Python Backend (Your Friend's Part)
```python
# scraper_service.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import asyncio
import aiohttp
from typing import List, Dict, Optional

app = FastAPI(title="Data Scraper API")

class ScrapeRequest(BaseModel):
    urls: List[str]
    selectors: Dict[str, str]
    schedule: Optional[str] = None
    filters: Optional[Dict] = None

class ScrapeResult(BaseModel):
    id: str
    status: str
    data: List[Dict]
    created_at: str
    completed_at: Optional[str]

@app.post("/api/scrape")
async def create_scrape_job(request: ScrapeRequest):
    # Your friend's scraping logic here
    job_id = await start_scrape_job(request)
    return {"job_id": job_id, "status": "started"}

@app.get("/api/scrape/{job_id}")
async def get_scrape_status(job_id: str):
    # Return job status and results
    return await get_job_results(job_id)

@app.get("/api/scrape")
async def list_scrape_jobs():
    # Return all jobs for the user
    return await get_user_jobs()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
```

#### Next.js Integration

1. **Create API Routes for Communication**
```typescript
// app/api/scraper/route.ts
import { NextRequest, NextResponse } from 'next/server'

const SCRAPER_API_URL = process.env.SCRAPER_API_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const response = await fetch(`${SCRAPER_API_URL}/api/scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to start scrape job' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${SCRAPER_API_URL}/api/scrape`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch scrape jobs' }, { status: 500 })
  }
}
```

2. **Create Scraper Pages in Next.js**
```typescript
// app/scraper/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Download, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface ScrapeJob {
  id: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  created_at: string
  urls: string[]
  results_count?: number
}

export default function ScraperDashboard() {
  const [jobs, setJobs] = useState<ScrapeJob[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/scraper')
      const data = await response.json()
      setJobs(data)
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'running': return <Clock className="h-4 w-4 text-blue-600" />
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Data Scraper</h1>
          <p className="text-muted-foreground">
            Extract data from websites with automated scraping
          </p>
        </div>
        <Link href="/scraper/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Scrape Job
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {jobs.map((job) => (
          <Card key={job.id}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(job.status)}
                  <div>
                    <p className="font-medium">
                      {job.urls.length} URL{job.urls.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(job.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {job.results_count && (
                    <span className="text-sm text-muted-foreground">
                      {job.results_count} results
                    </span>
                  )}
                  {job.status === 'completed' && (
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
```

## Setup Instructions

### 1. Environment Variables
```bash
# .env.local
SCRAPER_API_URL=http://localhost:8001
```

### 2. Python Service Setup
```bash
# Create virtual environment
python -m venv scraper_env
source scraper_env/bin/activate  # On Windows: scraper_env\Scripts\activate

# Install dependencies
pip install fastapi uvicorn aiohttp beautifulsoup4 selenium

# Run the service
python scraper_service.py
```

### 3. Docker Setup (Optional)
```dockerfile
# Dockerfile.scraper
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8001

CMD ["uvicorn", "scraper_service:app", "--host", "0.0.0.0", "--port", "8001"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  nextjs:
    build: .
    ports:
      - "3000:3000"
    environment:
      - SCRAPER_API_URL=http://scraper:8001
    depends_on:
      - scraper
      
  scraper:
    build:
      context: ./scraper
      dockerfile: Dockerfile.scraper
    ports:
      - "8001:8001"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/scraper
    depends_on:
      - db
      
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: scraper
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## Integration Steps

### 1. Update Business Hub
Update the applications array in `/dashboard/page.tsx`:

```typescript
{
  name: 'Data Scraper',
  description: 'Web Data Extraction Tool',
  icon: Globe,
  color: 'green',
  features: [
    'Automated web scraping',
    'Data export options',
    'Schedule recurring scrapes',
    'Custom data filters'
  ],
  href: '/scraper',
  available: true // Change to true when ready
}
```

### 2. Add to Navigation
Update the navigation in `app/autoflow/DashboardClient.tsx` or create a separate layout for scraper.

### 3. Shared Components
Reuse UI components from AutoFlow:
- Cards, Buttons, Forms
- Data tables for results
- Status badges
- Export functionality

## Advanced Features

### Real-time Updates
```typescript
// Use WebSockets for live job status updates
useEffect(() => {
  const ws = new WebSocket('ws://localhost:8001/ws')
  ws.onmessage = (event) => {
    const update = JSON.parse(event.data)
    // Update job status in real-time
  }
}, [])
```

### Shared Authentication
```typescript
// Share user context between applications
const user = await getCurrentUser() // From your existing auth
const scrapingHeaders = {
  'Authorization': `Bearer ${user.token}`,
  'X-User-ID': user.id
}
```

### Data Persistence
- Share the same PostgreSQL database
- Or use separate databases with data synchronization
- Export results to the same file storage system

## Benefits of This Approach

✅ **Separation of Concerns**: Python for scraping, Next.js for UI
✅ **Scalability**: Each service can scale independently  
✅ **Development**: Your friend can work on Python while you handle integration
✅ **Consistency**: Unified UI across all Business Hub applications
✅ **Flexibility**: Easy to swap out components or add new features

## Next Steps

1. **Your friend creates the Python FastAPI service**
2. **You create the Next.js pages and API routes**
3. **Test the integration locally**
4. **Deploy both services** (Vercel for Next.js, Railway/Heroku for Python)
5. **Update Business Hub to enable the scraper**

Would you like me to help you implement any specific part of this integration? 