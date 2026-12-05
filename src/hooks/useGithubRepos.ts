import { useCallback, useEffect, useState } from 'react';
import { github, type Repo } from '@/data/github';
import { isPlaceholder } from '@/utils/links';

export type GithubStatus = 'idle' | 'loading' | 'ready' | 'placeholder' | 'error';
export type GithubErrorKind = 'rate-limit' | 'not-found' | 'network' | 'unknown';

export interface GithubState {
  status: GithubStatus;
  repos: Repo[];
  /** Where `repos` came from. `fallback` = the hand-written list in src/data/github.ts. */
  source: 'live' | 'cache' | 'fallback';
  error: GithubErrorKind | null;
  /** Ask again (bypasses the cache). */
  retry: () => void;
}

interface ApiRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
  pushed_at: string | null;
  updated_at: string;
  fork: boolean;
  archived: boolean;
}

// v2: descriptions/hidden repos from src/data/github.ts are applied before caching
const CACHE_KEY = (u: string) => `gh-repos:v2:${u.toLowerCase()}`;

interface CacheEntry {
  at: number;
  repos: Repo[];
}

function readCache(user: string): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY(user));
    return raw ? (JSON.parse(raw) as CacheEntry) : null;
  } catch {
    return null;
  }
}

function writeCache(user: string, repos: Repo[]) {
  try {
    localStorage.setItem(CACHE_KEY(user), JSON.stringify({ at: Date.now(), repos } satisfies CacheEntry));
  } catch {
    /* storage may be unavailable (private mode) — caching is only an optimisation */
  }
}

class GithubError extends Error {
  constructor(public kind: GithubErrorKind) {
    super(kind);
  }
}

async function fetchRepos(user: string, signal: AbortSignal): Promise<Repo[]> {
  let res: Response;
  try {
    // Official public REST endpoint, unauthenticated: no token ever ships in the frontend.
    res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed&type=owner`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new GithubError('network');
  }
  if (res.status === 404) throw new GithubError('not-found');
  if (res.status === 403 || res.status === 429) {
    // GitHub answers 403/429 with x-ratelimit-remaining: 0 when the hourly allowance is spent.
    throw new GithubError('rate-limit');
  }
  if (!res.ok) throw new GithubError('unknown');

  const data = (await res.json()) as ApiRepo[];
  return data
    .filter((r) => (github.includeForks || !r.fork) && !r.archived && !github.hideRepos.includes(r.name))
    .slice(0, github.maxRepos)
    .map((r) => ({
      name: r.name,
      description: github.descriptions[r.name] ?? r.description,
      language: r.language,
      url: r.html_url,
      stars: r.stargazers_count,
      updatedAt: r.pushed_at ?? r.updated_at,
    }));
}

/**
 * Loads the public repositories of `github.username`.
 * - nothing is requested until `enabled` is true (the section scrolls near the viewport)
 * - results are cached in localStorage for `github.cacheMinutes`
 * - on failure the stale cache, then `github.fallbackRepos`, are shown, together with a reason
 * - a placeholder username never triggers a request
 */
export function useGithubRepos(enabled: boolean): GithubState {
  const [state, setState] = useState<Omit<GithubState, 'retry'>>({
    status: 'idle',
    repos: [],
    source: 'fallback',
    error: null,
  });
  const [nonce, setNonce] = useState(0);
  const retry = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) return;
    const user = github.username;

    if (isPlaceholder(user)) {
      setState({ status: 'placeholder', repos: github.fallbackRepos, source: 'fallback', error: null });
      return;
    }

    const cached = readCache(user);
    const fresh = cached && Date.now() - cached.at < github.cacheMinutes * 60_000;
    if (fresh && nonce === 0) {
      setState({ status: 'ready', repos: cached.repos, source: 'cache', error: null });
      return;
    }

    const ctrl = new AbortController();
    setState((s) => ({ ...s, status: 'loading', error: null }));
    fetchRepos(user, ctrl.signal)
      .then((repos) => {
        writeCache(user, repos);
        setState({ status: 'ready', repos, source: 'live', error: null });
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        const kind = e instanceof GithubError ? e.kind : 'unknown';
        const stale = cached?.repos;
        setState({
          status: 'error',
          repos: stale?.length ? stale : github.fallbackRepos,
          source: stale?.length ? 'cache' : 'fallback',
          error: kind,
        });
      });
    return () => ctrl.abort();
  }, [enabled, nonce]);

  return { ...state, retry };
}
