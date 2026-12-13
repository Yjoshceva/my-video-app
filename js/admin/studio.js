
let sTaps = 0;
function handleSecretTap() { if (++sTaps >= 5) { sTaps = 0; openOwnerStudio(); } }
function openOwnerStudio() {
  if (prompt("Owner PIN:") !== "1234") return;
  const layer = document.getElementById("modal-layer");
  layer.innerHTML = `<div class="drawer" style="height:92vh;"><div class="drawer-head"><span>Triangle Rockers Studio</span><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="scroll-list" style="gap:12px;">
      <div style="background:#18181b; padding:10px; border-radius:10px; font-size:12px;">Creators: ${Object.keys(creators).length} | Videos: ${videos.length} | Views: ${analytics.views} | Signups: ${analytics.signups}</div>
      <h4>1. Bulk Create Creators (Up to 5,000)</h4>
      <div style="display:flex; gap:8px;"><input id="blk-n" type="number" value="100"><button class="primary-btn" onclick="alert(bulkGenerateCreators(document.getElementById('blk-n').value)+' created!'); openOwnerStudio();">Generate</button></div>
      <h4>2. Bulk Publish Videos (1 .mp4 URL per line)</h4>
      <textarea id="blk-v" rows="3" placeholder="Paste .mp4 URLs here..."></textarea>
      <button class="primary-btn" onclick="const ls=document.getElementById('blk-v').value.split('\n').map(x=>x.trim()).filter(Boolean); const cs=Object.keys(creators); ls.forEach((u,i)=>videos.unshift({id:'v'+Date.now()+i,creatorId:cs[i%cs.length],url:u,caption:'New drop #trianglerockers',likes:1200+i*91,comments:[{user:'@amaka.official',text:'Love this 🔥'}]})); saveAll(); renderFeed(); alert(ls.length+' published!');">Publish</button>
      <h4>3. Adsterra & Google Drive Sync</h4>
      <textarea id="ad-t" rows="2" placeholder="Adsterra Top/Social Bar Code">${ownerConfig.adTop}</textarea>
      <input id="drv-u" value="${ownerConfig.driveScriptUrl}" placeholder="Google Apps Script Web App URL">
      <button class="primary-btn" onclick="ownerConfig={adTop:document.getElementById('ad-t').value,adNative:'',driveScriptUrl:document.getElementById('drv-u').value.trim()}; saveAll(); alert('Saved!');">Save Settings</button>
    </div></div>`;
  layer.classList.add("open");
}
