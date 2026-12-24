import { useEffect, useState } from 'react';

export function parseHashRoute(hash = window.location.hash) {
  const value = hash.replace(/^#/, '');
  if (value.startsWith('/')) {
    const cleaned = value.slice(1);
    const [path, ...rest] = cleaned.split('/');
    return { path: `/${path || ''}`, anchor: rest.join('/') };
  }
  return { path: '/', anchor: value };
}

export function navigate(path) {
  const next = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = next;
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHashRoute());

  useEffect(() => {
    const handleHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return route;
}

const routeOrder = ['/', '/dashboard'];
let lastPath = typeof window !== 'undefined' ? parseHashRoute().path : '/';

export function useRouteDirection(path) {
  const [direction, setDirection] = useState('forward');
  useEffect(() => {
    if (path === lastPath) return;
    const lastIndex = routeOrder.indexOf(lastPath);
    const nextIndex = routeOrder.indexOf(path);
    setDirection(nextIndex >= lastIndex ? 'forward' : 'back');
    lastPath = path;
  }, [path]);
  return direction;
}
