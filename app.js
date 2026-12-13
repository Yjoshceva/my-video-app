const proto = "https" + "://";
const avatarBase = proto + "api." + "dicebear" + ".com/11.x/avataaars/svg?seed=";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const aiBase = proto + "text." + "pollinations" + ".ai/";

const defaultCreators = {
  "c1": {
    id: "c1",
    name: "@zara_lux",
    avatar: avatarBase + "ZaraQueen",
    bio: "23 • Abuja ✨ | Fashion, soft life & late night talks 💕",
    photos: [],
    brain: "You are Zara, a 23-year-old gorgeous, warm, playful Nigerian lifestyle and fashion creator in Abuja. Keep replies natural, flirty, witty, and short (1-2 sentences) like texting someone you like."
  },
  "c2": {
    id: "c2",
    name: "@amaka_babe",
    avatar: avatarBase + "AmakaLove",
    bio: "22 • Lagos 🌴 | Dance, beauty & good vibes only ✨",
    photos: [],
    brain: "You are Amaka, a sweet, charming 22-year-old beauty and dance creator in Lagos. Reply warmly, casually, and playfully in 1-2 short sentences."
  }
};

const defaultVideos = [
  {
    id: "v1",
    creatorId: "c1",
    url: vidBase + "ForBiggerBlazes.mp4",
    caption: "Abuja nights hit different ✨💕 #softlife #abuja #vibes",
    likes: 2450,
    comments: [{ user: "@amaka_babe", text: "Looking stunning babe! 😍🔥" }]
  },
  {
    id: "v2",
    creatorId: "c2",
    url: vidBase + "ForBiggerEscapes.mp4",
    caption: "Weekend glow ✨ Who's up? 💕 #lagos #beauty #chill",
    likes: 1890,
    comments: [{ user: "@zara_lux", text: "Obsessed with this vibe 💕✨" }]
  }
];

let creators = JSON.parse(localStorage.getItem("vt_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("vt_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("vt_user")) || {
  username: "@user_" + Math.floor(Math.random() * 9000 + 1000),
  avatar: avatarBase + "Member",
  liked: [],
  following: []
};
let chats = JSON.parse(localStorage.getItem("vt_chats")) || {};
let adCode = localStorage.getItem("vt_ads") || "";
let dataSaver = JSON.parse(localStorage.getItem("vt_datasaver")) || false;
let activeVideoId = null;
let activeCreatorId = null;

function saveState() {
  localStorage.setItem("vt_creators", JSON.stringify(creators));
  localStorage.setItem("vt_videos", JSON.stringify(videos));
  localStorage.setItem("vt_user", JSON.stringify(user));
  localStorage.setItem("vt_chats", JSON.stringify(chats));
  localStorage.setItem("vt_datasaver", JSON.stringify(dataSaver));
}
function updateDataSaverUI() {
  const btn = document.getElementById("data-saver-btn");
  if (dataSaver) {
    btn.innerText = "⚡ Data Saver: ON (Tap to Play)";
    btn.classList.remove("off");
  } else {
    btn.innerText = "⚡ Data Saver: OFF (HD Auto-Play)";
    btn.classList.add("off");
  }
}

function toggleDataSaver() {
  dataSaver = !dataSaver;
  saveState();
  updateDataSaverUI();
  renderFeed();
}

function renderAds() {
  if (!adCode) return;
  const slot = document.getElementById("ad-banner-slot");
  slot.innerHTML = adCode;
  slot.querySelectorAll("script").forEach(oldScript => {
    const newScript = document.createElement("script");
    Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
    newScript.text = oldScript.text;
    oldScript.parentNode.replaceChild(newScript, oldScript);
  });
}

function togglePlayVideo(vidEl) {
  const icon = vidEl.parentElement.querySelector(".play-overlay");
  if (vidEl.paused) {
    vidEl.play();
    icon.classList.remove("show");
  } else {
    vidEl.pause();
    icon.classList.add("show");
  }
}

function renderFeed() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";
  const preloadMode = dataSaver ? "none" : "metadata";

  videos.forEach(v => {
    const c = creators[v.creatorId] || Object.values(creators)[0];
    const isLiked = user.liked.includes(v.id);
    const isFollowing = user.following.includes(c.id);
    const card = document.createElement("div");
    card.className = "video-card";
    card.innerHTML = `
      <video src="${v.url}" loop playsinline preload="${preloadMode}" onclick="togglePlayVideo(this)"></video>
      <div class="play-overlay">▶</div>
      <div class="actions">
        <div class="avatar-wrap" onclick="openCreator('${c.id}')">
          <img class="avatar" src="${c.avatar}" alt="">
          <div class="follow-badge ${isFollowing ? 'following' : ''}">${isFollowing ? '✓' : '+'}</div>
        </div>
        <button class="action-btn" onclick="toggleLike('${v.id}')">
          <div class="action-icon ${isLiked ? 'liked' : ''}">♥</div>
          <span>${v.likes}</span>
        </button>
        <button class="action-btn" onclick="openComments('${v.id}')">
          <div class="action-icon">💬</div>
          <span>${v.comments.length}</span>
        </button>
        <button class="action-btn" onclick="shareVideo()">
          <div class="action-icon">↗</div>
          <span>Share</span>
        </button>
      </div>
      <div class="info">
        <div class="creator-name" onclick="openCreator('${c.id}')">${c.name}</div>
        <div class="caption">${v.caption}</div>
      </div>
    `;
    feed.appendChild(card);
  });
  setupAutoPlay();
}

