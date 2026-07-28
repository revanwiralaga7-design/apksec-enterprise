import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { QueryProvider } from '@/lib/providers'
import { AuthProvider } from '@/stores/auth'
import { Sidebar } from '@/components/layout/sidebar'

export const metadata: Metadata = {
  title: 'APKSec Enterprise | Android Security Audit Platform',
  description: 'Enterprise-grade static security analysis platform for Android applications',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-slate-50">
        <QueryProvider>
          <AuthProvider>
            <div className="flex">
              <Sidebar />
              <div className="flex-1 min-h-screen">
                {children}
              </div>
            </div>
            <Toaster position="top-center" richColors closeButton />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
