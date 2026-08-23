'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/src/utils/supabase/client'
import { downloadResumeAsPdf } from '@/src/utils/pdf'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'
const FREE_LIMIT = 3
const FREE_LIMIT_MESSAGE =
  "You've reached your free limit of 3 resumes this month. Upgrade coming soon!"

const getCurrentMonth = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

const statusMessages = [
  'Analyzing your resume...',
  'Matching job requirements...',
  'Optimizing for ATS...',
  'Almost done...',
]

const generateDefaultTitle = (job: string) => {
  const words = job.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return 'Untitled Resume'
  const preview = words.slice(0, 5).join(' ')
  return preview.length > 40 ? preview.slice(0, 40).trimEnd() + '...' : preview
}

export default function ResumeGenerator() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [resumeTitle, setResumeTitle] = useState('')
  const [tailoredResume, setTailoredResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [copying, setCopying] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [statusIndex, setStatusIndex] = useState(0)
  const [usageCount, setUsageCount] = useState<number | null>(null)

  useEffect(() => {
    if (!loading) return
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statusMessages.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [loading])

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) return
        const { data, error } = await supabase
          .from('usage_tracking')
          .select('generation_count')
          .eq('user_id', user.id)
          .eq('month', getCurrentMonth())
          .maybeSingle()
        if (error) throw error
        setUsageCount(data?.generation_count ?? 0)
      } catch (err) {
        console.error('Failed to fetch usage count:', err)
      }
    }
    fetchUsage()
  }, [])

  const checkUsageLimit = async (): Promise<number> => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('No authenticated user found.')
      const { data, error } = await supabase
        .from('usage_tracking')
        .select('generation_count')
        .eq('user_id', user.id)
        .eq('month', getCurrentMonth())
        .maybeSingle()
      if (error) throw error
      const count = data?.generation_count ?? 0
      setUsageCount(count)
      return count
    } catch (err) {
      console.error('Usage check failed, allowing generation:', err)
      return 0
    }
  }

  const incrementUsage = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('No authenticated user found.')
      const month = getCurrentMonth()
      const { data: existing } = await supabase
        .from('usage_tracking')
        .select('generation_count')
        .eq('user_id', user.id)
        .eq('month', month)
        .maybeSingle()
      if (existing) {
        const { error } = await supabase
          .from('usage_tracking')
          .update({
            generation_count: (existing.generation_count ?? 0) + 1,
          })
          .eq('user_id', user.id)
          .eq('month', month)
        if (error) throw error
      } else {
        const { error } = await supabase.from('usage_tracking').insert({
          user_id: user.id,
          month,
          generation_count: 1,
        })
        if (error) throw error
      }
      setUsageCount((prev) => (prev ?? 0) + 1)
    } catch (err) {
      console.error('Failed to update usage count:', err)
    }
  }

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const trimmedResume = resumeText.trim()
    const trimmedJob = jobDescription.trim()

    if (!trimmedResume || !trimmedJob) {
      setError('Please provide both your resume and the job description.')
      return
    }

    const usageCountNow = await checkUsageLimit()
    if (usageCountNow >= FREE_LIMIT) {
      setError(FREE_LIMIT_MESSAGE)
      toast.error(FREE_LIMIT_MESSAGE)
      return
    }

    setLoading(true)
    setStatusIndex(0)
    setError('')
    setCopied(false)

    try {
      const res = await fetch(`${API_URL}/generate-resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resume_text: trimmedResume,
          job_description: trimmedJob,
        }),
      })

      if (!res.ok) {
        let message = `Request failed (${res.status}). Please try again.`
        try {
          const data = await res.json()
          if (data.detail) {
            message = data.detail
          }
        } catch {
          // ignore parse errors, fall back to generic message
        }
        throw new Error(message)
      }

      const data = await res.json()
      setTailoredResume(data.tailored_resume)
      toast.success('Resume generated successfully!')
      const title = resumeTitle.trim() || generateDefaultTitle(trimmedJob)
      const saved = await saveToHistory(
        trimmedResume,
        trimmedJob,
        data.tailored_resume,
        title
      )
      if (saved) {
        await incrementUsage()
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      setError(message)
      toast.error(`Generation failed: ${message}`)
    } finally {
      setLoading(false)
    }
  }

  const saveToHistory = async (
    resume: string,
    job: string,
    tailored: string,
    title: string
  ): Promise<boolean> => {
    try {
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('No authenticated user found.')
      }

      const { error } = await supabase.from('resumes').insert({
        user_id: user.id,
        resume_text: resume,
        job_description: job,
        tailored_resume: tailored,
        title,
      })

      if (error) {
        throw error
      }

      toast.success('Saved to history!')
      window.dispatchEvent(new CustomEvent('resume-saved'))
      return true
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to save to history. Your generated resume is still available below.'
      toast.error(`Could not save to history: ${message}`)
      return false
    }
  }

  const handleCopy = async () => {
    setCopying(true)
    try {
      await navigator.clipboard.writeText(tailoredResume)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Failed to copy to clipboard. Please copy manually.')
      toast.error('Failed to copy to clipboard. Please copy manually.')
    } finally {
      setCopying(false)
    }
  }

  const handleDownload = () => {
    setDownloading(true)
    try {
      downloadResumeAsPdf(tailoredResume)
      toast.success('PDF downloaded!')
    } catch {
      setError('Failed to generate PDF. Please try again.')
      toast.error('Failed to generate PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Form */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">
          Generate Tailored Resume
        </h2>
        <p className="text-gray-600 mb-3">
          Paste your current resume and a job description, and AI will tailor
          your resume to match.
        </p>

        {usageCount !== null && (
          <div
            className={`mb-6 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm ${
              usageCount >= FREE_LIMIT
                ? 'bg-amber-50 border-amber-200 text-amber-700'
                : 'bg-indigo-50 border-indigo-200 text-indigo-700'
            }`}
          >
            <span className="font-semibold">{usageCount}</span>
            of {FREE_LIMIT} free generations used this month
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-6">
          <div>
            <label
              htmlFor="resume_title"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Title (optional)
            </label>
            <input
              id="resume_title"
              type="text"
              value={resumeTitle}
              onChange={(e) => setResumeTitle(e.target.value)}
              placeholder="e.g. Google SWE Application"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              Leave blank to auto-generate a title from the job description.
            </p>
          </div>

          <div>
            <label
              htmlFor="resume_text"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Your Current Resume
            </label>
            <textarea
              id="resume_text"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your existing resume text here..."
              rows={12}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="job_description"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Job Description
            </label>
            <textarea
              id="job_description"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description here..."
              rows={12}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {error && (
            <div className="animate-fade-in-up rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating your tailored resume...
              </>
            ) : (
              'Generate Tailored Resume'
            )}
          </button>

          {loading && (
            <div
              className="flex items-center justify-center gap-2 text-sm text-gray-500"
              aria-live="polite"
            >
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              <span>{statusMessages[statusIndex]}</span>
            </div>
          )}
        </form>
      </div>

      {/* Output */}
      <div className="bg-white rounded-2xl shadow-xl p-8 flex flex-col">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Tailored Resume</h2>
          {tailoredResume && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                onClick={handleDownload}
                disabled={downloading || copying}
                className="bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:hover:scale-100 text-gray-700 font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                {downloading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                )}
                {downloading ? 'Downloading...' : 'Download as PDF'}
              </button>
              <button
                onClick={handleCopy}
                disabled={copying || downloading}
                className="bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:hover:scale-100 text-gray-700 font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                {copying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Copying...
                  </>
                ) : copied ? (
                  'Copied!'
                ) : (
                  <>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3"
                      />
                    </svg>
                    Copy to Clipboard
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {tailoredResume ? (
          <div className="animate-fade-in-up flex-1 rounded-lg border border-gray-200 bg-gray-50 p-6 overflow-y-auto max-h-[600px]">
            <pre className="whitespace-pre-wrap break-words font-sans text-gray-800 leading-relaxed">
              {tailoredResume}
            </pre>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
            <p className="text-gray-400">
              Your tailored resume will appear here after you click
              &quot;Generate Tailored Resume&quot;.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}