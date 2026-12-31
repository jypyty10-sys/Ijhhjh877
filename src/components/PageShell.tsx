import type { ReactNode } from 'react'
import { SiteHeader } from './SiteHeader'

export function PageShell({
  children,
  width = 'wide',
}: {
  children: ReactNode
  width?: 'wide' | 'narrow'
}) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader variant="page" />
      <main
        className={`mx-auto w-full flex-1 px-5 py-9 sm:px-8 sm:py-14 ${
          width === 'narrow' ? 'max-w-2xl' : 'max-w-6xl'
        }`}
      >
        {children}
      </main>
      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 text-xs text-dark/45 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dark/10 pt-5">
          <span className="script text-lg text-dark/70">My Santa</span>
          <span>Secret Santa, beautifully done.</span>
        </div>
      </footer>
    </div>
  )
}
