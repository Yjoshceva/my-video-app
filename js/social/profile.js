
let activeCid = null;
function closeModal() { document.getElementById("modal-layer").classList.remove("open"); }
function quickFollow(cid) {
  if (!requireAccount()) return;
  if (user.following.includes(cid)) user.following = user.following.filter(x => x !== cid);
  else user.following.push(cid);
  saveAll(); renderFeed();
}
function openCreator(cid) {
  if (!requireAccount()) return;
  activeCid = cid;
  const c = creators[cid];
  const cVids = videos.filter(v => v.creatorId === cid);
  const fol = user.following.includes(cid);
  const statusHtml = c.online ? '<span style="color:#22c55e;">● Online</span>' : `<span style="color:#a1a1aa;">${c.lastSeen || 'Offline'}</span>`;
  const html = `<div style="text-align:center; padding-bottom:16px;">
    <img src="${c.avatar}" style="width:84px; height:84px; border-radius:50%; border:2px solid #ff2d78; object-fit:cover; margin-top:8px;">
    <h3 style="margin-top:8px;">${c.name} <span class="verified">✔</span></h3>
    <div style="font-size:12px; margin:2px 0 6px;">${statusHtml}</div>
    <p style="font-size:13px; color:#a1a1aa; margin-bottom:12px;">${c.bio}</p>
    <div style="display:flex; justify-content:center; gap:24px; margin-bottom:14px;">
      <div><strong>${c.followers}</strong><div style="font-size:11px;color:#71717a;">Followers</div></div>
      <div><strong>${c.likes}</strong><div style="font-size:11px;color:#71717a;">Likes</div></div>
      <div><strong>${cVids.length}</strong><div style="font-size:11px;color:#71717a;">Videos</div></div>
    </div>
    <div style="display:flex; justify-content:center; gap:10px; margin-bottom:14px;">
      <button class="primary-btn" onclick="quickFollow('${cid}'); openCreator('${cid}')">${fol ? 'Following' : 'Follow'}</button>
      <button class="close-btn" style="padding:11px 18px; color:#fff;" onclick="openChatRoom('${cid}')">💬 Chat Now</button>
    </div>
    <div class="video-grid">${cVids.map(v => `<div class="grid-item" onclick="closeModal()"><video src="${v.url}" preload="metadata" muted></video></div>`).join("")}</div>
  </div>`;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:90vh;"><div class="drawer-head"><span>Profile</span><button class="close-btn" onclick="closeModal()">✕</button></div><div class="scroll-list">${html}</div></div>`;
  layer.classList.add("open");
  const dp = document.getElementById("desktop-panel-body");
  if (dp) dp.innerHTML = `<div style="overflow-y:auto; flex:1;">${html}</div>`;
}
