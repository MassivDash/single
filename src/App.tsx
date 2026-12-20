import { docLinks } from './data/links.ts';
import { countNetworkRequests } from './lib/page-stats.ts';
import { Counter } from './sections/Counter.tsx';
import { Links } from './sections/Links.tsx';
import { Stats } from './sections/Stats.tsx';

const browserCountRequests = (): number =>
  countNetworkRequests(performance.getEntriesByType('resource'));

/** Composes the sections; holds no logic of its own. The browser dependency is injectable for tests. */
export function App({ countRequests = browserCountRequests }: { countRequests?: () => number }) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Counter />
        <Stats requests={countRequests()} />
      </div>
      <Links links={docLinks} />
    </div>
  );
}
