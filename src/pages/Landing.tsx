import {
  ArrowRight,
  Calendar,
  Check,
  Gift,
  Heart,
  Mail,
  Shuffle,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { Snowfall } from '../components/Snowfall'
import { Santa } from '../components/Santa'

const steps = [
  {
    number: '01',
    title: 'Create Your Event',
    text: 'Name your exchange, set a date and a gift budget. It takes about a minute.',
    icon: Calendar,
  },
  {
    number: '02',
    title: 'Invite Your Friends',
    text: 'Share one link. Everyone joins, adds a wishlist and waits for the magic.',
    icon: Mail,
  },
  {
    number: '03',
    title: 'Discover Your Santa',
    text: 'Names are drawn at random, in private. Nobody draws themselves — ever.',
    icon: Gift,
  },
]

const reasons = [
  {
    title: 'Easy event creation',
    text: 'A guided setup for the date, the budget and the guest list.',
    icon: Sparkles,
  },
  {
    title: 'Private random assignments',
    text: 'A sealed draw: only you ever see who you are buying for.',
    icon: Shuffle,
  },
  {
    title: 'Simple invitations',
    text: 'One tap to copy a link, one tap to join. No accounts to chase.',
    icon: Mail,
  },
  {
    title: 'Personalised wishlists',
    text: 'Everyone lists what they love, so the gifts always land.',
    icon: Heart,
  },
  {
    title: 'Fun group experiences',
    text: 'Countdowns, reveals and a little festive drama for the group.',
    icon: Users,
  },
]

function Orbits() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 760"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
    >
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.4">
        <ellipse cx="600" cy="470" rx="470" ry="210" />
        <ellipse cx="600" cy="500" rx="560" ry="270" />
      </g>
      <circle cx="150" cy="560" r="5" fill="#FFFFFF" fillOpacity="0.55" />
      <circle cx="1010" cy="620" r="6" fill="#FFFFFF" fillOpacity="0.6" />
      <circle cx="300" cy="352" r="4" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="905" cy="300" r="4" fill="#FFFFFF" fillOpacity="0.35" />
    </svg>
  )
}

