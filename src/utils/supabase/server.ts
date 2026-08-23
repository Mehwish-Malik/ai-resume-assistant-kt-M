import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Creates a Supabase client for use in server components, server actions, and route handlers
 *
 * This client handles cookie management for authentication sessions
 *
 * @returns A configured Supabase client instance
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            // Attempt to set cookies
            // This may fail if called from a Server Component where cookies are read-only
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // If setting cookies fails (e.g., in a Server Component), silently ignore
            // The Supabase client will still work for read operations
          }
        },
      },
    }
  )
}
