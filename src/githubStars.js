import {useEffect, useState} from 'react';

export const GITHUB_REPO_URL = 'https://github.com/autobase-tech/autobase';
const GITHUB_REPO_API = 'https://api.github.com/repos/autobase-tech/autobase';
const GITHUB_STARS_FALLBACK = 4300;
const GITHUB_STARS_CACHE_KEY = 'autobase-github-stars';
const GITHUB_STARS_CACHE_TTL_MS = 15 * 60 * 1000;

// Components that mount at the same time share one request.
let pendingRequest = null;

function readCache() {
  try {
    const cachedValue = window.sessionStorage.getItem(GITHUB_STARS_CACHE_KEY);
    const cached = cachedValue ? JSON.parse(cachedValue) : null;

    if (
      Number.isInteger(cached?.count)
      && Date.now() - cached.timestamp < GITHUB_STARS_CACHE_TTL_MS
    ) {
      return cached.count;
    }
  } catch {
    // Storage can be unavailable in privacy-focused browser modes.
  }

  return null;
}

function requestStars() {
  if (!pendingRequest) {
    pendingRequest = fetch(GITHUB_REPO_API, {
      headers: {Accept: 'application/vnd.github+json'},
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub API responded with ${response.status}`);
        return response.json();
      })
      .then((repository) => {
        if (!Number.isInteger(repository.stargazers_count)) {
          throw new Error('GitHub API returned no star count');
        }

        try {
          window.sessionStorage.setItem(GITHUB_STARS_CACHE_KEY, JSON.stringify({
            count: repository.stargazers_count,
            timestamp: Date.now(),
          }));
        } catch {
          // The live value still works even when it cannot be cached.
        }

        return repository.stargazers_count;
      })
      .finally(() => {
        pendingRequest = null;
      });
  }

  return pendingRequest;
}

export function useGithubStars() {
  const [stars, setStars] = useState({count: GITHUB_STARS_FALLBACK, isLive: false});

  useEffect(() => {
    let isActive = true;
    const cachedCount = readCache();

    if (cachedCount !== null) {
      setStars({count: cachedCount, isLive: true});
      return undefined;
    }

    requestStars()
      .then((count) => {
        if (isActive) setStars({count, isLive: true});
      })
      .catch(() => {
        // Keep the fallback value.
      });

    return () => {
      isActive = false;
    };
  }, []);

  return stars;
}

export function formatStars({count, isLive}) {
  const value = count.toLocaleString('en-US');
  return isLive ? value : `${value}+`;
}
