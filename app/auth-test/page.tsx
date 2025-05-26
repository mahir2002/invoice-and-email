import { getCurrentUser } from "@/lib/server-auth"
import { cookies } from "next/headers"

export default async function AuthTestPage() {
  const user = await getCurrentUser()
  const cookieStore = await cookies()
  const authToken = cookieStore.get('auth_token')

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Authentication Test</h1>
      
      <div className="space-y-4">
        <div className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Current User:</h2>
          <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
        </div>
        
        <div className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Auth Token Status:</h2>
          <p>Token exists: {authToken ? 'Yes' : 'No'}</p>
          {authToken && (
            <p className="text-xs mt-2">Token (first 20 chars): {authToken.value.substring(0, 20)}...</p>
          )}
        </div>

        <div className="p-4 bg-blue-100 rounded-lg">
          <h2 className="font-semibold mb-2">Test Token URL:</h2>
          <p className="text-sm">To test with a token from your main website, visit:</p>
          <code className="block mt-2 p-2 bg-white rounded text-xs">
            {process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'your-domain.com'}/auth-test?token=YOUR_JWT_TOKEN_HERE
          </code>
        </div>
      </div>
    </div>
  )
} 