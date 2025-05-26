"use server"

import { query } from "@/lib/db"
import { requireAuth } from "@/lib/server-auth"

export type Enquiry = {
  id: number
  type: 'website' | 'chatbot'
  name: string
  email: string
  company: string | null
  message: string
  created_at: string
}

export async function getEnquiries({
  page = 1,
  limit = 10,
  type,
}: {
  page?: number
  limit?: number
  type?: 'website' | 'chatbot'
} = {}) {
  const user = await requireAuth()
  
  if (user.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  try {
    const offset = (page - 1) * limit

    let sql = 'SELECT * FROM enquiries'
    const params: any[] = []

    if (type) {
      sql += ' WHERE type = ?'
      params.push(type)
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const enquiries = await query(sql, params) as Enquiry[]
    
    // Get total count for pagination
    let countSql = 'SELECT COUNT(*) as count FROM enquiries'
    if (type) {
      countSql += ' WHERE type = ?'
    }
    const [countResult] = await query(countSql, type ? [type] : []) as [{ count: number }]
    
    return {
      enquiries,
      total: countResult.count,
      page,
      totalPages: Math.ceil(countResult.count / limit)
    }
  } catch (error) {
    console.error('Error fetching enquiries:', error)
    throw new Error('Failed to fetch enquiries')
  }
} 