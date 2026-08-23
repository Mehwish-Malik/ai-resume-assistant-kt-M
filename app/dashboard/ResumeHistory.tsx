'use client'

import { useEffect, useState } from 'react'
import { Loader2, Pencil, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/src/utils/supabase/client'
import { downloadResumeAsPdf } from '@/src/utils/pdf'

interface ResumeRecord {
  id: string
  user_id: string
  resume_text: string
  job_description: string
  tailored_resume: string
  title: string | null
  created_at: string
}

type DateFilter = 'all' | '7d' | '30d'

const DATE_FILTERS: { value: DateFilter; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

export default function ResumeHistory() {
  const [resumes, setResumes] = useState<ResumeRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [dateCutoff, setDateCutoff] = useState<number | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [copyingId, setCopyingId] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [savingTitleId, setSavingTitleId] = useState<string | null>(null)

  const fetchResumes = () => {
    const supabase = createClient()

    supabase
      .from('resumes')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
        } else {
          setResumes(data ?? [])
        }
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchResumes()

    const handleSaved = () => fetchResumes()
    window.addEventListener('resume-saved', handleSaved)
    return () => window.removeEventListener('resume-saved', handleSaved)
  }, [])

  const displayTitle = (resume: ResumeRecord) => {
    if (resume.title?.trim()) return resume.title
    const words = resume.job_description.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return 'Untitled Resume'
    const preview = words.slice(0, 5).join(' ')
    return preview.length > 40 ? preview.slice(0, 40).trimEnd() + '...' : preview
  }

  const handleDateFilterChange = (value: DateFilter) => {
    setDateFilter(value)
    if (value === 'all') {
      setDateCutoff(null)
    } else {
      const days = value === '7d' ? 7 : 30
      setDateCutoff(Date.now() - days * 24 * 60 * 60 * 1000)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setDateFilter('all')
    setDateCutoff(null)
  }

  const filteredResumes = resumes.filter((resume) => {
    const query = search.trim().toLowerCase()
    const matchesSearch =
      !query || resume.job_description.toLowerCase().includes(query)

    const matchesDate =
      dateCutoff === null ||
      new Date(resume.created_at).getTime() >= dateCutoff

    return matchesSearch && matchesDate
  })

  const startEditTitle = (resume: ResumeRecord) => {
    setEditingTitleId(resume.id)
    setEditingTitle(resume.title?.trim() || displayTitle(resume))
  }

  const saveTitle = async (id: string) => {
    if (editingTitleId !== id) return

    const newTitle = editingTitle.trim()
    setSavingTitleId(id)
    setError('')

    const supabase = createClient()
    const { error } = await supabase
      .from('resumes')
      .update({ title: newTitle })
      .eq('id', id)

    setSavingTitleId(null)
    setEditingTitleId(null)

    if (error) {
      setError(error.message)
      toast.error(`Failed to update title: ${error.message}`)
      return
    }

    setResumes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, title: newTitle } : r))
    )
    toast.success('Title updated')
  }

  const cancelEditTitle = () => {
    setEditingTitleId(null)
  }

  const handleCopy = async (id: string, text: string) => {
    setCopyingId(id)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setError('Failed to copy to clipboard. Please copy manually.')
      toast.error('Failed to copy to clipboard. Please copy manually.')
    } finally {
      setCopyingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume from your history?')) {
      return
    }

    setDeletingId(id)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.from('resumes').delete().eq('id', id)

    setDeletingId(null)

    if (error) {
      setError(error.message)
      toast.error(`Failed to delete resume: ${error.message}`)
      return
    }

    setResumes((prev) => prev.filter((r) => r.id !== id))
    if (expandedId === id) {
      setExpandedId(null)
    }
    toast.success('Resume deleted')
  }

  const handleDownload = (id: string, text: string) => {
    setDownloadingId(id)
    try {
      downloadResumeAsPdf(text)
      toast.success('PDF downloaded!')
    } catch {
      setError('Failed to generate PDF. Please try again.')
      toast.error('Failed to generate PDF. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const previewJobDescription = (text: string) => {
    return text.length > 100 ? text.slice(0, 100).trimEnd() + '...' : text
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">
        Your Resume History
      </h2>
      <p className="text-gray-600 mb-6">
        Previously generated tailored resumes are stored here for easy access.
      </p>

      {error && (
        <div className="animate-fade-in-up mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-xl p-6 animate-pulse"
              aria-label="Loading resume history"
            >
              <div className="space-y-3">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="flex items-center gap-2 pt-1">
                  <div className="h-9 bg-gray-200 rounded-lg w-16" />
                  <div className="h-9 bg-gray-200 rounded-lg w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <p className="text-gray-400">No resumes generated yet</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job descriptions..."
                className="w-full rounded-lg border border-gray-300 pl-10 pr-10 py-2.5 text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={dateFilter}
              onChange={(e) => handleDateFilterChange(e.target.value as DateFilter)}
              className="w-full sm:w-48 rounded-lg border border-gray-300 px-3 py-2.5 text-gray-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              aria-label="Filter by date"
            >
              {DATE_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {filteredResumes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <p className="text-gray-400">No results found</p>
              {(search || dateFilter !== 'all') && (
                <button
                  onClick={clearFilters}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <X className="w-4 h-4" />
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredResumes.map((resume) => {
                const isExpanded = expandedId === resume.id
                return (
                  <div
                    key={resume.id}
                    className="bg-white rounded-2xl shadow-xl p-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="min-w-0 flex-1">
                        {editingTitleId === resume.id ? (
                          <input
                            type="text"
                            value={editingTitle}
                            autoFocus
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => saveTitle(resume.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                saveTitle(resume.id)
                              }
                              if (e.key === 'Escape') {
                                cancelEditTitle()
                              }
                            }}
                            disabled={savingTitleId === resume.id}
                            aria-label="Edit resume title"
                            className="w-full max-w-md rounded-lg border border-indigo-300 px-3 py-1.5 text-gray-900 text-lg font-bold shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <button
                            onClick={() => startEditTitle(resume)}
                            title="Click to rename"
                            className="group flex items-center gap-2 text-left text-lg font-bold text-gray-900 hover:text-indigo-600 transition break-words"
                          >
                            <span>{displayTitle(resume)}</span>
                            <Pencil className="w-4 h-4 text-gray-300 group-hover:text-indigo-500 shrink-0" />
                          </button>
                        )}
                        <p className="text-sm text-gray-500 mt-1 break-words">
                          {formatDate(resume.created_at)}
                        </p>
                        <p className="text-gray-700 line-clamp-2 mt-1 break-words">
                          {previewJobDescription(resume.job_description)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            setExpandedId(isExpanded ? null : resume.id)
                          }
                          className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition justify-center flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                        >
                          {isExpanded ? 'Collapse' : 'View'}
                        </button>
                        <button
                          onClick={() => handleDelete(resume.id)}
                          disabled={deletingId === resume.id}
                          className="flex-1 sm:flex-none bg-red-500 hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                        >
                          {deletingId === resume.id ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            'Delete'
                          )}
                        </button>
                      </div>
                    </div>

                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isExpanded
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                      aria-hidden={!isExpanded}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-4">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-2">
                          <h3 className="text-sm font-semibold text-gray-700">
                            Tailored Resume
                          </h3>
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <button
                              onClick={() =>
                                handleDownload(resume.id, resume.tailored_resume)
                              }
                              disabled={downloadingId === resume.id}
                              className="bg-gray-100 hover:bg-gray-200 disabled:cursor-not-allowed disabled:hover:scale-100 text-gray-700 font-semibold py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-2 text-sm hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                            >
                              {downloadingId === resume.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  Downloading...
                                </>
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
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                    />
                                  </svg>
                                  Download as PDF
                                </>
                              )}
                            </button>
                            <button
                              onClick={() =>
                                handleCopy(resume.id, resume.tailored_resume)
                              }
                              disabled={copyingId === resume.id}
                              className="bg-gray-100 hover:bg-gray-200 disabled:cursor-not-allowed disabled:hover:scale-100 text-gray-700 font-semibold py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-2 text-sm hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                            >
                              {copyingId === resume.id ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  Copying...
                                </>
                              ) : copiedId === resume.id ? (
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
                        </div>
                        <pre className="whitespace-pre-wrap break-words font-sans text-gray-800 leading-relaxed rounded-lg border border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-96">
                          {resume.tailored_resume}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}