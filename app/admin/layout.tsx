import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/server-auth'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await requireAuth()
  
  if (user.role !== 'admin') {
    redirect('/unauthorized')
  }

  return (
    <>
      {children}
    </>
  )
} 