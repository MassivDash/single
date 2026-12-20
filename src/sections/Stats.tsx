import { card, cardTitle, code } from './ui.ts';

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <dt className="text-sm text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className={`text-4xl font-bold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}

/** What this page cost to load: one file, and how many network requests after it. */
export function Stats({ requests }: { requests: number }) {
  const ok = requests === 0;
  return (
    <section className={card} aria-labelledby="stats-title">
      <h2 id="stats-title" className={cardTitle}>
        This page
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <Stat label="Files" value="1" tone="text-slate-900 dark:text-white" />
        <Stat
          label="Network requests"
          value={String(requests)}
          tone={
            ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
          }
        />
      </dl>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
        {ok ? (
          'Everything is inside this one file.'
        ) : (
          <>
            The dev server loads modules separately. Run <code className={code}>npm run build</code>{' '}
            and open dist/index.html to see 0.
          </>
        )}
      </p>
    </section>
  );
}
