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
    firePhonePush(c.name, `${user.fullname} started following you`);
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
  const html = `
    <div style="text-align:center; padding-bottom:16px;">
      <div style="height:100px; border-radius:12px; background:linear-gradient(135deg,#27272a,#18181b); background-image:${c.cover ? `url('${c.cover}')` : 'none'}; background-size:cover;"></div>
      <img src="${c.avatar}" style="width:84px; height:84px; border-radius:50%; border:3px solid #121215; margin:-42px auto 8px; object-fit:cover;">
      <h3>${c.name} <span class="verified">✔</span></h3>
      <p style="font-size:13px; color:#a1a1aa; margin:4px 0 12px;">${c.bio}</p>
      <div style="display:flex; justify-content:center; gap:24px; margin-bottom:14px;">
        <div><strong>${c.followers || '32.4K'}</strong><div style="font-size:11px;color:#71717a;">Followers</div></div>
        <div><strong>${c.likes || '210K'}</strong><div style="font-size:11px;color:#71717a;">Likes</div></div>
        <div><strong>${cVids.length}</strong><div style="font-size:11px;color:#71717a;">Videos</div></div>
      </div>
      <div style="display:flex; justify-content:center; gap:10px; margin-bottom:14px;">
        <button class="primary-btn" onclick="quickFollow('${cid}'); openCreator('${cid}')">${isFol ? 'Following' : 'Follow'}</button>
        <button class="close-btn" style="padding:11px 18px; color:#fff;" onclick="openChatRoom('${cid}')">Message</button>
      </div>
      <div style="text-align:left; font-size:12px; font-weight:700; color:#a1a1aa; border-top:1px solid #1f1f23; padding-top:10px;">VIDEOS (${cVids.length})</div>
      <div class="video-grid">${cVids.map(v => `<div class="grid-item" onclick="jumpToVideo('${v.id}')"><video src="${v.url}" preload="metadata" muted></video></div>`).join("")}</div>
    </div>
  `;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:90vh;"><div class="drawer-head"><span>Profile</span><button class="close-btn" onclick="closeModal()">✕</button></div><div class="scroll-list">${html}</div></div>`;
  layer.classList.add("open");
  const dPanel = document.getElementById("desktop-panel-body");
  if (dPanel) dPanel.innerHTML = `<div style="overflow-y:auto; flex:1;">${html}</div>`;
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
  // Only add this creator to user's Inbox once they actually open a chat with her!
  if (!chats[cid]) chats[cid] = [];
  saveAll();

  const chatHTML = `
    <div id="chat-feed" class="scroll-list" style="flex:1;">
      ${chats[cid].length ? chats[cid].map(m => `<div class="msg ${m.sender}">${m.text}</div>`).join("") : `<p style="text-align:center; color:#71717a; font-size:12px; margin-top:20px;">Say hello to ${c.name} to start a private chat.</p>`}
    </div>
    <div class="input-row">
      <input id="chat-msg-input" placeholder="Message ${c.name}..." onkeypress="if(event.key==='Enter') sendChatMsg()">
      <button class="primary-btn" onclick="sendChatMsg()">Send</button>
    </div>
  `;

  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:90vh;">
      <div class="drawer-head">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${c.avatar}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;">
          <div><div>${c.name}</div><div style="font-size:11px; color:#22c55e;">● Active now</div></div>
        </div>
        <button class="close-btn" onclick="closeModal()">✕</button>
      </div>
      ${chatHTML}
    </div>
  `;
  layer.classList.add("open");
  const cf = document.getElementById("chat-feed");
  if (cf) cf.scrollTop = cf.scrollHeight;
}

function humanRealisticReply(msg, c) {
  const t = msg.toLowerCase();
  const n = user.fullname || "there";
  if (/\b(hi|hello|hey|yo|sup|morning|evening)\b/.test(t)) return `Hey ${n}, glad you texted. How's your day going so far?`;
  if (/\b(where|from|live|city|abuja|lagos)\b/.test(t)) return `I'm based in ${c.bio.includes("Abuja") ? "Abuja" : "Lagos"}. What city are you in?`;
  if (/\b(fine|pretty|beautiful|gorgeous|cute|hot|love)\b/.test(t)) return `Thank you ${n}, that's really sweet of you. What caught your eye on my page?`;
  if (/\b(number|whatsapp|meet|link|date)\b/.test(t)) return `Let's talk here first and get to know each other a bit. Tell me what you do.`;
  if (t.includes("?")) return `Honestly it depends on my mood that day haha. What about you?`;
  return `I get what you mean ${n}. Tell me more about what you've been up to lately.`;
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

  // Show Realistic Animated "Typing..." Bubble
  const feedEl = document.getElementById("chat-feed");
  if (feedEl) {
    const typingEl = document.createElement("div");
    typingEl.id = "typing-indicator";
    typingEl.className = "typing-dots";
    typingEl.innerHTML = "<span></span><span></span><span></span>";
    feedEl.appendChild(typingEl);
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  const history = chats[activeCreatorId].slice(-8).map(m => ({ role: m.sender === "me" ? "user" : "assistant", content: m.text }));
  let reply = "";
  const fetchPromise = fetch(aiChatEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "openai",
      messages: [
        { role: "system", content: `${c.brain} You are texting ${user.fullname}. Never sound like a bot or assistant. Reply naturally in 1-2 short sentences.` },
        ...history
      ]
    })
  }).then(r => r.json()).then(d => d.choices?.[0]?.message?.content?.trim() || "").catch(() => "");

  // Realistic 2.5 second human typing delay minimum
  const delayPromise = new Promise(res => setTimeout(res, 2500));
  const [aiText] = await Promise.all([fetchPromise, delayPromise]);
  reply = aiText || humanRealisticReply(text, c);

  chats[activeCreatorId].push({ sender: "bot", text: reply });
  saveAll();
  trackEvent("BOT_REPLY", `${c.name} -> ${user.username}: "${reply}"`, "chats.txt");
  firePhonePush(c.name, reply, c.avatar);
  if (document.getElementById("chat-feed")) openChatRoom(activeCreatorId);
}
function switchTab(tab) {
  document.querySelectorAll(".dock-btn, .side-link").forEach(b => b.classList.remove("active"));
  document.getElementById("inbox-view").classList.remove("open");
  document.getElementById("me-view").classList.remove("open");

  if (tab === "home") {
    document.getElementById("nav-home")?.classList.add("active");
    document.getElementById("d-nav-home")?.classList.add("active");
  }
  if (tab === "inbox") {
    if (!requireAccount()) return;
    document.getElementById("nav-inbox")?.classList.add("active");
    document.getElementById("d-nav-inbox")?.classList.add("active");
    const activeIds = Object.keys(chats);
    const iv = document.getElementById("inbox-view");
    iv.innerHTML = `<div style="padding:16px; font-weight:700; text-align:center; border-bottom:1px solid #1f1f23;">Direct Messages</div><div style="padding:14px; display:flex; flex-direction:column; gap:10px;">` +
      (activeIds.length ? activeIds.map(cid => {
        const c = creators[cid];
        if (!c) return "";
        const last = chats[cid].slice(-1)[0]?.text || "Start conversation";
        return `<div onclick="openChatRoom('${cid}')" style="display:flex; align-items:center; gap:12px; background:#121215; border:1px solid #1f1f23; padding:12px; border-radius:12px; cursor:pointer;">
          <img src="${c.avatar}" style="width:48px; height:48px; border-radius:50%; object-fit:cover;">
          <div style="flex:1; overflow:hidden;"><div style="font-weight:700;">${c.name}</div><div style="font-size:12px; color:#a1a1aa; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${last}</div></div>
        </div>`;
      }).join("") : `<p style="text-align:center; color:#71717a; font-size:13px; margin-top:40px;">No messages yet.<br>Tap any creator on the feed to send a message.</p>`) + `</div>`;
    iv.classList.add("open");
  }
  if (tab === "me") {
    if (!requireAccount()) return;
    document.getElementById("nav-me")?.classList.add("active");
    document.getElementById("d-nav-me")?.classList.add("active");
    const mv = document.getElementById("me-view");
    mv.innerHTML = `<div style="padding:28px 16px; text-align:center;">
      <img src="${user.avatar}" style="width:84px; height:84px; border-radius:50%; border:2px solid #27272a; object-fit:cover;">
      <h3 style="margin-top:10px;">${user.fullname}</h3><p style="color:#71717a; font-size:13px;">${user.username}</p>
      <div style="display:flex; justify-content:center; gap:28px; margin:16px 0;"><div><strong>${user.following.length}</strong><div style="font-size:11px;color:#71717a;">Following</div></div><div><strong>${user.liked.length}</strong><div style="font-size:11px;color:#71717a;">Liked</div></div></div>
      <div style="display:flex; flex-direction:column; gap:10px; max-width:300px; margin:0 auto;">
        <input id="upd-name" value="${user.fullname}" placeholder="Display Name">
        <input id="upd-av" placeholder="New Photo URL (optional)">
        <button class="primary-btn" onclick="user.fullname=document.getElementById('upd-name').value||user.fullname; if(document.getElementById('upd-av').value) user.avatar=document.getElementById('upd-av').value; saveAll(); switchTab('me'); pushUserNotif('Account updated.');">Save Changes</button>
      </div></div>`;
    mv.classList.add("open");
  }
}

