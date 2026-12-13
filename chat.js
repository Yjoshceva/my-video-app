let activeCreatorId = null;
let secretTaps = 0;
let secretTimer = null;

function handleSecretTap() {
  secretTaps++;
  clearTimeout(secretTimer);
  secretTimer = setTimeout(() => { secretTaps = 0; }, 2000);
  if (secretTaps >= 5) { secretTaps = 0; openOwnerStudio(); }
}

function closeModal() {
  document.getElementById("modal-layer").classList.remove("open");
}

function quickFollow(cid) {
  if (!requireAccount()) return;
  const c = creators[cid];
  if (user.following.includes(cid)) user.following = user.following.filter(id => id !== cid);
  else {
    user.following.push(cid);
    pushUserNotif(`✦ You followed ${c.name}`);
  }
  saveAll();
  renderFeed();
}

function openCreator(cid) {
  if (!requireAccount()) return;
  activeCreatorId = cid;
  const c = creators[cid];
  const cVids = videos.filter(v => v.creatorId === cid);
  const isFol = user.following.includes(cid);
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:90vh;">
      <div class="drawer-head"><span>${c.name}</span><button class="close-btn" onclick="closeModal()">✕</button></div>
      <div class="scroll-list" style="text-align:center;">
        <div style="height:105px; border-radius:14px; background:linear-gradient(135deg,#f59e0b,#ec4899); background-image:${c.cover ? `url('${c.cover}')` : 'none'}; background-size:cover;"></div>
        <img src="${c.avatar}" style="width:82px; height:82px; border-radius:50%; border:3px solid #f59e0b; margin:-40px auto 6px; object-fit:cover;">
        <h3>${c.name}</h3>
        <p style="font-size:13px; color:#cbd5e1; margin:4px 0 10px;">${c.bio}</p>
        <div style="display:flex; justify-content:center; gap:24px; margin-bottom:12px;">
          <div><strong>${c.followers || '24.1K'}</strong><div style="font-size:11px;color:#94a3b8;">Followers</div></div>
          <div><strong>${c.likes || '180K'}</strong><div style="font-size:11px;color:#94a3b8;">Likes</div></div>
          <div><strong>${cVids.length}</strong><div style="font-size:11px;color:#94a3b8;">Videos</div></div>
        </div>
        <div style="display:flex; justify-content:center; gap:10px; margin-bottom:12px;">
          <button class="gold-btn" onclick="quickFollow('${cid}'); openCreator('${cid}')">${isFol ? 'Following ✓' : '+ Follow'}</button>
          <button class="close-btn" style="padding:11px 18px; font-weight:800;" onclick="openChatRoom('${cid}')">💬 Message</button>
        </div>
        <div style="text-align:left; font-size:13px; font-weight:800; color:#fbbf24;">Videos by ${c.name}</div>
        <div class="video-grid">${cVids.map(v => `<div class="grid-item" onclick="jumpToVideo('${v.id}')"><video src="${v.url}" preload="metadata" muted></video></div>`).join("")}</div>
      </div>
    </div>
  `;
  layer.classList.add("open");
}

function jumpToVideo(vidId) {
  closeModal();
  switchTab("home");
  const idx = videos.findIndex(v => v.id === vidId);
  const cards = document.querySelectorAll(".video-card");
  if (cards[idx]) cards[idx].scrollIntoView({ behavior: "smooth" });
}
function openChatRoom(cid) {
  if (!requireAccount()) return;
  activeCreatorId = cid;
  const c = creators[cid];
  if (!chats[cid] || !chats[cid].length) {
    chats[cid] = [{ sender: "bot", text: `Hey ${user.fullname}! 💕 Thanks for messaging me. What's on your mind?` }];
  }
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:90vh;">
      <div class="drawer-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${c.avatar}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;">
          <div><div>${c.name}</div><div style="font-size:11px; color:#22c55e;">● Online</div></div>
        </div>
        <button class="close-btn" onclick="closeModal()">✕</button>
      </div>
      <div id="chat-feed" class="scroll-list">${chats[cid].map(m => `<div class="msg ${m.sender}">${m.text}</div>`).join("")}</div>
      <div class="input-row">
        <input id="chat-msg-input" placeholder="Type a message..." onkeypress="if(event.key==='Enter') sendChatMsg()">
        <button class="gold-btn" onclick="sendChatMsg()">Send</button>
      </div>
    </div>
  `;
  layer.classList.add("open");
  const cf = document.getElementById("chat-feed");
  cf.scrollTop = cf.scrollHeight;
}

function offlineSmartBrain(msg, c) {
  const t = msg.toLowerCase();
  const n = user.fullname || "love";
  if (t.includes("hi") || t.includes("hello") || t.includes("hey")) return `Hey ${n}! 💕 So good to hear from you. How's your day going?`;
  if (t.includes("where") || t.includes("from") || t.includes("live")) return `I'm around ${c.bio.includes("Abuja") ? "Abuja" : "Lagos"} ✨ Where are you texting me from?`;
  if (t.includes("fine") || t.includes("pretty") || t.includes("beautiful") || t.includes("love")) return `Aww stop making me blush ${n} 😊💕 You're too sweet!`;
  const pool = [
    `Haha I love your vibe ${n} ✨ Tell me more about yourself!`,
    `Really? That's so interesting 👀💕 Did you watch my latest video yet?`,
    `You're super fun to chat with 😊 What are you up to right now?`
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

async function sendChatMsg() {
  const inp = document.getElementById("chat-msg-input");
  const text = inp.value.trim();
  if (!text || !activeCreatorId) return;
  const c = creators[activeCreatorId];
  chats[activeCreatorId].push({ sender: "me", text });
  saveAll();
  openChatRoom(activeCreatorId);
  trackEvent("MESSAGE", `To ${c.name}: "${text}"`, "chats.txt");

  const history = chats[activeCreatorId].slice(-8).map(m => ({ role: m.sender === "me" ? "user" : "assistant", content: m.text }));
  let reply = "";
  try {
    const res = await fetch(aiChatEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai", messages: [{ role: "system", content: `${c.brain} User's name: ${user.fullname}. Reply in 1-2 short natural sentences.` }, ...history] })
    });
    const d = await res.json();
    reply = d.choices?.[0]?.message?.content?.trim() || "";
  } catch (e) {}
  if (!reply) reply = offlineSmartBrain(text, c);

  chats[activeCreatorId].push({ sender: "bot", text: reply });
  saveAll();
  trackEvent("BOT_REPLY", `${c.name} replied to ${user.username}: "${reply}"`, "chats.txt");
  pushUserNotif(`💬 New message from ${c.name}`);
  if (document.getElementById("chat-feed")) openChatRoom(activeCreatorId);
}
function openNotifs() {
  notifications.forEach(n => n.unread = false);
  saveAll();
  updateNotifDot();
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:70vh;">
      <div class="drawer-head"><span>🔔 Notifications</span><button class="close-btn" onclick="closeModal()">✕</button></div>
      <div class="scroll-list">${notifications.map(n => `<div style="background:#1e1a33; padding:12px; border-radius:12px; font-size:13px;">${n.text}<div style="font-size:11px; color:#94a3b8; margin-top:4px;">${n.time}</div></div>`).join("")}</div>
    </div>
  `;
  layer.classList.add("open");
}

function switchTab(tab) {
  document.querySelectorAll(".dock-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("inbox-view").classList.remove("open");
  document.getElementById("me-view").classList.remove("open");

  if (tab === "home") document.getElementById("nav-home").classList.add("active");
  if (tab === "inbox") {
    if (!requireAccount()) return;
    document.getElementById("nav-inbox").classList.add("active");
    const iv = document.getElementById("inbox-view");
    iv.innerHTML = `<div style="padding:16px; font-weight:800; text-align:center; border-bottom:1px solid #222;">💬 Direct Messages</div><div style="padding:14px; display:flex; flex-direction:column; gap:10px;">` +
      Object.values(creators).map(c => {
        const last = chats[c.id]?.slice(-1)[0]?.text || "Tap to start chatting 💕";
        return `<div onclick="openChatRoom('${c.id}')" style="display:flex; align-items:center; gap:12px; background:#141122; padding:12px; border-radius:14px; cursor:pointer;">
          <img src="${c.avatar}" style="width:48px; height:48px; border-radius:50%; border:2px solid #f59e0b; object-fit:cover;">
          <div style="flex:1; overflow:hidden;"><div style="font-weight:800;">${c.name}</div><div style="font-size:12px; color:#94a3b8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${last}</div></div>
        </div>`;
      }).join("") + `</div>`;
    iv.classList.add("open");
  }
  if (tab === "me") {
    if (!requireAccount()) return;
    document.getElementById("nav-me").classList.add("active");
    const mv = document.getElementById("me-view");
    mv.innerHTML = `<div style="padding:24px 16px; text-align:center;">
      <img src="${user.avatar}" style="width:84px; height:84px; border-radius:50%; border:3px solid #f59e0b; object-fit:cover;">
      <h3 style="margin-top:8px;">${user.fullname}</h3><p style="color:#94a3b8; font-size:13px;">${user.username}</p>
      <div style="display:flex; justify-content:center; gap:24px; margin:16px 0;"><div><strong>${user.following.length}</strong><div style="font-size:11px;color:#94a3b8;">Following</div></div><div><strong>${user.liked.length}</strong><div style="font-size:11px;color:#94a3b8;">Liked</div></div></div>
      <div style="display:flex; flex-direction:column; gap:10px; max-width:300px; margin:0 auto;">
        <input id="upd-name" value="${user.fullname}" placeholder="Display Name">
        <input id="upd-av" placeholder="New Avatar URL (optional)">
        <button class="gold-btn" onclick="user.fullname=document.getElementById('upd-name').value||user.fullname; if(document.getElementById('upd-av').value) user.avatar=document.getElementById('upd-av').value; saveAll(); switchTab('me'); pushUserNotif('Profile updated!');">Save Profile</button>
      </div></div>`;
    mv.classList.add("open");
  }
}

function openOwnerStudio() {
  if (prompt("Owner PIN:") !== "1234") return;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:92vh;">
      <div class="drawer-head"><span>🔒 Owner Studio & Live Stats</span><button class="close-btn" onclick="closeModal()">✕</button></div>
      <div class="scroll-list" style="gap:12px;">
        <div style="background:#1e1a33; padding:12px; border-radius:12px; font-size:12px;">
          <strong>📊 Live Analytics:</strong> Views: ${analytics.views} | Signups: ${analytics.signups} | Likes: ${analytics.likes} | Chats: ${analytics.messages}
          <div style="max-height:90px; overflow-y:auto; margin-top:6px; color:#cbd5e1; font-size:11px;">${analytics.logs.slice(0, 15).join("<br>") || "No activity logs yet."}</div>
        </div>
        <h4>1. Publish New HD Video</h4>
        <input id="adm-v-url" placeholder="Direct HD .mp4 Link">
        <input id="adm-v-cap" placeholder="Caption & Hashtags">
        <select id="adm-v-cid">${Object.values(creators).map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
        <button class="gold-btn" onclick="const u=document.getElementById('adm-v-url').value.trim(); if(!u)return; videos.unshift({id:'v'+Date.now(),creatorId:document.getElementById('adm-v-cid').value,url:u,caption:document.getElementById('adm-v-cap').value,likes:1420,comments:[{user:'@zara_lux',text:'Love this 🔥💕'}]}); saveAll(); renderFeed(); alert('Video Published!');">Publish Video</button>
        <h4>2. Add New Woman Creator</h4>
        <input id="adm-c-name" placeholder="Handle (e.g. @chidinma_xo)">
        <input id="adm-c-av" placeholder="Profile Photo URL">
        <input id="adm-c-cov" placeholder="Cover Banner URL (optional)">
        <input id="adm-c-bio" placeholder="Bio (e.g. 22 • Lekki 💕)">
        <textarea id="adm-c-brain" rows="2" placeholder="Her AI Personality"></textarea>
        <button class="gold-btn" onclick="const n=document.getElementById('adm-c-name').value.trim(); if(!n)return; const id='c'+Date.now(); creators[id]={id,name:n.startsWith('@')?n:'@'+n,avatar:document.getElementById('adm-c-av').value||(avatarBase+Date.now()),cover:document.getElementById('adm-c-cov').value,bio:document.getElementById('adm-c-bio').value||'Creator ✨',followers:'21.5K',likes:'160K',brain:document.getElementById('adm-c-brain').value||'Friendly playful female creator.'}; saveAll(); openOwnerStudio(); alert('Creator Added!');">Save Creator</button>
        <h4>3. Adsterra Ads, Google Drive Cloud & Telegram Alerts</h4>
        <textarea id="adm-ad-top" rows="2" placeholder="Adsterra Top Banner / Social Bar Script">${ownerConfig.adTop}</textarea>
        <textarea id="adm-ad-nat" rows="2" placeholder="Adsterra Native Banner Script (Shows every 3 videos)">${ownerConfig.adNative}</textarea>
        <input id="adm-drv" value="${ownerConfig.driveScriptUrl}" placeholder="Google Apps Script Web App URL (for Drive .txt files)">
        <input id="adm-tg-tok" value="${ownerConfig.tgBotToken}" placeholder="Telegram Bot Token (for Private Alerts)">
        <input id="adm-tg-cid" value="${ownerConfig.tgChatId}" placeholder="Your Telegram Chat ID">
        <button class="gold-btn" onclick="ownerConfig={adTop:document.getElementById('adm-ad-top').value,adNative:document.getElementById('adm-ad-nat').value,driveScriptUrl:document.getElementById('adm-drv').value.trim(),tgBotToken:document.getElementById('adm-tg-tok').value.trim(),tgChatId:document.getElementById('adm-tg-cid').value.trim()}; saveAll(); renderAds(); renderFeed(); alert('All Settings Saved!');">Save All Settings</button>
      </div>
    </div>
  `;
  layer.classList.add("open");
}

updateDataSaverUI();
updateNotifDot();
renderAds();
renderFeed();
