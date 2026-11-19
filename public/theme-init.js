// Runs before first paint on RecordLayout pages: applies a saved Paper/Carbon
// choice so the page never flashes the wrong mode. External file (not inline)
// so the Content Security Policy needs no new hash.
try {
  var t = localStorage.getItem('toledo-theme');
  if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
} catch {
  // Storage blocked (private mode, strict settings): keep the system mode.
}
