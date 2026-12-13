
const HF_BRAIN_API = "https://" + "yjoshceva-triangle-rockers-brain" + ".hf.space/gradio_api/call/reply";
function humanReplyFallback(msg, c) {
  const t = msg.toLowerCase(), n = user.fullname || "there";
  if (/\b(hi|hello|hey|yo|sup|morning|evening)\b/.test(t)) return `Hey ${n}, glad you texted! How's your day going?`;
  if (/\b(where|from|live|city)\b/.test(t)) return `I'm around ${c.bio.split("•")[1]?.split("|")[0]?.trim() || "Los Angeles"}. Where are you texting from?`;
  if (/\b(fine|pretty|beautiful|cute|love|hot)\b/.test(t)) return `Aww thank you ${n}, that's really sweet of you 😊`;
  if (/\b(number|whatsapp|meet|date)\b/.test(t)) return `Haha let's chat here first and get to know each other a bit.`;
  return `I feel you ${n}. Tell me more about what you've been up to lately!`;
}
async function askQwenBrain(persona, historyText, userMsg) {
  try {
    const r = await fetch(HF_BRAIN_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: [persona, historyText, userMsg] }) });
    const { event_id } = await r.json(); if (!event_id) return "";
    const raw = await (await fetch(`${HF_BRAIN_API}/${event_id}`)).text();
    for (const line of raw.split("\n")) { if (line.startsWith("data:")) { const a = JSON.parse(line.slice(5).trim()); if (Array.isArray(a) && a[0]) return a[0].trim(); } }
  } catch (e) {}
  return "";
}
async function sendChatMsg() {
  const inp = document.getElementById("chat-msg-input"), text = inp.value.trim(); if (!text || !activeCid) return;
  const c = creators[activeCid]; chats[activeCid].push({ sender: "me", text }); saveAll(); openChatRoom(activeCid);
  trackEvent("MESSAGE", `To ${c.name}: "${text}"`, "chats.txt");
  if (!c.online) { await new Promise(r => setTimeout(r, 2000)); c.online = true; c.lastSeen = "Online"; saveAll(); const st = document.getElementById("chat-status-lbl"); if (st) st.innerHTML = '<span style="color:#22c55e;">● Online</span>'; }
  const feedEl = document.getElementById("chat-feed");
  if (feedEl) { const d = document.createElement("div"); d.className = "typing-dots"; d.innerHTML = "<span></span><span></span><span></span>"; feedEl.appendChild(d); feedEl.scrollTop = feedEl.scrollHeight; }
  const hist = chats[activeCid].slice(-8).map(m => `${m.sender === "me" ? user.fullname : c.name}: ${m.text}`).join("\n");
  const [qwen] = await Promise.all([askQwenBrain(`${c.brain} Texting ${user.fullname}.`, hist, text), new Promise(r => setTimeout(r, 2200))]);
  const reply = qwen || humanReplyFallback(text, c);
  chats[activeCid].push({ sender: "bot", text: reply }); saveAll();
  trackEvent("REPLY", `${c.name} -> ${user.username}: "${reply}"`, "chats.txt");
  firePhonePush(c.name, reply, c.avatar);
  if (document.getElementById("chat-feed")) openChatRoom(activeCid);
}
