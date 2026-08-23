

import { createBrowserClient } from '@supabase/ssr'

/**
 * Creates a Supabase client for use in browser/client components
 *
 * @returns A configured Supabase client instance
 */
export function createClient() {
  // Get environment variables (Next.js injects these at build time for NEXT_PUBLIC_ vars)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Validate that environment variables are present
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Please check your .env file.'
    )
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
