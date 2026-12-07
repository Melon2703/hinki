export function navigateOffline(href: string, replace = false) {
  if (navigator.onLine || !navigator.serviceWorker?.controller) return false;
  if (replace) location.replace(href);
  else location.assign(href);
  return true;
}
