import type { DocLink } from '../data/links.ts';
import { card } from './ui.ts';

export function Links({ links }: { links: readonly DocLink[] }) {
  return (
    <nav className="grid gap-4 sm:grid-cols-3" aria-label="Documentation">
      {links.map(({ title, description, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${card} group block transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:hover:border-indigo-500`}
        >
          <span className="flex items-center justify-between font-semibold">
            {title}
            <span
              className="text-indigo-500 transition group-hover:translate-x-1"
              aria-hidden="true"
            >
              →
            </span>
          </span>
          <span className="mt-2 block text-sm text-slate-600 dark:text-slate-400">
            {description}
          </span>
        </a>
      ))}
    </nav>
  );
}
