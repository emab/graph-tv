import { FaGithub } from 'react-icons/fa';
import Image from 'next/image';

export const FloatingLinks = () => (
  <div className="fixed bottom-0 right-0 z-30 m-4 flex gap-2 text-xl">
    <a
      href="https://github.com/emab/graph-tv"
      target="_blank"
      rel="noreferrer"
      title="Check out the source code on GitHub!"
      className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-slate-900/80 text-slate-400 shadow-lg backdrop-blur transition hover:border-cyan-200/20 hover:text-cyan-100"
    >
      <FaGithub />
    </a>
    <a
      href="https://blog.devbrown.com/projects/"
      target="_blank"
      rel="noreferrer"
      title="My other projects"
      className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-slate-900/80 text-slate-400 shadow-lg backdrop-blur transition hover:border-cyan-200/20 hover:text-cyan-100"
    >
      <Image
        src="/android-chrome-192x192.png"
        alt="My logo"
        width={22}
        height={22}
      />
    </a>
  </div>
);
