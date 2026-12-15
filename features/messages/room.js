import { setPresence } from './presence.js';
export function renderChatRoom(box, creator, msgs, onSend, onClose) {
  box.innerHTML = `<div class='sheet-head'>
    <div><b>${creator.name}</b> <span id='pr-st' style='font-size:11px'></span></div>
    <button id='cl-c'>x</button></div>
    <div id='c-log' class='c-log'></div>
    <form id='c-frm' class='c-frm'><input id='c-in' placeholder='Message...'>
    <button class='pink-btn'>Send</button></form>`;
  setPresence(box.querySelector('#pr-st'), creator.online, creator.lastSeen);
  const log = box.querySelector('#c-log');
  log.innerHTML = msgs.map((m) => `<div class='bub ${m.who}'>${m.text}</div>`).join('');
  log.scrollTop = log.scrollHeight;
  box.querySelector('#cl-c').onclick = onClose;
  box.querySelector('#c-frm').onsubmit = (e) => {
    e.preventDefault();
    const inp = box.querySelector('#c-in');
    const t = inp.value.trim();
    if (!t) return;
    inp.value = '';
    onSend(t);
  };
}