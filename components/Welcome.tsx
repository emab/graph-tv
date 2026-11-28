import { SearchCredits } from '@/components/SearchCredits';

export const Welcome = () => (
  <div className="mx-auto max-w-5xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
    <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-slate-900/45 px-6 py-10 text-center shadow-2xl shadow-black/10 backdrop-blur sm:px-12 sm:py-14">
      <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-cyan-300/[0.08] blur-3xl" />
      <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        TV show ratings by episode and season
      </h2>
      <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
        Search a show to compare episode ratings across its seasons.
      </p>
      <div className="relative mt-7 border-t border-white/[0.07] pt-5">
        <SearchCredits />
      </div>
    </div>
  </div>
);
