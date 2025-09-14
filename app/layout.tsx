import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ARIA Assistant Chat',
  description: 'Chat with your ARIA Assistant (Assistants API)'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <div className="max-w-3xl mx-auto p-4 sm:p-6">
          <header className="mb-4 sm:mb-6 flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">ARIA Assistant Chat</h1>
            <div className="text-xs text-gray-500">Assistant: <code>{process.env.ASSISTANT_ID || 'set ASSISTANT_ID'}</code></div>
          </header>
          {children}
        </div>
      </body>
    </html>
  )
}
