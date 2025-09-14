'use client'

import { useEffect, useRef, useState } from 'react'

type Msg = { role: 'user' | 'assistant'; content: string }
type ApiResponse = { reply?: string; error?: string; threadId?: string }

export default function Page() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: "Hi, I'm ARIA. How can I help today?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [threadId, setThreadId] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  useEffect(() => {
    // Restore existing thread from localStorage
    const saved = localStorage.getItem('aria_thread_id')
    if (saved) setThreadId(saved)
  }, [])

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')

    const next = [...messages, { role: 'user' as const, content: text }]
    setMessages(next)
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text, threadId })
      })
      const data: ApiResponse = await res.json()
      if (data.threadId && data.threadId !== threadId) {
        setThreadId(data.threadId)
        localStorage.setItem('aria_thread_id', data.threadId)
      }
      const content = data.reply || data.error || 'No reply'
      setMessages(m => [...m, { role: 'assistant', content }])
    } catch (e: any) {
      setMessages(m => [...m, { role: 'assistant', content: `Error: ${e?.message || 'unknown'}` }])
    } finally {
      setLoading(false)
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send()
  }

  function resetThread() {
    localStorage.removeItem('aria_thread_id')
    setThreadId(null)
    setMessages([{ role: 'assistant', content: "New conversation started. How can I help?" }])
  }

  return (
    <main>
      <div className="space-y-3 mb-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            <div className={`inline-block px-3 py-2 rounded-2xl text-sm sm:text-base shadow-sm ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border'}`}>
              {m.content}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="flex gap-2 mb-2">
        <input
          className="flex-1 px-3 py-2 rounded-xl border bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ask ARIA… (Ctrl/Cmd+Enter to send)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
        />
        <button
          onClick={send}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white shadow-sm disabled:opacity-50"
        >
          {loading ? '…' : 'Send'}
        </button>
      </div>
      <div className="text-xs text-gray-500 flex items-center gap-3">
        <span>Thread: {threadId ? <code>{threadId}</code> : 'new will be created'}</span>
        <button onClick={resetThread} className="underline">Reset</button>
      </div>

      <p className="mt-2 text-xs text-gray-500">Uses OpenAI Assistants API with your Assistant ID on the backend.</p>
    </main>
  )
}
