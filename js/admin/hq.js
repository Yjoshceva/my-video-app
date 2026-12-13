function unlockHQ(){
  const p=document.getElementById("hq-pin-inp").value.trim();
  if(p!==(ownerConfig.pin||"1234"))return alert("Wrong PIN!");
  document.getElementById("pin-gate").style.display="none";
  pullGlobalConfig().then(refreshHQ); refreshHQ();
}
function openHQTab(sec,btn){
  document.querySelectorAll(".hq-sec").forEach(s=>s.classList.remove("active"));
  document.querySelectorAll(".hq-tab").forEach(b=>b.classList.remove("active"));
  document.getElementById("sec-"+sec).classList.add("active"); btn.classList.add("active");
}
function refreshHQ(){
  const cList=Object.values(creators);
  document.getElementById("hq-stat-cards").innerHTML=`<div class="stat-box"><div class="stat-val">${analytics.views}</div><div class="stat-lbl">Video Views</div></div><div class="stat-box"><div class="stat-val">${analytics.signups}</div><div class="stat-lbl">Members</div></div><div class="stat-box"><div class="stat-val">${analytics.messages}</div><div class="stat-lbl">Chats Sent</div></div><div class="stat-box"><div class="stat-val">${cList.length}</div><div class="stat-lbl">Creators</div></div><div class="stat-box"><div class="stat-val">${videos.length}</div><div class="stat-lbl">Videos</div></div>`;
  document.getElementById("hq-logs").innerHTML=analytics.logs.map(l=>`<div class="list-item"><span>${l}</span></div>`).join("")||"<p>No activity yet.</p>";
  document.getElementById("hq-c-count").innerText=cList.length;
  document.getElementById("hq-c-list").innerHTML=cList.slice(0,40).map(c=>`<div class="list-item"><div style="display:flex;align-items:center;gap:10px;"><img src="${c.avatar}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;"><div><strong>${c.name}</strong><div style="font-size:12px;color:#a1a1aa;">${c.bio}</div></div></div><button class="del-btn" onclick="delete creators['${c.id}'];saveAll();pushGlobalConfig('creators.txt',creators);refreshHQ();">Delete</button></div>`).join("");
  document.getElementById("hq-v-creator").innerHTML=cList.slice(0,60).map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
  document.getElementById("hq-v-count").innerText=videos.length;
  document.getElementById("hq-v-list").innerHTML=videos.map((v,i)=>`<div class="list-item"><span>${v.caption||"Video"} (${creators[v.creatorId]?.name||"Creator"})</span><button class="del-btn" onclick="videos.splice(${i},1);saveAll();pushGlobalConfig('videos.txt',videos);refreshHQ();">Remove</button></div>`).join("");
  document.getElementById("hq-ad-top").value=ownerConfig.adTop||"";
  document.getElementById("hq-ad-nat").value=ownerConfig.adNative||"";
}
function hqAddCreator(){
  const n=document.getElementById("c-handle").value.trim(); if(!n)return alert("Enter handle!");
  const id="c_"+Date.now();
  creators[id]={id,name:n.startsWith("@")?n:"@"+n,avatar:document.getElementById("c-photo").value.trim()||realPortraits[0],bio:document.getElementById("c-bio").value.trim()||"22 • Los Angeles",followers:"34.8K",likes:"290K",online:true,lastSeen:"Online",brain:document.getElementById("c-brain").value.trim()||"Friendly woman."};
  saveAll(); pushGlobalConfig("creators.txt",creators); refreshHQ(); alert("Creator synced globally!");
}
function hqBulkCreate(){const n=bulkGenerateCreators(document.getElementById("hq-bulk-num").value);pushGlobalConfig("creators.txt",creators);refreshHQ();alert(n+" creators created & synced!");}
async function hqUploadGalleryVideo(){
  const file=document.getElementById("hq-v-file").files[0]; if(!file)return alert("Pick a video from gallery/PC first!");
  if(!DRIVE_CLOUD_URL)DRIVE_CLOUD_URL=(await(await fetch("cloud.txt")).text()).trim();
  const btn=document.getElementById("up-btn"); btn.innerText="Uploading to Google Drive... Please wait"; btn.disabled=true;
  const reader=new FileReader();
  reader.onload=async function(){
    const b64=reader.result.split(",")[1], cid=document.getElementById("hq-v-creator").value, cap=document.getElementById("hq-v-cap").value.trim()||"New drop #trianglerockers";
    try{
      const res=await fetch(DRIVE_CLOUD_URL,{method:"POST",body:JSON.stringify({mode:"UPLOAD_VIDEO",fileName:file.name,mimeType:file.type,base64:b64})});
      const d=await res.json();
      if(d.url){videos.unshift({id:"v"+Date.now(),creatorId:cid,url:d.url,caption:cap,likes:1420,comments:makeComments(120)});saveAll();pushGlobalConfig("videos.txt",videos);refreshHQ();alert("Video uploaded to Google Drive & live for all users!");}
    }catch(e){alert("Upload error — try a smaller video under 25MB.");}
    btn.innerText="⬆ Upload Video to Drive & Publish"; btn.disabled=false;
  }; reader.readAsDataURL(file);
}
function hqPublishUrls(){
  const ls=document.getElementById("hq-v-urls").value.split("\n").map(x=>x.trim()).filter(Boolean); if(!ls.length)return;
  const cid=document.getElementById("hq-v-creator").value, cap=document.getElementById("hq-v-cap").value.trim()||"New drop #trianglerockers";
  ls.forEach((u,i)=>videos.unshift({id:"v"+Date.now()+i,creatorId:cid,url:u,caption:cap,likes:1450+i*113,comments:makeComments(120)}));
  saveAll(); pushGlobalConfig("videos.txt",videos); refreshHQ(); alert(ls.length+" videos published!");
}
function hqSaveAds(){ownerConfig.adTop=document.getElementById("hq-ad-top").value;ownerConfig.adNative=document.getElementById("hq-ad-nat").value;saveAll();pushGlobalConfig("ads.txt",ownerConfig.adTop+"|||"+ownerConfig.adNative);alert("Ads synced globally!");}
async function hqInitDriveFolders(){if(!DRIVE_CLOUD_URL)DRIVE_CLOUD_URL=(await(await fetch("cloud.txt")).text()).trim();fetch(DRIVE_CLOUD_URL,{method:"POST",mode:"no-cors",body:JSON.stringify({mode:"INIT_FOLDERS"})});alert("All .txt files created in your Google Drive folders!");}
function hqTestAlert(){enableSystemNotifs();trackEvent("SIGNUP","OWNER TEST ALERT — Drive & Gmail Verified!","stats.txt");alert("Owner test alert sent to your Gmail & Drive!");}
function hqChangePin(){const p=document.getElementById("new-pin-inp").value.trim();if(!p)return;ownerConfig.pin=p;saveAll();alert("PIN updated!");}