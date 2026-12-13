let activeVideoId = null;

// Universal Aspect Ratio Adapter (9:16, 16:9, 1:1, 4:5, any ratio!)
function adaptVideoRatio(vidEl) {
  if (!vidEl.videoWidth || !vidEl.videoHeight) return;
  const ratio = vidEl.videoWidth / vidEl.videoHeight;
  vidEl.style.objectFit = ratio < 0.85 ? "cover" : "contain";
}

function requireAccount() {
  if (user.registered) return true;
  openSignUpModal();
  return false;
}

function openSignUpModal() {
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="padding-bottom:28px;">
      <div class="drawer-head"><span>✦ Unlock Full AURA Access</span></div>
      <div style="padding:16px 0; display:flex; flex-direction:column; gap:12px;">
        <p style="font-size:13px; color:#cbd5e1;">Create your free profile in 5 seconds to keep watching HD videos, follow creators, and send private messages.</p>
        <input id="reg-fullname" placeholder="Your Name (e.g. Daniel)">
        <input id="reg-username" placeholder="Username (e.g. @daniel_01)">
        <input id="reg-avatar" placeholder="Profile Photo Link (optional)">
        <button class="gold-btn" onclick="completeSignUp()">Create Free Account</button>
      </div>
    </div>
  `;
  layer.classList.add("open");
}

function completeSignUp() {
  const fname = document.getElementById("reg-fullname").value.trim();
  const uname = document.getElementById("reg-username").value.trim();
  const av = document.getElementById("reg-avatar").value.trim();
  if (!fname || !uname) return alert("Enter your Name and Username!");
  user.registered = true;
  user.fullname = fname;
  user.username = uname.startsWith("@") ? uname : "@" + uname;
  if (av) user.avatar = av;
  saveAll();
  closeModal();
  trackEvent("SIGNUP", `New member registered: ${user.fullname} (${user.username})`, "users.txt");
  pushUserNotif(`🎉 Welcome ${user.fullname}! Full access unlocked.`);
}

function updateDataSaverUI() {
  const btn = document.getElementById("data-saver-btn");
  btn.innerText = dataSaver ? "⚡ Saver: ON" : "⚡ Saver: OFF";
  btn.classList.toggle("off", !dataSaver);
}

function toggleDataSaver() {
  dataSaver = !dataSaver;
  saveAll();
  updateDataSaverUI();
  renderFeed();
}

function togglePlayVideo(vidEl) {
  const icon = vidEl.parentElement.querySelector(".play-overlay");
  if (vidEl.paused) { vidEl.play(); icon.classList.remove("show"); }
  else { vidEl.pause(); icon.classList.add("show"); }
}

function injectScriptHTML(container, htmlCode) {
  container.innerHTML = htmlCode;
  container.querySelectorAll("script").forEach(oldS => {
    const newS = document.createElement("script");
    Array.from(oldS.attributes).forEach(a => newS.setAttribute(a.name, a.value));
    newS.text = oldS.text;
    oldS.parentNode.replaceChild(newS, oldS);
  });
}

function renderAds() {
  if (ownerConfig.adTop) injectScriptHTML(document.getElementById("ad-top-slot"), ownerConfig.adTop);
}

function renderFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";
  const preloadMode = dataSaver ? "none" : "metadata";

  videos.forEach((v, idx) => {
    const c = creators[v.creatorId] || Object.values(creators)[0];
    const isLiked = user.liked.includes(v.id);
    const isFollowing = user.following.includes(c.id);
    const card = document.createElement("div");
    card.className = "video-card";
    card.dataset.index = idx;
    card.innerHTML = `
      <video src="${v.url}" loop playsinline preload="${preloadMode}" onloadedmetadata="adaptVideoRatio(this)" onclick="togglePlayVideo(this)"></video>
      <div class="play-overlay">▶</div>
      <div class="glass-card">
        <div class="creator-meta">
          <div class="creator-row" onclick="openCreator('${c.id}')">
            <img class="avatar" src="${c.avatar}" alt="">
            <span class="creator-name">${c.name}</span>
            <button class="follow-chip ${isFollowing ? 'following' : ''}" onclick="event.stopPropagation(); quickFollow('${c.id}')">${isFollowing ? 'Following' : '+ Follow'}</button>
          </div>
          <div class="caption">${v.caption}</div>
        </div>
        <div class="pill-actions">
          <button class="act-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${v.id}')">♥ ${v.likes}</button>
          <button class="act-btn" onclick="openComments('${v.id}')">💬 ${v.comments.length}</button>
          <button class="act-btn" onclick="shareVideo()">↗</button>
        </div>
      </div>
    `;
    feed.appendChild(card);

    // High-Conversion Native Ad Card every 3 videos (if Adsterra Native code is saved)
    if ((idx + 1) % 3 === 0 && ownerConfig.adNative) {
      const adCard = document.createElement("div");
      adCard.className = "native-ad-card";
      adCard.innerHTML = `<span class="ad-tag">SPONSORED</span><div class="native-slot" style="width:100%;"></div><p style="font-size:12px; color:#94a3b8; margin-top:16px;">Swipe up for next video ↑</p>`;
      feed.appendChild(adCard);
      injectScriptHTML(adCard.querySelector(".native-slot"), ownerConfig.adNative);
    }
  });
  setupAutoPlay();
}

function setupAutoPlay() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const vid = entry.target.querySelector("video");
      if (!vid) return;
      const icon = entry.target.querySelector(".play-overlay");
      const idx = parseInt(entry.target.dataset.index || "0", 10);
      if (entry.isIntersecting) {
        if (idx >= 3 && !user.registered) { vid.pause(); requireAccount(); return; }
        trackEvent("VIEW", `Watched video #${idx + 1}`, "stats.txt");
        if (!dataSaver) { vid.play().then(() => icon.classList.remove("show")).catch(() => icon.classList.add("show")); }
        else { icon.classList.add("show"); }
      } else { vid.pause(); }
    });
  }, { threshold: 0.7 });
  document.querySelectorAll(".video-card").forEach(card => observer.observe(card));
}

