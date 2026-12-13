
function requireAccount() {
  if (user.registered) return true;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="padding-bottom:28px;"><div class="drawer-head"><span>Join Triangle Rockers</span></div>
    <div style="padding:16px 0; display:flex; flex-direction:column; gap:12px;">
      <p style="font-size:13px; color:#a1a1aa;">Create a free account in 5 seconds to keep watching, follow creators, and chat live.</p>
      <input id="reg-name" placeholder="Your Name"><input id="reg-user" placeholder="Username (e.g. @alex_01)">
      <button class="primary-btn" onclick="finishReg()">Continue</button></div></div>`;
  layer.classList.add("open"); return false;
}
function finishReg() {
  const fn = document.getElementById("reg-name").value.trim(), un = document.getElementById("reg-user").value.trim();
  if (!fn || !un) return alert("Enter name and username.");
  user.registered = true; user.fullname = fn; user.username = un.startsWith("@") ? un : "@" + un; saveAll();
  document.getElementById("modal-layer").classList.remove("open"); enableSystemNotifs();
  trackEvent("SIGNUP", `Registered ${user.fullname} (${user.username})`, "users.txt");
}
function toggleDataSaver() { dataSaver = !dataSaver; saveAll(); document.getElementById("data-saver-btn").innerText = dataSaver ? "Saver: ON" : "Saver: OFF"; renderFeed(); }
function togglePlayVideo(v) { const ic = v.parentElement.querySelector(".play-overlay"); if (v.paused) { v.play(); ic.classList.remove("show"); } else { v.pause(); ic.classList.add("show"); } }
function injectAd(el, code) {
  if (!el || !code) return; el.innerHTML = code;
  el.querySelectorAll("script").forEach(o => { const n = document.createElement("script"); n.text = o.text; Array.from(o.attributes).forEach(a => n.setAttribute(a.name, a.value)); o.parentNode.replaceChild(n, o); });
}
function renderFeed() {
  const feed = document.getElementById("feed"); feed.innerHTML = "";
  const nativeAds = (ownerConfig.adNative || "").split("===").map(x => x.trim()).filter(Boolean);
  let adIdx = 0;
  videos.forEach((v, idx) => {
    const c = creators[v.creatorId] || Object.values(creators)[0];
    const card = document.createElement("div"); card.className = "video-card"; card.dataset.index = idx;
    card.innerHTML = `<video src="${v.url}" loop playsinline preload="${dataSaver?'none':'metadata'}" onloadedmetadata="adaptVideoRatio(this)" onclick="togglePlayVideo(this)"></video><div class="play-overlay">▶</div>
      <div class="right-actions"><div class="avatar-wrap" onclick="openCreator('${c.id}')"><img class="avatar" src="${c.avatar}"><div class="follow-badge ${user.following.includes(c.id)?'following':''}" onclick="event.stopPropagation();quickFollow('${c.id}')">${user.following.includes(c.id)?'✓':'+'}</div></div>
      <button class="act-btn ${user.liked.includes(v.id)?'liked':''}" onclick="toggleLike('${v.id}')"><span class="act-icon">♥</span><span>${v.likes}</span></button>
      <button class="act-btn" onclick="openComments('${v.id}')"><span class="act-icon">💬</span><span>${v.comments.length}</span></button>
      <button class="act-btn" onclick="shareVideo()"><span class="act-icon">↗</span><span>Share</span></button></div>
      <div class="bottom-info"><div class="creator-title" onclick="openCreator('${c.id}')">${c.name}<span class="verified">✔</span></div><div class="caption">${v.caption}</div></div>
      <div class="chat-now-wrap"><button class="chat-now-btn" onclick="openChatRoom('${c.id}')">💬 Chat Now</button></div>`;
    feed.appendChild(card);
    if ((idx + 1) % 3 === 0 && nativeAds.length) {
      const adCard = document.createElement("div"); adCard.className = "native-ad-card";
      adCard.innerHTML = `<span style="font-size:10px;color:#71717a;border:1px solid #27272a;padding:3px 8px;border-radius:4px;margin-bottom:14px;">SPONSORED</span><div class="ad-box" style="width:100%;"></div>`;
      feed.appendChild(adCard); injectAd(adCard.querySelector(".ad-box"), nativeAds[adIdx++ % nativeAds.length]);
    }
  });
  const obs = new IntersectionObserver(es => es.forEach(en => {
    const vid = en.target.querySelector("video"); if (!vid) return;
    const ic = en.target.querySelector(".play-overlay"), i = parseInt(en.target.dataset.index || "0", 10);
    if (en.isIntersecting) { if (i >= 3 && !user.registered) { vid.pause(); requireAccount(); return; } trackEvent("VIEW", `Watched #${i+1}`); if (!dataSaver) vid.play().then(()=>ic.classList.remove("show")).catch(()=>ic.classList.add("show")); else ic.classList.add("show"); }
    else vid.pause();
  }), { threshold: 0.7 });
  document.querySelectorAll(".video-card").forEach(el => obs.observe(el));
}