function setupAutoPlay() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const vid = entry.target.querySelector("video");
      const icon = entry.target.querySelector(".play-overlay");
      if (entry.isIntersecting) {
        if (!dataSaver) {
          vid.play().then(() => icon.classList.remove("show")).catch(() => icon.classList.add("show"));
        } else {
          icon.classList.add("show");
        }
      } else {
        vid.pause();
      }
    });
  }, { threshold: 0.7 });
  document.querySelectorAll(".video-card").forEach(card => observer.observe(card));
}

function toggleLike(vidId) {
  const v = videos.find(x => x.id === vidId);
  if (!v) return;
  if (user.liked.includes(vidId)) {
    user.liked = user.liked.filter(id => id !== vidId);
    v.likes--;
  } else {
    user.liked.push(vidId);
    v.likes++;
  }
  saveState();
  renderFeed();
}

function openComments(vidId) {
  activeVideoId = vidId;
  const v = videos.find(x => x.id === vidId);
  document.getElementById("comment-count-title").innerText = `${v.comments.length} Comments`;
  const list = document.getElementById("comments-list");
  list.innerHTML = v.comments.map(cm => `<div><strong style="color:#25f4ee;">${cm.user}:</strong> ${cm.text}</div>`).join("");
  document.getElementById("comments-modal").classList.add("open");
}

function postComment() {
  const inp = document.getElementById("comment-input");
  const text = inp.value.trim();
  if (!text || !activeVideoId) return;
  const v = videos.find(x => x.id === activeVideoId);
  v.comments.push({ user: user.username, text });
  inp.value = "";
  saveState();
  openComments(activeVideoId);
  renderFeed();
}

function shareVideo() {
  const link = window.location.href;
  if (navigator.share) {
    navigator.share({ title: "Watch on VibeTok HD", url: link });
  } else {
    navigator.clipboard.writeText(link);
    alert("App link copied! Share with your friends.");
  }
}
function openCreator(cid) {
  activeCreatorId = cid;
  const c = creators[cid];
  document.getElementById("creator-modal-title").innerText = c.name;
  document.getElementById("c-avatar").src = c.avatar;
  document.getElementById("c-name").innerText = c.name;
  document.getElementById("c-bio").innerText = c.bio;
  const isFollowing = user.following.includes(cid);
  document.getElementById("c-follow-btn").innerText = isFollowing ? "Following ✓" : "+ Follow";
  renderChat();
  document.getElementById("creator-modal").classList.add("open");
}

function toggleFollowFromModal() {
  if (!activeCreatorId) return;
  if (user.following.includes(activeCreatorId)) {
    user.following = user.following.filter(id => id !== activeCreatorId);
  } else {
    user.following.push(activeCreatorId);
  }
  saveState();
  openCreator(activeCreatorId);
  renderFeed();
}

