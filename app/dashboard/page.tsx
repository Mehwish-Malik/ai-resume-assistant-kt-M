import { redirect } from 'next/navigation'
import { createClient } from '@/src/utils/supabase/server'
import LogoutButton from './LogoutButton'
import ResumeGenerator from './ResumeGenerator'
import ResumeHistory from './ResumeHistory'

export default async function DashboardPage() {
  // Create server-side Supabase client
  const supabase = await createClient()

  // Get the current user's session
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  // If no user is found, redirect to login
  if (error || !user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                Dashboard
              </h1>
              <p className="text-gray-600 break-words">
                Welcome back, <span className="font-semibold text-indigo-600">{user.email}</span>
              </p>
            </div>
            <LogoutButton />
          </div>
        </div>

        {/* Main Content */}
        <ResumeGenerator />

        {/* History */}
        <div className="mt-8">
          <ResumeHistory />
        </div>
      </div>
    </div>
  )
}
