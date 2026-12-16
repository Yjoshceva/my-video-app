import { fetchNaturalReply } from './features/messages/ai-client.js';
import { playFx } from './features/sound/fx.js';
const FEED = ['ht','tps://tr-video-feed.yjoshceva','.workers.dev'].join('');
const PERSONAS = {
  c1: 'Chloe, 23, vintage shop clerk and stylist in Silver Lake, Los Angeles',
  c2: 'Maya, 24, coffee roaster and film photographer in Echo Park, Los Angeles'
};
const $=id=>document.getElementById(id);
const histories={c1:[],c2:[]}; let vids=[], active='c1', unmuted=false;
const pick=c=>{const m=vids.filter(v=>v.creatorId===c), p=m.length?m:vids; return p.length?(p[Math.floor(Math.random()*p.length)].file||p[0].src):null;};
function draw(e){
  const d=document.createElement('div'); d.className=e.cls;
  if(e.imageUrl){const i=document.createElement('img'); i.src=e.imageUrl; d.append(i);}
  if(e.videoUrl){const v=document.createElement('video'); v.src=e.videoUrl; v.controls=true; v.playsInline=true; d.append(v);}
  if(e.audioUrl){const a=document.createElement('audio'); a.src=e.audioUrl; a.controls=true; d.append(a);}
  if(e.text){const s=document.createElement('span'); s.textContent=e.text; d.append(s);}
  $('msgs').append(d); $('msgs').scrollTop=$('msgs').scrollHeight;
}
function openChat(c){
  active=PERSONAS[c]?c:'c1';
  $('drawer-title').textContent=active==='c1'?'Chloe':'Maya';
  $('msgs').innerHTML=''; histories[active].forEach(draw);
  $('drawer').classList.add('open'); $('chat-input').focus();
}
async function send(text, action=null){
  const u={who:'me',cls:'bubble me',text}; histories[active].push(u); draw(u); playFx('pop');
  try{
    const out=await fetchNaturalReply(PERSONAS[active],histories[active],text,action);
    const b={who:'them',cls:'bubble them',text:out.reply,imageUrl:out.imageUrl,audioUrl:out.audioUrl,videoUrl:out.type==='video'?pick(active):null};
    histories[active].push(b); draw(b); playFx('pop');
  }catch(err){draw({cls:'err',text:err.message});}
}
$('drawer-close').onclick=()=>$('drawer').classList.remove('open');
document.querySelectorAll('#media-bar button').forEach(b=>b.onclick=()=>{
  const a=b.dataset.action;
  send(a==='photo'?'send me a pic right now':a==='voice'?'send me a voice note':'send me a video clip', a);
});
$('chat-form').onsubmit=e=>{e.preventDefault(); const t=$('chat-input').value.trim(); if(t){$('chat-input').value=''; send(t);}};
$('open-call').onclick=()=>{
  $('call-name').textContent=active==='c1'?'Chloe':'Maya';
  const c=pick(active); if(c){$('call-video').src=c; $('call-video').play().catch(()=>{});}
  $('call-screen').classList.add('open');
};
$('call-end').onclick=()=>{$('call-video').pause(); $('call-screen').classList.remove('open');};
$('call-speak').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const run=async txt=>{
    $('call-subtitle').textContent=txt;
    const out=await fetchNaturalReply(PERSONAS[active],histories[active],txt,'voice');
    $('call-subtitle').textContent=out.reply;
    if(out.audioUrl) new Audio(out.audioUrl).play().catch(()=>{});
  };
  if(!SR){const t=prompt('Say something:'); if(t) run(t); return;}
  const r=new SR(); r.lang='en-US'; $('call-subtitle').textContent='Listening...';
  r.onresult=e=>run(e.results[0][0].transcript); r.start();
};
fetch(FEED).then(r=>r.json()).then(d=>{
  vids=Array.isArray(d)?d:(d.items||d.videos||[]);
  for(const it of vids){
    const sl=document.createElement('div'); sl.className='slide';
    const v=document.createElement('video'); v.src=it.file||it.src; v.loop=true; v.muted=!unmuted; v.autoplay=true; v.playsInline=true; v.className='tr-video';
    v.onclick=()=>{unmuted=true; v.muted=!v.muted; v.play().catch(()=>{});};
    const ov=document.createElement('div'); ov.className='overlay';
    const cap=document.createElement('div'); cap.className='caption'; cap.textContent=it.caption||'';
    const btn=document.createElement('button'); btn.type='button'; btn.className='chat-cta-pill'; btn.textContent='Chat Now';
    btn.onclick=e=>{e.stopPropagation(); playFx('pop'); openChat(it.creatorId);};
    ov.append(cap,btn); sl.append(v,ov); $('app').append(sl);
  }
});