
function humanReplyFallback(msg, c) {
  const t = msg.toLowerCase(); const n = user.fullname || "there";
  if (/\b(hi|hello|hey|yo|sup|morning|evening)\b/.test(t)) return `Hey ${n}, glad you texted! How's your day going?`;
  if (/\b(where|from|live|city|abuja|lagos)\b/.test(t)) return `I'm around ${c.bio.includes("Abuja") ? "Abuja" : "Lagos"}. Where are you texting from?`;
  if (/\b(fine|pretty|beautiful|cute|love|hot)\b/.test(t)) return `Aww thank you ${n}, that's really sweet of you 😊`;
  if (/\b(number|whatsapp|meet|date)\b/.test(t)) return `Haha let's chat here first and get to know each other a bit.`;
  return `I feel you ${n}. Tell me more about what you've been up to lately!`;
}

async function sendChatMsg() {
  const inp = document.getElementById("chat-msg-input");
  const text = inp.value.trim();
  if (!text || !activeCid) return;
  const c = creators[activeCid];
  chats[activeCid].push({ sender: "me", text });
  saveAll(); openChatRoom(activeCid);
  trackEvent("MESSAGE", `To ${c.name}: "${text}"`, "chats.txt");

  // If she was offline, she comes online after 2 seconds like a real human!
  if (!c.online) {
    await new Promise(r => setTimeout(r, 2200));
    c.online = true; c.lastSeen = "Online"; saveAll();
    const st = document.getElementById("chat-status-lbl");
    if (st) st.innerHTML = '<span style="color:#22c55e;">● Online</span>';
  }

  // Show realistic Typing... dots
  const feedEl = document.getElementById("chat-feed");
  if (feedEl) {
    const dots = document.createElement("div");
    dots.className = "typing-dots";
    dots.innerHTML = "<span></span><span></span><span></span>";
    feedEl.appendChild(dots);
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  const hist = chats[activeCid].slice(-8).map(m => ({ role: m.sender === "me" ? "user" : "assistant", content: m.text }));
  const aiReq = fetch(aiChatEndpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "openai", messages: [{ role: "system", content: `${c.brain} Texting ${user.fullname}. Reply like a real person in 1-2 short sentences.` }, ...hist] })
  }).then(r => r.json()).then(d => d.choices?.[0]?.message?.content?.trim() || "").catch(() => "");

  const [aiText] = await Promise.all([aiReq, new Promise(r => setTimeout(r, 2600))]);
  const reply = aiText || humanReplyFallback(text, c);
  chats[activeCid].push({ sender: "bot", text: reply });
  saveAll();
  trackEvent("REPLY", `${c.name} -> ${user.username}: "${reply}"`, "chats.txt");
  firePhonePush(c.name, reply, c.avatar);
  if (document.getElementById("chat-feed")) openChatRoom(activeCid);
}
