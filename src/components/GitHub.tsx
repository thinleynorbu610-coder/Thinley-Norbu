import { ArrowUpRight, RefreshCw, Star, TriangleAlert } from 'lucide-react';
import { github, type Repo } from '@/data/github';
import { useGithubRepos, type GithubErrorKind } from '@/hooks/useGithubRepos';
import { useInView } from '@/hooks/useInView';
import { cn } from '@/utils/cn';
import { isPlaceholder } from '@/utils/links';
import { GithubIcon } from './icons';
import { Reveal, SectionHeading } from './Reveal';

/** A few recognisable language colours; anything else gets a neutral dot. */
const LANG_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#8b5cf6',
  Python: '#3572a5',
  Java: '#b07219',
  PHP: '#8892bf',
  'C++': '#f34b7d',
  C: '#9aa0a6',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Vue: '#41b883',
  Dart: '#00b4ab',
};

const ERRORS: Record<GithubErrorKind, string> = {
  'rate-limit': 'GitHub’s hourly limit for anonymous requests has been reached.',
  'not-found': 'That GitHub username could not be found.',
  network: 'GitHub could not be reached — check your connection.',
  unknown: 'GitHub returned an unexpected response.',
};

function formatDate(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en', { month: 'short', year: 'numeric' });
}

export default function GitHub() {
  const [ref, near] = useInView<HTMLElement>({ rootMargin: '500px 0px', once: true });
  const { status, repos, source, error, retry } = useGithubRepos(near);
  const profileOk = !isPlaceholder(github.username);
  const loading = status === 'idle' || status === 'loading';
  const hasRepos = repos.length > 0;

  return (
    <section id="github" ref={ref} aria-labelledby="github-title" className="section-pad scroll-mt-0 bg-paper py-[clamp(5rem,12vw,11rem)] text-ink transition-colors duration-300">
      <div className="container-wide">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)] lg:items-center">
          <SectionHeading
            id="github-title"
            index="04"
            eyebrow="GitHub"
            tone="light"
            title={
              <>
                Code in
                <br />
                <span className="serif-italic normal-case text-accent">the open.</span>
              </>
            }
            intro="My most recently updated public repositories, pulled live from GitHub."
          />
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between lg:flex-col lg:items-end">
            <Reveal className="w-full max-w-[20rem] sm:max-w-[15rem] lg:max-w-[20rem]">
              <img
                src="/images/github-art.png"
                alt="A colorful mechanic character holding a wrench beside a red gear."
                width={768}
                height={789}
                loading="lazy"
                decoding="async"
                className="h-auto w-full object-contain"
              />
            </Reveal>
            <Reveal>
              {profileOk ? (
                <a
                  href={`https://github.com/${github.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-6 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-accent hover:text-white"
                >
                  <GithubIcon size={18} />
                  @{github.username}
                  <ArrowUpRight size={16} aria-hidden="true" />
                  <span className="sr-only-text"> (opens in a new tab)</span>
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex h-12 cursor-not-allowed items-center gap-2.5 rounded-full px-6 font-mono text-xs uppercase tracking-[0.14em] text-mute ring-1 ring-ink/20"
                >
                  <GithubIcon size={18} />
                  Profile link coming soon
                </span>
              )}
            </Reveal>
          </div>
        </div>

        {/* status line (announced politely to assistive tech) */}
        <div className="mt-12 min-h-[3.25rem]" aria-live="polite">
          {status === 'placeholder' && (
            <Notice>
              <b className="font-semibold text-ink">Sample entries.</b> No GitHub account is connected yet, so these cards are placeholders.
            </Notice>
          )}
          {status === 'error' && error && (
            <Notice tone="warn" action={<RetryButton onClick={retry} />}>
              {ERRORS[error]} {source === 'cache' ? 'Showing the last results saved in this browser.' : hasRepos ? 'Showing saved examples instead.' : ''}
            </Notice>
          )}
          {status === 'ready' && source === 'cache' && <p className="eyebrow">Loaded from this browser’s cache · refreshes every {github.cacheMinutes} min</p>}
        </div>

        <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy={loading}>
          {loading
            ? Array.from({ length: Math.min(github.maxRepos, 6) }).map((_, i) => <Skeleton key={i} />)
            : repos.map((r, i) => <RepoCard key={r.name} repo={r} index={i} sample={status === 'placeholder'} />)}
        </ul>

        {!loading && !hasRepos && (
          <p className="mt-6 text-mute">No public repositories to show yet.</p>
        )}
      </div>
    </section>
  );
}

function Notice({ children, action, tone = 'info' }: { children: React.ReactNode; action?: React.ReactNode; tone?: 'info' | 'warn' }) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm leading-snug ring-1',
        tone === 'warn' ? 'bg-accent/10 text-ink ring-accent/40' : 'bg-ink/5 text-ink-2 ring-ink/10',
      )}
    >
      <p className="flex items-start gap-2.5">
        {tone === 'warn' && <TriangleAlert size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />}
        <span>{children}</span>
      </p>
      {action}
    </div>
  );
}

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-paper hover:bg-accent hover:text-white"
    >
      <RefreshCw size={14} aria-hidden="true" /> Retry
    </button>
  );
}

function Skeleton() {
  return (
    <li aria-hidden="true" className="h-[13.5rem] animate-pulse rounded-3xl bg-ink/[0.045] p-6 ring-1 ring-ink/10">
      <div className="h-5 w-2/5 rounded bg-ink/10" />
      <div className="mt-5 h-3 w-full rounded bg-ink/10" />
      <div className="mt-2.5 h-3 w-4/5 rounded bg-ink/10" />
      <div className="mt-2.5 h-3 w-3/5 rounded bg-ink/10" />
    </li>
  );
}

function RepoCard({ repo: r, index, sample }: { repo: Repo; index: number; sample: boolean }) {
  const linked = !isPlaceholder(r.url) && !sample;
  const updated = formatDate(r.updatedAt);
  const inner = (
    <>
      <div className="flex items-start justify-between gap-4">
        <h3 className="break-words font-mono text-[1.05rem] font-medium leading-snug text-ink">{r.name}</h3>
        {linked ? (
          <ArrowUpRight size={20} className="mt-0.5 shrink-0 text-mute transition-all duration-300 group-hover/repo:-translate-y-0.5 group-hover/repo:translate-x-0.5 group-hover/repo:text-accent" aria-hidden="true" />
        ) : (
          <span className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-mute ring-1 ring-ink/20">Sample</span>
        )}
      </div>
      <p className="mt-4 line-clamp-3 flex-1 text-[0.95rem] leading-relaxed text-ink-2">{r.description ?? 'No description provided.'}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-mute">
        {r.language && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLORS[r.language] ?? '#8a8a92' }} />
            {r.language}
          </span>
        )}
        {typeof r.stars === 'number' && r.stars > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <Star size={13} aria-hidden="true" /> {r.stars}
            <span className="sr-only-text"> stars</span>
          </span>
        )}
        {updated && <span>Updated {updated}</span>}
      </div>
    </>
  );

  const card =
    'group/repo flex h-full min-h-[13.5rem] flex-col rounded-3xl bg-ink/[0.035] p-6 ring-1 ring-ink/10 transition-[background-color,box-shadow,transform] duration-500';
  return (
    <Reveal as="li" className="flex" delay={(index % 3) * 0.12} y={50} x={[-120, 0, 120][index % 3]} scale={0.9}>
      {linked ? (
        <a
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(card, 'w-full hover:-translate-y-1 hover:bg-ink/[0.08] hover:ring-accent/60')}
        >
          {inner}
          <span className="sr-only-text">(opens on GitHub in a new tab)</span>
        </a>
      ) : (
        <div className={cn(card, 'w-full')}>{inner}</div>
      )}
    </Reveal>
  );
}
