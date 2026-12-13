
function requireAccount() {
  if (user.registered) return true;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="padding-bottom:28px;">
    <div class="drawer-head"><span>Join Triangle Rockers</span></div>
    <div style="padding:16px 0; display:flex; flex-direction:column; gap:12px;">
      <p style="font-size:13px; color:#a1a1aa;">Create a free account in 5 seconds to keep watching, follow creators, and chat live.</p>
      <input id="reg-name" placeholder="Your Name">
      <input id="reg-user" placeholder="Username (e.g. @alex_01)">
      <button class="primary-btn" onclick="finishReg()">Continue</button>
    </div></div>`;
  layer.classList.add("open");
  return false;
}

function finishReg() {
  const fn = document.getElementById("reg-name").value.trim();
  const un = document.getElementById("reg-user").value.trim();
  if (!fn || !un) return alert("Please enter your name and username.");
  user.registered = true; user.fullname = fn;
  user.username = un.startsWith("@") ? un : "@" + un;
  saveAll();
  document.getElementById("modal-layer").classList.remove("open");
  enableSystemNotifs();
  trackEvent("SIGNUP", `Registered ${user.fullname} (${user.username})`, "users.txt");
}

function toggleDataSaver() {
  dataSaver = !dataSaver; saveAll();
  document.getElementById("data-saver-btn").innerText = dataSaver ? "Saver: ON" : "Saver: OFF";
  renderFeed();
}

function togglePlayVideo(vid) {
  const ic = vid.parentElement.querySelector(".play-overlay");
  if (vid.paused) { vid.play(); ic.classList.remove("show"); }
  else { vid.pause(); ic.classList.add("show"); }
}

function renderFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";
  const preload = dataSaver ? "none" : "metadata";
  videos.forEach((v, idx) => {
    const c = creators[v.creatorId] || Object.values(creators)[0];
    const liked = user.liked.includes(v.id);
    const fol = user.following.includes(c.id);
    const card = document.createElement("div");
    card.className = "video-card";
    card.dataset.index = idx;
    card.innerHTML = `
      <video src="${v.url}" loop playsinline preload="${preload}" onloadedmetadata="adaptVideoRatio(this)" onclick="togglePlayVideo(this)"></video>
      <div class="play-overlay">▶</div>
      <div class="right-actions">
        <div class="avatar-wrap" onclick="openCreator('${c.id}')">
          <img class="avatar" src="${c.avatar}" alt="">
          <div class="follow-badge ${fol ? 'following' : ''}" onclick="event.stopPropagation(); quickFollow('${c.id}')">${fol ? '✓' : '+'}</div>
        </div>
        <button class="act-btn ${liked ? 'liked' : ''}" onclick="toggleLike('${v.id}')"><span class="act-icon">♥</span><span>${v.likes}</span></button>
        <button class="act-btn" onclick="openComments('${v.id}')"><span class="act-icon">💬</span><span>${v.comments.length}</span></button>
        <button class="act-btn" onclick="shareVideo()"><span class="act-icon">↗</span><span>Share</span></button>
      </div>
      <div class="bottom-info">
        <div class="creator-title" onclick="openCreator('${c.id}')">${c.name}<span class="verified">✔</span></div>
        <div class="caption">${v.caption}</div>
      </div>
      <div class="chat-now-wrap"><button class="chat-now-btn" onclick="openChatRoom('${c.id}')">💬 Chat Now</button></div>
    `;
    feed.appendChild(card);
  });
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const vid = en.target.querySelector("video");
      const ic = en.target.querySelector(".play-overlay");
      const i = parseInt(en.target.dataset.index || "0", 10);
      if (en.isIntersecting) {
        if (i >= 3 && !user.registered) { vid.pause(); requireAccount(); return; }
        trackEvent("VIEW", `Watched video #${i + 1}`);
        if (!dataSaver) vid.play().then(() => ic.classList.remove("show")).catch(() => ic.classList.add("show"));
        else ic.classList.add("show");
      } else vid.pause();
    });
  }, { threshold: 0.7 });
  document.querySelectorAll(".video-card").forEach(el => obs.observe(el));
}