function renderChat() {
  const history = chats[activeCreatorId] || [{ sender: "bot", text: "Hey love! 💕 Thanks for stopping by my page. How are you doing today?" }];
  const list = document.getElementById("chat-list");
  list.innerHTML = history.map(m => `<div class="msg ${m.sender}">${m.text}</div>`).join("");
  list.scrollTop = list.scrollHeight;
}

async function sendMessage() {
  const inp = document.getElementById("chat-input");
  const text = inp.value.trim();
  if (!text || !activeCreatorId) return;
  if (!chats[activeCreatorId]) chats[activeCreatorId] = [];
  chats[activeCreatorId].push({ sender: "me", text });
  inp.value = "";
  renderChat();

  const c = creators[activeCreatorId];
  const recentHistory = chats[activeCreatorId].slice(-6).map(m => `${m.sender === 'me' ? user.username : c.name}: ${m.text}`).join("\n");
  const prompt = encodeURIComponent(`System: ${c.brain}\n${recentHistory}\n${c.name}:`);
  try {
    const res = await fetch(aiBase + prompt);
    const reply = await res.text();
    chats[activeCreatorId].push({ sender: "bot", text: reply.trim() || "Aww thank you 💕✨" });
  } catch (e) {
    const fallbacks = ["Aww you're so sweet 💕", "Haha stop making me blush 😊✨", "Which of my videos did you watch first? 👀", "You're really fun to talk to 💕"];
    chats[activeCreatorId].push({ sender: "bot", text: fallbacks[Math.floor(Math.random() * fallbacks.length)] });
  }
  saveState();
  renderChat();
}

function openMyProfile() {
  document.getElementById("me-username").innerText = user.username;
  document.getElementById("me-avatar").src = user.avatar;
  document.getElementById("me-following-count").innerText = user.following.length;
  document.getElementById("me-likes-count").innerText = user.liked.length;
  document.getElementById("edit-username").value = user.username;
  document.getElementById("me-modal").classList.add("open");
}

function saveMyAccount() {
  const newName = document.getElementById("edit-username").value.trim();
  const newAv = document.getElementById("edit-avatar").value.trim();
  if (newName) user.username = newName.startsWith("@") ? newName : "@" + newName;
  if (newAv) user.avatar = newAv;
  saveState();
  openMyProfile();
  alert("Account updated!");
}

function openAdmin() {
  const pin = prompt("Enter Owner Admin PIN:");
  if (pin !== "1234") { alert("Wrong PIN!"); return; }
  const sel = document.getElementById("adm-vid-creator");
  sel.innerHTML = Object.values(creators).map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  document.getElementById("adm-ad-code").value = adCode;
  document.getElementById("admin-modal").classList.add("open");
}

function adminAddVideo() {
  const url = document.getElementById("adm-vid-url").value.trim();
  const caption = document.getElementById("adm-vid-cap").value.trim();
  const creatorId = document.getElementById("adm-vid-creator").value;
  if (!url) return alert("Paste a valid .mp4 video URL!");
  const emptyComments = [];
  videos.unshift({ id: "v" + Date.now(), creatorId, url, caption, likes: 1, comments: emptyComments });
  saveState();
  renderFeed();
  alert("Video published to top of feed!");
}

function adminAddCreator() {
  const name = document.getElementById("adm-bot-name").value.trim();
  const avatar = document.getElementById("adm-bot-avatar").value.trim() || (avatarBase + Date.now());
  const bio = document.getElementById("adm-bot-bio").value.trim() || "Creator ✨";
  const brain = document.getElementById("adm-bot-brain").value.trim() || "You are a gorgeous, playful female content creator. Reply warmly and casually in 1-2 short sentences.";
  if (!name) return alert("Enter a creator handle!");
  const id = "c" + Date.now();
  creators[id] = { id, name: name.startsWith("@") ? name : "@" + name, avatar, bio, brain };
  saveState();
  openAdmin();
  alert("New Creator Profile saved!");
}

function adminSaveAds() {
  adCode = document.getElementById("adm-ad-code").value.trim();
  localStorage.setItem("vt_ads", adCode);
  renderAds();
  alert("Adsterra code saved and active!");
}

function closeModal(id) { document.getElementById(id).classList.remove("open"); }
function showTab() { document.querySelectorAll(".modal").forEach(m => m.classList.remove("open")); }

updateDataSaverUI();
renderAds();
renderFeed();
