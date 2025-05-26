"use client"

import { useState, useEffect, useCallback } from 'react'
import type { User } from '@/lib/auth'

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/auth/user', {
        credentials: 'include'
      })
      const data = await response.json()
      
      if (data.success && data.user) {
        setUser(data.user)
      } else {
        setError(data.message || 'Failed to fetch user')
      }
    } catch (err) {
      setError('Failed to fetch user')
      console.error('Error fetching user:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  return { user, loading, error, refetch: fetchUser }
} 