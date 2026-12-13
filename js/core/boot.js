
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
if (ownerConfig.adTop) {
  const s = document.getElementById("ad-top-slot");
  s.innerHTML = ownerConfig.adTop;
  s.querySelectorAll("script").forEach(o => { const n = document.createElement("script"); n.text = o.text; Array.from(o.attributes).forEach(a => n.setAttribute(a.name, a.value)); o.parentNode.replaceChild(n, o); });
}
renderFeed();
