
function openChatRoom(cid) {
  if (!requireAccount()) return;
  activeCid = cid;
  const c = creators[cid];
  if (!chats[cid]) chats[cid] = [];
  saveAll();
  const st = c.online ? '<span style="color:#22c55e;">● Online</span>' : `<span style="color:#a1a1aa;">${c.lastSeen || 'Offline'}</span>`;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:90vh;">
    <div class="drawer-head">
      <div style="display:flex; align-items:center; gap:10px;">
        <img src="${c.avatar}" style="width:36px; height:36px; border-radius:50%; object-fit:cover;">
        <div><div>${c.name}</div><div id="chat-status-lbl" style="font-size:11px;">${st}</div></div>
      </div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div id="chat-feed" class="scroll-list">${chats[cid].map(m => `<div class="msg ${m.sender}">${m.text}</div>`).join("")}</div>
    <div class="input-row">
      <input id="chat-msg-input" placeholder="Message ${c.name}..." onkeypress="if(event.key==='Enter') sendChatMsg()">
      <button class="primary-btn" onclick="sendChatMsg()">Send</button>
    </div></div>`;
  layer.classList.add("open");
  const cf = document.getElementById("chat-feed");
  if (cf) cf.scrollTop = cf.scrollHeight;
}

function switchTab(tab) {
  document.querySelectorAll(".dock-btn, .side-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("inbox-view").classList.remove("open");
  document.getElementById("me-view").classList.remove("open");
  if (tab === "home") { document.getElementById("nav-home")?.classList.add("active"); document.getElementById("d-nav-home")?.classList.add("active"); }
  if (tab === "inbox") {
    if (!requireAccount()) return;
    document.getElementById("nav-inbox")?.classList.add("active");
    const ids = Object.keys(chats);
    const iv = document.getElementById("inbox-view");
    iv.innerHTML = `<div style="padding:16px; font-weight:800; text-align:center; border-bottom:1px solid #1f1f23;">Messages</div><div style="padding:14px; display:flex; flex-direction:column; gap:10px;">` +
      (ids.length ? ids.map(cid => {
        const c = creators[cid]; if (!c) return "";
        const last = chats[cid].slice(-1)[0]?.text || "Say hello";
        return `<div onclick="openChatRoom('${cid}')" style="display:flex; align-items:center; gap:12px; background:#121216; border:1px solid #222; padding:12px; border-radius:12px; cursor:pointer;">
          <img src="${c.avatar}" style="width:48px; height:48px; border-radius:50%; object-fit:cover;">
          <div style="flex:1; overflow:hidden;"><div style="font-weight:700;">${c.name}</div><div style="font-size:12px; color:#a1a1aa; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${last}</div></div>
        </div>`;
      }).join("") : `<p style="text-align:center; color:#71717a; font-size:13px; margin-top:40px;">No messages yet.<br>Tap "Chat Now" on any video to start.</p>`) + `</div>`;
    iv.classList.add("open");
  }
  if (tab === "me") {
    if (!requireAccount()) return;
    document.getElementById("nav-me")?.classList.add("active");
    const mv = document.getElementById("me-view");
    mv.innerHTML = `<div style="padding:28px 16px; text-align:center;">
      <img src="${user.avatar}" style="width:84px; height:84px; border-radius:50%; border:2px solid #27272a; object-fit:cover;">
      <h3 style="margin-top:10px;">${user.fullname}</h3><p style="color:#71717a; font-size:13px;">${user.username}</p>
      <div style="display:flex; justify-content:center; gap:28px; margin:16px 0;"><div><strong>${user.following.length}</strong><div style="font-size:11px;color:#71717a;">Following</div></div><div><strong>${user.liked.length}</strong><div style="font-size:11px;color:#71717a;">Liked</div></div></div></div>`;
    mv.classList.add("open");
  }
}
