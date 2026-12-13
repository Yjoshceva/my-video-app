
let sTaps = 0;
function handleSecretTap() { if (++sTaps >= 5) { sTaps = 0; openOwnerStudio(); } }
function testOwnerAlerts() {
  enableSystemNotifs();
  firePhonePush("Triangle Rockers Owner Alert", "Live phone notifications & Google Drive sync are working!");
  trackEvent("SIGNUP", "OWNER TEST ALERT — Drive & Gmail Verified!", "stats.txt");
}
function openOwnerStudio() {
  if (prompt("Owner PIN:") !== "1234") return;
  const cList = Object.values(creators), layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:94vh;"><div class="drawer-head"><span>Triangle Rockers Studio</span><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="scroll-list" style="gap:12px;">
      <div style="background:#18181b; border:1px solid #27272a; padding:10px; border-radius:10px; font-size:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong>Views: ${analytics.views} | Users: ${analytics.signups} | Chats: ${analytics.messages}</strong>
          <button class="close-btn" style="background:#22c55e; color:#000;" onclick="testOwnerAlerts()">Test Phone & Gmail Alert</button>
        </div>
        <div style="max-height:75px; overflow-y:auto; color:#a1a1aa; font-size:11px;">${analytics.logs.slice(0, 15).join("<br>") || "No activity logs yet."}</div>
      </div>
      <h4>1. Add Creator Profile</h4>
      <input id="ed-c-name" placeholder="Handle (e.g. @mia.la)"><input id="ed-c-av" placeholder="Photo URL (https://...jpg)"><input id="ed-c-bio" placeholder="Bio (e.g. 22 • Miami)">
      <textarea id="ed-c-brain" rows="2" placeholder="Her Personality"></textarea>
      <button class="primary-btn" onclick="const n=document.getElementById('ed-c-name').value.trim(); if(!n)return; const id='c_'+Date.now(); creators[id]={id,name:n.startsWith('@')?n:'@'+n,avatar:document.getElementById('ed-c-av').value.trim()||realPortraits[0],bio:document.getElementById('ed-c-bio').value.trim()||'22 • LA | Creator',followers:'34.8K',likes:'290K',online:true,lastSeen:'Online',brain:document.getElementById('ed-c-brain').value.trim()||'Friendly woman. Reply in 1-2 short sentences.'}; saveAll(); pushGlobalConfig('creators.txt',creators); openOwnerStudio(); alert('Creator synced to Drive!');">Save & Sync Creator</button>
      <h4>2. Publish Videos</h4>
      <select id="vid-owner-sel">${cList.slice(0, 50).map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
      <input id="vid-cap-inp" placeholder="Caption"><textarea id="blk-v" rows="2" placeholder="Direct .mp4 links (1 per line)"></textarea>
      <button class="primary-btn" onclick="const ls=document.getElementById('blk-v').value.split('\n').map(x=>x.trim()).filter(Boolean); const cid=document.getElementById('vid-owner-sel').value, cap=document.getElementById('vid-cap-inp').value.trim()||'New drop #trianglerockers'; ls.forEach((u,i)=>videos.unshift({id:'v'+Date.now()+i,creatorId:cid,url:u,caption:cap,likes:1450+i*113,comments:[{user:'@sophia.clarke',text:'Love this 🔥'}]})); saveAll(); pushGlobalConfig('videos.txt',videos); renderFeed(); alert(ls.length+' published to Drive!');">Publish Videos</button>
      <h4>3. Multiple Adsterra Codes (Separate Native Ads with ===)</h4>
      <textarea id="ad-t" rows="2" placeholder="Adsterra Social Bar / Popunder / Top Banner">${ownerConfig.adTop}</textarea>
      <textarea id="ad-n" rows="2" placeholder="Native Banner 1 === Native Banner 2">${ownerConfig.adNative}</textarea>
      <button class="primary-btn" onclick="ownerConfig.adTop=document.getElementById('ad-t').value; ownerConfig.adNative=document.getElementById('ad-n').value; saveAll(); pushGlobalConfig('ads.txt',ownerConfig.adTop+'|||'+ownerConfig.adNative); applyAds(); renderFeed(); alert('All Ads Synced to Drive!');">Save & Sync Ads</button>
    </div></div>`;
  layer.classList.add("open");
}
