/**
 * Zero-install Browser Bookmarklet for 1-click Threads post capture on Desktop / Mobile Safari.
 * When clicked on any threads.com / threads.net page, it extracts the current post URL + visible
 * post text right inside the page DOM (bypassing cross-origin restrictions completely) and sends
 * it directly into the user's local Web PWA at https://andyhhsu.github.io/threadfolio/app/.
 */
export const WEB_PWA_URL = 'https://andyhhsu.github.io/threadfolio/app/';

const BOOKMARKLET_SOURCE = [
  '(function(){',
  'var app="' + WEB_PWA_URL + '";',
  'var u=location.href;',
  'if(!/threads\\.(com|net)/i.test(u)){window.open(app,"_blank");return;}',
  'var t="";',
  'var sel=window.getSelection?String(window.getSelection()).trim():"";',
  'if(sel.length>4){t=sel;}',
  'if(!t){var m=document.querySelector(\'meta[property="og:description"]\');if(m&&m.content)t=m.content.trim();}',
  'if(!t){var a=document.querySelector("article")||document.querySelector(\'[data-pressable-container="true"]\');if(a&&a.innerText)t=a.innerText.trim();}',
  't=t.replace(/^(?:\\d+[.,]?\\d*[KMB]?\\s+(?:likes?|replies|reposts?|views?)\\s*[•·,—–-]\\s*)+/i,"").slice(0,650);',
  'window.open(app+"?save="+encodeURIComponent(u)+(t?"&text="+encodeURIComponent(t):""),"cuijian_pwa");',
  '})();',
].join('');

export const BOOKMARKLET_HREF = `javascript:${BOOKMARKLET_SOURCE}`;
