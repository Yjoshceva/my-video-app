
let sTaps = 0;
function handleSecretTap() { if (++sTaps >= 5) { sTaps = 0; openOwnerStudio(); } }

function openOwnerStudio() {
  if (prompt("Owner PIN:") !== "1234") return;
  const cList = Object.values(creators);
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:92vh;"><div class="drawer-head"><span>Triangle Rockers Global Studio</span><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="scroll-list" style="gap:12px;">
      <div style="background:#18181b; border:1px solid #27272a; padding:10px; border-radius:10px; font-size:12px;">
        <strong>Cloud Status:</strong> Connected to Google Drive ✅<br>
        Creators: ${cList.length} | Videos: ${videos.length} | Views: ${analytics.views} | Signups: ${analytics.signups}
      </div>

      <h4>1. Add / Customize Creator Profile (Syncs to All Users)</h4>
      <input id="ed-c-name" placeholder="Handle (e.g. @chidinma.xo)">
      <input id="ed-c-av" placeholder="Profile Photo URL">
      <input id="ed-c-cov" placeholder="Cover Banner Photo URL (optional)">
      <input id="ed-c-bio" placeholder="Bio (e.g. 22 • Abuja | Fashion & Vibes)">
      <textarea id="ed-c-brain" rows="2" placeholder="Her Personality (how she texts & acts)"></textarea>
      <button class="primary-btn" onclick="saveSingleCreator()">Save & Sync Creator Globally</button>

      <h4>2. Bulk Generate Creators (Up to 5,000)</h4>
      <div style="display:flex; gap:8px;">
        <input id="blk-n" type="number" value="50">
        <button class="primary-btn" onclick="const n=bulkGenerateCreators(document.getElementById('blk-n').value); pushGlobalConfig('creators.txt', creators); openOwnerStudio(); alert(n+' creators generated & synced to Google Drive!');">Auto-Create & Sync</button>
      </div>

      <h4>3. Publish Videos (1 .mp4 URL per line -> Syncs Globally)</h4>
      <select id="vid-owner-sel">${cList.slice(0, 50).map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
      <input id="vid-cap-inp" placeholder="Video Caption (e.g. Late night vibes #abuja)">
      <textarea id="blk-v" rows="3" placeholder="Paste direct .mp4 video URLs (1 per line)..."></textarea>
      <button class="primary-btn" onclick="publishGlobalVideos()">Publish & Sync to All Phones</button>

      <h4>4. Adsterra Ads (Top/Social Bar + Native Feed Cards)</h4>
      <textarea id="ad-t" rows="2" placeholder="Adsterra Top Banner / Social Bar Script">${ownerConfig.adTop}</textarea>
      <textarea id="ad-n" rows="2" placeholder="Adsterra Native Banner Script (Shows every 3 videos)">${ownerConfig.adNative}</textarea>
      <button class="primary-btn" onclick="ownerConfig.adTop=document.getElementById('ad-t').value; ownerConfig.adNative=document.getElementById('ad-n').value; saveAll(); pushGlobalConfig('ads.txt', ownerConfig.adTop+'|||'+ownerConfig.adNative); applyAds(); renderFeed(); alert('Adsterra Ads Synced Globally!');">Save & Sync Ads</button>
    </div></div>`;
  layer.classList.add("open");
}

function saveSingleCreator() {
  const n = document.getElementById("ed-c-name").value.trim();
  if (!n) return alert("Enter a creator handle!");
  const id = "c_" + Date.now();
  creators[id] = {
    id, name: n.startsWith("@") ? n : "@" + n,
    avatar: document.getElementById("ed-c-av").value.trim() || realPortraits[0],
    cover: document.getElementById("ed-c-cov").value.trim(),
    bio: document.getElementById("ed-c-bio").value.trim() || "22 • Abuja | Content Creator",
    followers: "34.8K", likes: "290K", online: true, lastSeen: "Online",
    brain: document.getElementById("ed-c-brain").value.trim() || "You are a warm, realistic, witty Nigerian woman. Text naturally in 1-2 short sentences."
  };
  saveAll(); pushGlobalConfig("creators.txt", creators); openOwnerStudio();
  alert("Creator saved & synced to Google Drive for all users!");
}

function publishGlobalVideos() {
  const ls = document.getElementById("blk-v").value.split("\n").map(x => x.trim()).filter(Boolean);
  if (!ls.length) return alert("Paste at least one .mp4 URL!");
  const cid = document.getElementById("vid-owner-sel").value;
  const cap = document.getElementById("vid-cap-inp").value.trim() || "New drop #trianglerockers";
  ls.forEach((u, i) => {
    videos.unshift({
      id: "v" + Date.now() + i, creatorId: cid, url: u, caption: cap,
      likes: 1450 + (i * 113),
      comments: [{ user: "@amaka.official", text: "Love this 🔥" }, { user: "@zara.adebayo", text: "So clean 😍" }]
    });
  });
  saveAll(); pushGlobalConfig("videos.txt", videos); renderFeed();
  alert(ls.length + " videos published & synced to all users!");
}
