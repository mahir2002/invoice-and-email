'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { getEnquiries, type Enquiry } from '@/app/actions/enquiries'
import { format } from 'date-fns'

export function AdminDashboardClient() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [type, setType] = useState<'website' | 'chatbot' | undefined>(undefined)

  async function loadEnquiries() {
    try {
      setLoading(true)
      setError(null)
      const result = await getEnquiries({ page, type })
      setEnquiries(result.enquiries)
      setTotalPages(result.totalPages)
    } catch (err) {
      setError('Failed to load enquiries')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEnquiries()
  }, [page, type])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Select value={type || 'all'} onValueChange={(value) => {
          setType(value === 'all' ? undefined : value as 'website' | 'chatbot')
          setPage(1)
        }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Enquiries</SelectItem>
            <SelectItem value="website">Website</SelectItem>
            <SelectItem value="chatbot">Chatbot</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : enquiries.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No enquiries found</div>
      ) : (
        <div className="grid gap-6">
          {enquiries.map((enquiry) => (
            <Card key={enquiry.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{enquiry.name}</CardTitle>
                    <div className="text-sm text-gray-500 mt-1">
                      {enquiry.email} {enquiry.company && `• ${enquiry.company}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      enquiry.type === 'website' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                      {enquiry.type}
                    </span>
                    <span className="text-sm text-gray-500">
                      {format(new Date(enquiry.created_at), 'MMM d, yyyy HH:mm')}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{enquiry.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            onClick={() => setPage(p => p - 1)}
            disabled={page === 1}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={() => setPage(p => p + 1)}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
} 