function openOwnerStudio() {
  if (prompt("Owner Studio PIN:") !== "1234") return;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `
    <div class="drawer" style="height:92vh;">
      <div class="drawer-head"><span>AURA Owner Automation Studio</span><button class="close-btn" onclick="closeModal()">✕</button></div>
      <div class="scroll-list" style="gap:14px;">
        <div style="background:#18181b; border:1px solid #27272a; padding:12px; border-radius:10px; font-size:12px;">
          <strong>Live Stats:</strong> Creators: ${Object.keys(creators).length} | Videos: ${videos.length} | Views: ${analytics.views} | Signups: ${analytics.signups} | Chats: ${analytics.messages}
          <div style="max-height:80px; overflow-y:auto; margin-top:6px; color:#a1a1aa; font-size:11px;">${analytics.logs.slice(0, 15).join("<br>") || "No activity yet."}</div>
        </div>
        <h4>1. Hands-Free Bulk Creator Generator (Up to 5,000)</h4>
        <div style="display:flex; gap:8px;">
          <input id="bulk-count" type="number" value="100" placeholder="Number of creators (e.g. 500 or 5000)">
          <button class="primary-btn" onclick="const n=bulkGenerateCreators(document.getElementById('bulk-count').value); openOwnerStudio(); alert(n + ' realistic female creators generated!');">Auto-Create</button>
        </div>
        <h4>2. Bulk Video Import (Paste 1 Video URL per line)</h4>
        <textarea id="bulk-vids" rows="3" placeholder="https://archive.org"></textarea>
        <button class="primary-btn" onclick="const lines=document.getElementById('bulk-vids').value.split('\\n').map(x=>x.trim()).filter(Boolean); const cids=Object.keys(creators); lines.forEach((u,i)=>{ videos.unshift({id:'v'+Date.now()+i,creatorId:cids[i%cids.length],url:u,caption:'Exclusive drop #aura #trending',likes:1100+(i*137),comments:[{user:'@amaka.official',text:'Love this 🔥'}]}); }); saveAll(); renderFeed(); alert(lines.length + ' videos published & auto-assigned!');">Publish Bulk Videos</button>
        <h4>3. Adsterra Ads, Google Drive Cloud & Telegram Live Alerts</h4>
        <textarea id="adm-ad-top" rows="2" placeholder="Adsterra Social Bar / Top Banner Script">${ownerConfig.adTop}</textarea>
        <textarea id="adm-ad-nat" rows="2" placeholder="Adsterra Native Banner Script (Every 3 videos)">${ownerConfig.adNative}</textarea>
        <input id="adm-drv" value="${ownerConfig.driveScriptUrl}" placeholder="Google Apps Script URL (for Drive .txt files)">
        <input id="adm-tg-tok" value="${ownerConfig.tgBotToken}" placeholder="Telegram Bot Token (Private Phone Alerts)">
        <input id="adm-tg-cid" value="${ownerConfig.tgChatId}" placeholder="Your Telegram Chat ID">
        <button class="primary-btn" onclick="ownerConfig={adTop:document.getElementById('adm-ad-top').value,adNative:document.getElementById('adm-ad-nat').value,driveScriptUrl:document.getElementById('adm-drv').value.trim(),tgBotToken:document.getElementById('adm-tg-tok').value.trim(),tgChatId:document.getElementById('adm-tg-cid').value.trim()}; saveAll(); renderAds(); renderFeed(); alert('Automation & Ads Saved!');">Save Everything</button>
      </div>
    </div>
  `;
  layer.classList.add("open");
}

updateDataSaverUI();
updateNotifDot();
renderAds();
renderFeed();
