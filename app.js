import { resolveVideoSource } from './features/for-you/video-source.js';
import { createMediaNode } from './features/for-you/scroll-guard.js';
import { attachAutoplay } from './features/for-you/autoplay.js';
import { buildChatButton } from './features/chat-button/button.js';
import { starterComments } from './features/comments/seed.js';
import { startCommentDrip } from './features/comments/drip.js';
import { renderCommentList } from './features/comments/drawer.js';
import { renderChatRoom } from './features/messages/room.js';
import { fetchNaturalReply } from './features/messages/ai-client.js';
import { toggleFollowId } from './features/profile/follow.js';
import { renderCreatorCard } from './features/profile/creator-view.js';
const CREATORS = {
  c1: { id: 'c1', name: '@chloe.miller', online: true, lastSeen: 'Online',
    avatar: 'https://pexels.com',
    bio: '23 • Los Angeles', persona: 'Chloe, 23, LA. Casual lowercase texts, 1 short sentence.' },
  c2: { id: 'c2', name: '@sophia.clarke', online: false, lastSeen: 'Last seen 4m ago',
    avatar: 'https://pexels.com',
    bio: '22 • London', persona: 'Sophia, 22, London. Warm casual texts, 1 short sentence.' }
};
let following = [], chats = {}, videos = [];
const feed = document.getElementById('feed'), sheet = document.getElementById('sheet');
const closeSheet = () => { sheet.classList.remove('open'); sheet.innerHTML = ''; };
async function openChat(cid) {
  const c = CREATORS[cid]; if (!chats[cid]) chats[cid] = [];
  sheet.classList.add('open');
  const draw = () => renderChatRoom(sheet, c, chats[cid], async (txt) => {
    chats[cid].push({ who: 'me', text: txt }); draw();
    if (!c.online) { await new Promise((r) => setTimeout(r, 1400)); c.online = true; draw(); }
    const hist = chats[cid].slice(-6).map((m) => (m.who === 'me' ? 'Them: ' : 'You: ') + m.text).join('\n');
    const rep = await fetchNaturalReply(c.persona, hist, txt);
    if (rep) { chats[cid].push({ who: 'them', text: rep }); draw(); }
  }, closeSheet);
  draw();
}
async function boot() {
  const FEED_API = ['ht', 'tps://tr-video-feed.yjoshceva', '.workers.dev'].join('');
  videos = await (await fetch(FEED_API + '?t=' + Date.now())).json();
  feed.innerHTML = '';
  videos.forEach((v) => {
    v.comments = starterComments(v.comments);
    const c = CREATORS[v.creatorId] || CREATORS.c1;
    const slide = document.createElement('section'); slide.className = 'tr-slide';
    slide.appendChild(createMediaNode(resolveVideoSource(v.file)));
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.innerHTML = `<b class='cr-link'>${c.name}</b><p>${v.caption}</p>`;
    meta.querySelector('.cr-link').onclick = () => {
      sheet.classList.add('open');
      renderCreatorCard(sheet, c, following.includes(c.id), () => {
        following = toggleFollowId(following, c.id); meta.querySelector('.cr-link').click();
      }, closeSheet);
    };
    const rail = document.createElement('div'); rail.className = 'rail';
    rail.innerHTML = `<button class='lk'>♥ ${v.likes}</button><button class='cm'>💬 ${v.comments.length}</button>`;
    rail.querySelector('.lk').onclick = (e) => { v.likes++; e.target.textContent = '♥ ' + v.likes; };
    const drawCm = () => {
      rail.querySelector('.cm').textContent = '💬 ' + v.comments.length;
      const b = sheet.querySelector('#cm-box'); if (b) renderCommentList(b, v.comments);
    };
    rail.querySelector('.cm').onclick = () => {
      sheet.classList.add('open');
      sheet.innerHTML = `<div class='sheet-head'><b>Comments</b><button id='cl-m'>x</button></div>
        <div id='cm-box' class='c-log'></div>
        <form id='cm-f' class='c-frm'><input id='cm-i' placeholder='Add comment...'><button class='pink-btn'>Post</button></form>`;
      sheet.querySelector('#cl-m').onclick = closeSheet;
      sheet.querySelector('#cm-f').onsubmit = (e) => {
        e.preventDefault(); const i = sheet.querySelector('#cm-i'); if (!i.value.trim()) return;
        v.comments.push({ user: '@you', text: i.value.trim() }); i.value = ''; drawCm();
      };
      drawCm();
    };
    startCommentDrip(v, drawCm);
    slide.append(meta, rail, buildChatButton(c.id, openChat));
    feed.appendChild(slide);
  });
  attachAutoplay(feed);
}
boot();