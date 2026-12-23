import { Check, Landmark, Search } from 'lucide-react';

/**
 * Purely decorative floating glassmorphic illustrations flanking the hero
 * on desktop viewports (hidden on mobile/tablet so content stays uncluttered).
 */
export function HeroDecorations() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle flowing pastel lavender ribbons */}
      <svg
        className="absolute -left-24 top-10 h-72 w-96 text-violet-300/35 dark:text-violet-600/20"
        viewBox="0 0 400 300"
        fill="none"
      >
        <path
          d="M-20 180 C80 40, 220 280, 380 120"
          stroke="currentColor"
          strokeWidth="44"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="absolute -right-24 top-6 h-72 w-96 text-indigo-300/35 dark:text-indigo-500/20"
        viewBox="0 0 400 300"
        fill="none"
      >
        <path
          d="M20 240 C160 60, 260 220, 420 50"
          stroke="currentColor"
          strokeWidth="48"
          strokeLinecap="round"
        />
      </svg>

      {/* Subtle sparkle dots */}
      <div className="hidden lg:block">
        <span className="absolute left-[14%] top-[28%] h-2 w-2 rounded-full bg-violet-400/50" />
        <span className="absolute left-[18%] top-[62%] h-1.5 w-1.5 rounded-full bg-indigo-400/45" />
        <span className="absolute left-[22%] top-[34%] h-1.5 w-1.5 rounded-full bg-purple-400/40" />
        <span className="absolute right-[16%] top-[26%] h-2 w-2 rounded-full bg-indigo-400/45" />
        <span className="absolute right-[21%] top-[60%] h-1.5 w-1.5 rounded-full bg-violet-400/40" />
      </div>

      {/* Left floating glass card: Registry Building + Magnifying Glass */}
      <div className="hero-float-left absolute left-[3%] top-[20%] hidden xl:left-[5%] lg:block">
        <div className="relative h-36 w-28 rounded-3xl border border-white/80 bg-white/75 p-4 shadow-xl shadow-violet-900/10 backdrop-blur-md dark:border-white/15 dark:bg-slate-800/65 dark:shadow-black/30">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 shadow-inner dark:from-violet-900/60 dark:to-indigo-900/60 dark:text-violet-300">
            <Landmark className="h-6 w-6" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-2 w-full rounded-full bg-violet-200/75 dark:bg-violet-500/30" />
            <div className="h-2 w-4/5 rounded-full bg-slate-200/80 dark:bg-slate-600/50" />
            <div className="h-2 w-3/5 rounded-full bg-slate-200/70 dark:bg-slate-600/40" />
          </div>

          {/* Floating magnifying glass accent */}
          <div className="absolute -bottom-3 -right-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/90 bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-600/30">
            <Search className="h-5 w-5" />
          </div>
        </div>

        {/* Tiny 4-point sparkle */}
        <svg
          className="absolute -right-8 -top-3 h-5 w-5 text-violet-500/80"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
        </svg>
      </div>

      {/* Right floating glass card: Verified Checklist Document */}
      <div className="hero-float-right absolute right-[3%] top-[24%] hidden xl:right-[5%] lg:block">
        <div className="relative h-32 w-28 rounded-3xl border border-white/80 bg-white/75 p-4 shadow-xl shadow-indigo-900/10 backdrop-blur-md dark:border-white/15 dark:bg-slate-800/65 dark:shadow-black/30">
          <div className="space-y-2.5 pt-1">
            <div className="h-2.5 w-4/5 rounded-full bg-indigo-200/80 dark:bg-indigo-500/35" />
            <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-600/50" />
            <div className="h-2 w-11/12 rounded-full bg-slate-200/75 dark:bg-slate-600/45" />
            <div className="h-2 w-3/4 rounded-full bg-slate-200/70 dark:bg-slate-600/40" />
          </div>

          {/* Floating verified badge */}
          <div className="absolute -bottom-3 -left-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 dark:border-slate-800">
            <Check className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>
      </div>
    </div>
  );
}
