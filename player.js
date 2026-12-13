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
      <div class="drawer-head"><span>Create Free Member Account</span></div>
      <div style="padding:16px 0; display:flex; flex-direction:column; gap:12px;">
        <p style="font-size:13px; color:#a1a1aa;">Register in 5 seconds to continue watching HD videos, view creator profiles, and unlock direct messaging.</p>
        <input id="reg-fullname" placeholder="Full Name (e.g. Daniel)">
        <input id="reg-username" placeholder="Username (e.g. @daniel_01)">
        <input id="reg-avatar" placeholder="Profile Photo Link (optional)">
        <button class="primary-btn" onclick="completeSignUp()">Continue & Enable Alerts</button>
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
  enableSystemNotifs();
  trackEvent("SIGNUP", `New member: ${user.fullname} (${user.username})`, "users.txt");
  firePhonePush("AURA", `Welcome ${user.fullname}! Your account is active.`);
}

function updateDataSaverUI() {
  const txt = dataSaver ? "Data Saver: ON" : "Data Saver: OFF";
  const mBtn = document.getElementById("data-saver-btn");
  const dBtn = document.getElementById("d-saver-btn");
  if (mBtn) mBtn.innerText = dataSaver ? "Saver: ON" : "Saver: OFF";
  if (dBtn) dBtn.innerText = txt;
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
  if (!container || !htmlCode) return;
  container.innerHTML = htmlCode;
  container.querySelectorAll("script").forEach(oldS => {
    const newS = document.createElement("script");
    Array.from(oldS.attributes).forEach(a => newS.setAttribute(a.name, a.value));
    newS.text = oldS.text;
    oldS.parentNode.replaceChild(newS, oldS);
  });
}

function renderAds() {
  if (ownerConfig.adTop) {
    injectScriptHTML(document.getElementById("ad-top-slot"), ownerConfig.adTop);
    injectScriptHTML(document.getElementById("desktop-ad-box"), ownerConfig.adTop);
  }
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
      <div class="overlay-bottom">
        <div class="creator-meta">
          <div class="creator-row" onclick="openCreator('${c.id}')">
            <img class="avatar" src="${c.avatar}" alt="">
            <span class="creator-name">${c.name}<span class="verified">✔</span></span>
            <button class="follow-chip ${isFollowing ? 'following' : ''}" onclick="event.stopPropagation(); quickFollow('${c.id}')">${isFollowing ? 'Following' : 'Follow'}</button>
          </div>
          <div class="caption">${v.caption}</div>
        </div>
        <div class="side-actions">
          <button class="act-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${v.id}')">♥<small>${v.likes}</small></button>
          <button class="act-btn" onclick="openComments('${v.id}')">💬<small>${v.comments.length}</small></button>
          <button class="act-btn" onclick="shareVideo()">↗<small>Share</small></button>
        </div>
      </div>
    `;
    feed.appendChild(card);

    if ((idx + 1) % 3 === 0 && ownerConfig.adNative) {
      const adCard = document.createElement("div");
      adCard.className = "native-ad-card";
      adCard.innerHTML = `<span class="ad-tag">SPONSORED</span><div class="native-slot" style="width:100%;"></div><p style="font-size:11px; color:#71717a; margin-top:16px;">Swipe up to continue ↑</p>`;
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
      <div class="scroll-list">${v.comments.map(cm => `<div><strong style="color:#e4e4e7;">${cm.user}</strong> <span style="color:#a1a1aa;">${cm.text}</span></div>`).join("")}</div>
      <div class="input-row">
        <input id="comment-input" placeholder="Add a comment..." onkeypress="if(event.key==='Enter') postComment()">
        <button class="primary-btn" onclick="postComment()">Post</button>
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
  openComments(activeVideoId);
  renderFeed();
}

function shareVideo() {
  const link = window.location.href;
  if (navigator.share) navigator.share({ title: "Watch on AURA", url: link });
  else { navigator.clipboard.writeText(link); pushUserNotif("Link copied to clipboard."); }
}
