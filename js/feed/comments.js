
let activeVid = null;
function toggleLike(id) {
  if (!requireAccount()) return;
  const v = videos.find(x => x.id === id); if (!v) return;
  if (user.liked.includes(id)) { user.liked = user.liked.filter(x => x !== id); v.likes--; }
  else { user.liked.push(id); v.likes++; trackEvent("LIKE", `Liked ${id}`); firePhonePush("Triangle Rockers", "Added to liked videos"); }
  saveAll(); renderFeed();
}
function openComments(id) {
  activeVid = id; const v = videos.find(x => x.id === id), layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:70vh;"><div class="drawer-head"><span>Comments (${v.comments.length})</span><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="scroll-list">${v.comments.map(c => `<div><strong>${c.user}:</strong> ${c.text}</div>`).join("")}</div>
    <div class="input-row"><input id="c-inp" placeholder="Add a comment..." onkeypress="if(event.key==='Enter')addComment()"><button class="primary-btn" onclick="addComment()">Post</button></div></div>`;
  layer.classList.add("open");
}
function addComment() {
  if (!requireAccount()) return;
  const txt = document.getElementById("c-inp").value.trim(); if (!txt) return;
  const v = videos.find(x => x.id === activeVid); v.comments.unshift({ user: user.username, text: txt });
  saveAll(); trackEvent("COMMENT", `${user.username}: ${txt}`, "comments.txt"); openComments(activeVid); renderFeed();
}
function shareVideo() {
  const url = window.location.href;
  if (navigator.share) navigator.share({ title: "Triangle Rockers", url }).catch(() => {});
  else if (navigator.clipboard) { navigator.clipboard.writeText(url); firePhonePush("Triangle Rockers", "Link copied to share!"); }
  else alert("Share this link: " + url);
}
