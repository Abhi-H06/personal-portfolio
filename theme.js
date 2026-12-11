/* Corporate light by default, retain visitor preference if storage is available. */
(() => {
  let mode='light';try{if(localStorage.getItem('obsidian-v9-theme')==='dark')mode='dark'}catch{}
  document.documentElement.dataset.theme=mode;
  function render(){document.querySelectorAll('[data-theme-toggle]').forEach(b=>{const light=document.documentElement.dataset.theme==='light';b.textContent=light?'☾':'☼';b.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');b.setAttribute('aria-pressed',String(light));b.title=light?'Dark theme':'Light theme'});const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=document.documentElement.dataset.theme==='light'?'#ffffff':'#000000';}
  document.addEventListener('DOMContentLoaded',()=>{render();document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=next;try{localStorage.setItem('obsidian-v9-theme',next)}catch{}render()}))});
})();
