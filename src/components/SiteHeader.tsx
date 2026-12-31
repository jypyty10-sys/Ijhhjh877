import { Brand } from './Brand'
import { currentUser, signOut, useStore } from '../lib/store'

export function SiteHeader({ variant = 'hero' }: { variant?: 'hero' | 'page' }) {
  const store = useStore()
  const user = currentUser(store)
  const onHero = variant === 'hero'

  return (
    <header
      className={
        onHero
          ? 'relative z-30 flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-7'
          : 'sticky top-0 z-30 border-b border-dark/10 bg-cream/90 backdrop-blur-md'
      }
    >
      <div className={onHero ? '' : 'mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8'}>
        <div className="flex items-center gap-3">
          <Brand tone={onHero ? 'light' : 'dark'} />
        </div>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main">
          {user ? (
            <>
              <a
                href="#/dashboard"
                className={`btn hidden px-4 py-2 text-sm sm:inline-flex ${
                  onHero ? 'btn-outline' : 'btn-quiet'
                }`}
              >
                My Events
              </a>
              <a
                href="#/dashboard"
                aria-label="My events"
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold sm:hidden ${
                  onHero ? 'bg-white/15 text-white' : 'bg-brand/10 text-dark'
                }`}
              >
                {user.name.slice(0, 1).toUpperCase()}
              </a>
              <button
                type="button"
                onClick={signOut}
                className={`text-sm font-medium underline-offset-4 hover:underline ${
                  onHero ? 'text-white/75' : 'text-dark/60'
                }`}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <a
                href="#/login"
                className={`btn px-4 py-2 text-sm sm:px-5 ${onHero ? 'btn-outline' : 'btn-quiet'}`}
              >
                Log In
              </a>
              <a
                href="#/login?mode=join"
                className={`btn px-4 py-2 text-sm sm:px-5 ${onHero ? 'btn-white' : 'btn-red'}`}
              >
                Join
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
