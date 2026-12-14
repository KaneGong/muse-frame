import {browserLanguage} from './language.mjs';

const desktop = document.body.dataset.photographyUi === '1';
if (desktop && browserLanguage(localStorage, navigator.languages) === 'zh-CN') {
  document.body.dataset.photography = '1';
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./studio-next.css', import.meta.url).href;
  document.head.append(style);
  await import('./photography.mjs');
} else {
  // Preserve cache-busting for isolated previews of the classic editor.
  await import('./classic.mjs' + new URL(import.meta.url).search);
}
