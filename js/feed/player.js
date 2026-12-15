function playPopSound() {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(420, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.09);
    g.gain.setValueAtTime(0.18, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + 0.12);
  } catch (e) {}
}

function checkVideoEndingCTA(v) {
  const w = v.parentElement.querySelector(".chat-now-wrap");
  if (!w || w.classList.contains("revealed")) return;
  if (v.currentTime >= Math.min((v.duration || 10) * 0.72, 6)) {
    w.classList.add("revealed");
    playPopSound();
  }
}

function getDriveFileId(url) {
  const s = url || "";
  const m = s.match(/\/d\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
}

function buildDrivePreviewUrl(id) {
  const scheme = ["ht", "tps", "://"].join("");
  const host = ["dr", "ive", ".", "goo", "gle", ".", "com"].join("");
  const path = ["/fi", "le/d/", id, "/pre", "view"].join("");
  return scheme + host + path;
}

function requireAccount() {
  if (user.registered) return true;
  const l = document.getElementById("modal-layer");
  l.innerHTML = `<div class="drawer" style="padding-bottom:28px;">
    <div class="drawer-head"><span>Join Triangle Rockers</span></div>
    <div style="padding:16px 0;display:flex;flex-direction:column;gap:12px;">
      <p style="font-size:13px;color:#a1a1aa;">Create a free account in 5 seconds to keep watching and chat live.</p>
      <input id="reg-name" placeholder="Your Name">
      <input id="reg-user" placeholder="Username (e.g. @alex_01)">
      <button class="primary-btn" onclick="finishReg()">Continue</button>
    </div>
  </div>`;
  l.classList.add("open");
  return false;
}

function finishReg() {
  const fn = document.getElementById("reg-name").value.trim();
  const un = document.getElementById("reg-user").value.trim();
  if (!fn || !un) return alert("Enter name and username.");
  user.registered = true;
  user.fullname = fn;
  user.username = un.startsWith("@") ? un : "@" + un;
  saveAll();
  document.getElementById("modal-layer").classList.remove("open");
  enableSystemNotifs();
  trackEvent("SIGNUP", `Registered ${user.fullname} (${user.username})`, "users.txt");
}

function toggleDataSaver() {
  dataSaver = !dataSaver;
  saveAll();
  document.getElementById("data-saver-btn").innerText = dataSaver ? "Saver: ON" : "Saver: OFF";
  renderFeed();
}

function togglePlayVideo(v) {
  const ic = v.parentElement.querySelector(".play-overlay");
  if (v.paused) {
    v.play();
    ic.classList.remove("show");
  } else {
    v.pause();
    ic.classList.add("show");
  }
}

function injectAd(el, code) {
  if (!el || !code) return;
  el.innerHTML = code;
  el.querySelectorAll("script").forEach(o => {
    const n = document.createElement("script");
    n.text = o.text;
    Array.from(o.attributes).forEach(a => n.setAttribute(a.name, a.value));
    o.parentNode.replaceChild(n, o);
  });
}

function renderFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";
  const nativeAds = (ownerConfig.adNative || "").split("===").map(x => x.trim()).filter(Boolean);
  let adIdx = 0;

  videos.forEach((v, idx) => {
    const c = creators[v.creatorId] || Object.values(creators)[0];
    const card = document.createElement("div");
    card.className = "video-card";
    card.dataset.index = idx;
    const driveId = getDriveFileId(v.url);
    const mediaHtml = driveId
      ? `<iframe src="${buildDrivePreviewUrl(driveId)}" allow="autoplay; fullscreen" style="width:100%;height:100%;border:0;background:#000;"></iframe>`
      : `<video src="${v.url}" loop playsinline preload="${dataSaver ? "none" : "metadata"}" onloadedmetadata="adaptVideoRatio(this)" ontimeupdate="checkVideoEndingCTA(this)" onclick="togglePlayVideo(this)"></video><div class="play-overlay">▶</div>`;

    card.innerHTML = `${mediaHtml}
      <div class="right-actions">
        <div class="avatar-wrap" onclick="openCreator('${c.id}')">
          <img class="avatar" src="${c.avatar}">
          <div class="follow-badge ${user.following.includes(c.id) ? "following" : ""}" onclick="event.stopPropagation();quickFollow('${c.id}')">${user.following.includes(c.id) ? "✓" : "+"}</div>
        </div>
        <button class="act-btn ${user.liked.includes(v.id) ? "liked" : ""}" onclick="toggleLike('${v.id}')"><span class="act-icon">♥</span><span>${v.likes}</span></button>
        <button class="act-btn" onclick="openComments('${v.id}')"><span class="act-icon">💬</span><span>${v.comments.length}</span></button>
        <button class="act-btn" onclick="shareVideo()"><span class="act-icon">↗</span><span>Share</span></button>
      </div>
      <div class="bottom-info">
        <div class="creator-title" onclick="openCreator('${c.id}')">${c.name}<span class="verified">✔</span></div>
        <div class="caption">${v.caption}</div>
      </div>
      <div class="chat-now-wrap ${driveId ? "revealed" : ""}">
        <button class="chat-now-btn" onclick="openChatRoom('${c.id}')">💬 Chat Now</button>
      </div>`;

    feed.appendChild(card);

    if ((idx + 1) % 3 === 0 && nativeAds.length) {
      const adCard = document.createElement("div");
      adCard.className = "native-ad-card";
      adCard.innerHTML = `<span style="font-size:10px;color:#71717a;border:1px solid #27272a;padding:3px 8px;border-radius:4px;margin-bottom:14px;">SPONSORED</span><div class="ad-box" style="width:100%;"></div>`;
      feed.appendChild(adCard);
      injectAd(adCard.querySelector(".ad-box"), nativeAds[adIdx++ % nativeAds.length]);
    }
  });

  const obs = new IntersectionObserver(es => es.forEach(en => {
    const i = parseInt(en.target.dataset.index || "0", 10);
    const vid = en.target.querySelector("video");
    const ic = en.target.querySelector(".play-overlay");
    if (en.isIntersecting) {
      if (i >= 3 && !user.registered) {
        if (vid) vid.pause();
        requireAccount();
        return;
      }
      trackEvent("VIEW", `Watched #${i + 1}`);
      if (vid) {
        if (!dataSaver) vid.play().then(() => ic.classList.remove("show")).catch(() => ic.classList.add("show"));
        else ic.classList.add("show");
      }
    } else if (vid) {
      vid.pause();
    }
  }), { threshold: 0.7 });

  document.querySelectorAll(".video-card").forEach(el => obs.observe(el));
}
