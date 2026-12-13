
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

function applyAds() {
  if (ownerConfig.adTop) {
    ["ad-top-slot", "desktop-ad-slot"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = ownerConfig.adTop;
      el.querySelectorAll("script").forEach(o => {
        const n = document.createElement("script");
        n.text = o.text;
        Array.from(o.attributes).forEach(a => n.setAttribute(a.name, a.value));
        o.parentNode.replaceChild(n, o);
      });
    });
  }
}

applyAds();
renderFeed();
pullGlobalConfig();