export function Landing() {
  return (
    <div className="min-h-screen bg-stage">
      {/* ---------------- hero ---------------- */}
      <section className="px-2.5 pb-2.5 pt-2.5 sm:px-5 sm:pb-5 sm:pt-5">
        <div className="hero-red @container relative mx-auto max-w-[1280px] overflow-hidden rounded-[26px] shadow-[0_40px_90px_-50px_rgba(80,10,16,0.65)] sm:rounded-[34px]">
          <div aria-hidden className="hero-vignette pointer-events-none absolute inset-0" />
          <Orbits />
          <Snowfall count={44} />

          <SiteHeader variant="hero" />

          <div className="relative z-10 flex flex-col items-center px-5 pb-9 sm:px-8 lg:block lg:min-h-[700px] lg:px-0 lg:pb-0">
            <h1 className="display mt-7 text-center text-[17vw] text-white drop-shadow-[0_18px_40px_rgba(90,8,15,0.35)] lg:absolute lg:inset-x-0 lg:top-[11%] lg:mt-0 lg:whitespace-nowrap lg:text-[18cqw]">
              Secret Santa
            </h1>

            <div className="pointer-events-none relative z-20 -mt-10 aspect-[3/4] h-[46vh] max-h-[400px] min-h-[300px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mx-auto lg:mt-0 lg:h-[76%] lg:max-h-none">
              <div className="santa-float h-full w-full">
                <Santa className="h-full w-full drop-shadow-[0_36px_60px_rgba(80,8,14,0.45)]" />
              </div>
            </div>

            <div className="relative z-20 mt-7 w-full max-w-[19rem] text-center sm:max-w-sm lg:absolute lg:right-[6.5%] lg:top-[54%] lg:mt-0 lg:w-[19rem] lg:text-left">
              <h2 className="display text-[1.75rem] leading-[1.05] text-white sm:text-[2rem]">
                Invite friends
                <br />
                and family
              </h2>
              <p className="mt-3 text-[0.82rem] leading-relaxed text-white/80">
                Bring everyone together for a fun and simple Secret Santa gift exchange. Make every
                celebration more joyful and memorable.
              </p>
              <a
                href="#/login?mode=join"
                className="mt-3 inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
              >
                Invite friends
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
              </a>
            </div>

            <a
              href="#/create"
              className="btn btn-white relative z-30 mt-8 w-fit px-7 py-4 text-base font-semibold shadow-[0_22px_50px_-18px_rgba(70,6,12,0.7)] lg:absolute lg:inset-x-0 lg:bottom-[6%] lg:mx-auto lg:mt-0 lg:px-9 lg:py-[1.15rem] lg:text-lg"
            >
              Create Secret Santa
            </a>

            {/* reference's floating detail labels */}
            <div aria-hidden className="pointer-events-none absolute left-[15%] top-[58%] hidden xl:block">
              <div className="flex h-[92px] w-[92px] -rotate-6 items-center justify-center rounded-full border border-white/25 bg-white/5 text-center text-[0.62rem] font-semibold uppercase leading-tight tracking-[0.16em] text-white/80 backdrop-blur-sm">
                Gift
                <br />
                Ideas
              </div>
            </div>
            <div aria-hidden className="pointer-events-none absolute left-[21%] top-[74%] hidden xl:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25">
                <Star className="h-4 w-4 text-white/80" strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow text-brand">Three little steps</span>
          <h2 className="display mt-3 text-[clamp(2.4rem,6vw,3.9rem)] text-dark">
            How Secret Santa Works
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-dark/65">
            From a blank page to a sealed draw in under two minutes — and nobody has to organise the
            names by hand.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="group relative overflow-hidden rounded-[26px] border border-dark/10 bg-white p-6 shadow-[0_30px_60px_-50px_rgba(90,8,15,0.6)] transition-transform duration-500 hover:-translate-y-1 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="display text-[2.6rem] text-brand/25">{step.number}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/8 text-brand">
                  <step.icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-dark">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-dark/60">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- why ---------------- */}
      <section id="why" className="border-y border-dark/10 bg-[#FFF3EA]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <span className="eyebrow text-brand">Why My Santa</span>
              <h2 className="display mt-3 text-[clamp(2.4rem,6vw,3.9rem)] text-dark">
                Make Christmas More Magical
              </h2>
              <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-dark/65">
                Everything the group needs, and nothing it doesn't — wrapped in a design that feels
                like Christmas morning.
              </p>
              <div className="mt-7 flex items-center gap-3 text-sm text-dark/55">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Check className="h-4 w-4" strokeWidth={2.6} />
                </span>
                Free for families, friends and classes
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {reasons.map((reason) => (
                <li
                  key={reason.title}
                  className="rounded-2xl border border-dark/10 bg-white/70 p-5 transition-colors hover:border-brand/30 hover:bg-white"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <reason.icon className="h-[1.05rem] w-[1.05rem]" strokeWidth={2} />
                  </span>
                  <h3 className="mt-3 text-[0.95rem] font-semibold text-dark">{reason.title}</h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-dark/60">{reason.text}</p>
                </li>
              ))}
              <li className="flex items-center gap-3 rounded-2xl border border-dashed border-brand/25 p-5 text-sm text-dark/60">
                <Wallet className="h-5 w-5 text-brand" strokeWidth={1.8} />
                Set a budget everyone is happy with.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- final cta ---------------- */}
      <section className="px-2.5 py-6 sm:px-5 sm:py-8">
        <div className="hero-red relative mx-auto max-w-[1280px] overflow-hidden rounded-[26px] px-6 py-16 text-center shadow-[0_40px_90px_-60px_rgba(80,10,16,0.65)] sm:rounded-[34px] sm:py-20">
          <div aria-hidden className="hero-vignette pointer-events-none absolute inset-0" />
          <Snowfall count={26} />
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="script text-2xl text-white/80">One more thing</span>
            <h2 className="display mt-2 text-[clamp(2.2rem,6.4vw,3.9rem)] text-white">
              Ready for a Little Christmas Magic?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/80">
              Bring your friends and family together and create unforgettable Christmas memories.
            </p>
            <a href="#/create" className="btn btn-white mt-8 px-8 py-4 text-base font-semibold">
              Create Your Secret Santa
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </a>
          </div>
        </div>
      </section>

      {/* ---------------- footer ---------------- */}
      <footer className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 pb-10 pt-4 text-center sm:flex-row sm:justify-between sm:px-8 sm:text-left">
        <div>
          <span className="script text-2xl text-dark">My Santa</span>
          <p className="mt-1 text-xs text-dark/50">Secret Santa, beautifully done.</p>
        </div>
        <nav className="flex items-center gap-5 text-xs font-medium text-dark/55" aria-label="Footer">
          <a className="transition-colors hover:text-dark" href="#/login">
            Log In
          </a>
          <a className="transition-colors hover:text-dark" href="#/create">
            Create an event
          </a>
          <a className="transition-colors hover:text-dark" href="#/dashboard">
            My events
          </a>
        </nav>
      </footer>
    </div>
  )
}
