
const HF_BRAIN_API = "https://" + "yjoshceva-triangle-rockers-brain" + ".hf.space/gradio_api/call/reply";

async function ask5BrainSpace(persona, historyText, userMsg) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const postRes = await fetch(HF_BRAIN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [persona, historyText, userMsg] })
      });
      if (!postRes.ok) continue;
      const { event_id } = await postRes.json();
      if (!event_id) continue;

      const streamRes = await fetch(`${HF_BRAIN_API}/${event_id}`);
      const raw = await streamRes.text();
      const lines = raw.split("\n");
      let isComplete = false;
      for (const line of lines) {
        if (line.startsWith("event: complete")) isComplete = true;
        if (isComplete && line.startsWith("data:")) {
          const arr = JSON.parse(line.slice(5).trim());
          if (Array.isArray(arr) && arr[0]) return arr[0].trim();
        }
      }
    } catch (e) {}
    await new Promise(r => setTimeout(r, 1200));
  }
  return "";
}

async function sendChatMsg() {
  const inp = document.getElementById("chat-msg-input"), text = inp.value.trim();
  if (!text || !activeCid) return;
  const c = creators[activeCid];
  chats[activeCid].push({ sender: "me", text });
  saveAll(); openChatRoom(activeCid);
  trackEvent("MESSAGE", `To ${c.name}: "${text}"`, "chats.txt");

  if (!c.online) {
    await new Promise(r => setTimeout(r, 1800));
    c.online = true; c.lastSeen = "Online"; saveAll();
    const st = document.getElementById("chat-status-lbl");
    if (st) st.innerHTML = '<span style="color:#22c55e;">● Online</span>';
  }

  const feedEl = document.getElementById("chat-feed");
  if (feedEl) {
    const d = document.createElement("div");
    d.className = "typing-dots";
    d.innerHTML = "<span></span><span></span><span></span>";
    feedEl.appendChild(d);
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  const hist = chats[activeCid].slice(-10).map(m => `${m.sender === "me" ? user.fullname : c.name}: ${m.text}`).join("\n");
  const aiReply = await ask5BrainSpace(`${c.brain} You are texting ${user.fullname}.`, hist, text);
  const reply = aiReply || "hey sorry my connection lagged for a sec, say that again?";

  chats[activeCid].push({ sender: "bot", text: reply });
  saveAll();
  trackEvent("REPLY", `${c.name} -> ${user.username}: "${reply}"`, "chats.txt");
  if (document.getElementById("chat-feed")) openChatRoom(activeCid);
}