function toggleLike(vidId) {
  if (!requireAccount()) return;
  const v = videos.find(x => x.id === vidId);
  if (!v) return;
  if (user.liked.includes(vidId)) { user.liked = user.liked.filter(id => id !== vidId); v.likes--; }
  else {
    user.liked.push(vidId);
    v.likes++;
    trackEvent("LIKE", `Liked video ${vidId}`, "stats.txt");
    pushUserNotif("♥ Added to your liked videos");
  }
  saveAll();
  renderFeed();
}

function openComments(vidId) {
  activeVideoId = vidId;
  const v = videos.find(x => x.id === vidId);
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:72vh;">
      <div class="drawer-head"><span>Comments (${v.comments.length})</span><button class="close-btn" onclick="closeModal()">✕</button></div>
      <div class="scroll-list">${v.comments.map(cm => `<div><strong style="color:#fbbf24;">${cm.user}:</strong> ${cm.text}</div>`).join("")}</div>
      <div class="input-row">
        <input id="comment-input" placeholder="Write a comment..." onkeypress="if(event.key==='Enter') postComment()">
        <button class="gold-btn" onclick="postComment()">Post</button>
      </div>
    </div>
  `;
  layer.classList.add("open");
}

function postComment() {
  if (!requireAccount()) return;
  const inp = document.getElementById("comment-input");
  const text = inp.value.trim();
  if (!text || !activeVideoId) return;
  const v = videos.find(x => x.id === activeVideoId);
  v.comments.push({ user: user.username, text });
  saveAll();
  trackEvent("COMMENT", `Video ${activeVideoId} | ${user.username}: ${text}`, "comments.txt");
  pushUserNotif("💬 Comment posted!");
  openComments(activeVideoId);
  renderFeed();
}

function shareVideo() {
  const link = window.location.href;
  if (navigator.share) navigator.share({ title: "Watch on AURA", url: link });
  else { navigator.clipboard.writeText(link); pushUserNotif("🔗 Link copied to share!"); }
}
