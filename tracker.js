let visitorGeo = "Unknown Location";

// Detect Visitor Country, City & ISP silently for Owner Stats
(async function detectGeo() {
  try {
    const res = await fetch(proto + "ipapi" + ".co/json/");
    const d = await res.json();
    if (d && d.city) visitorGeo = `${d.city}, ${d.country_name} (${d.org || "Mobile"})`;
  } catch (e) {}
  trackEvent("APP_OPEN", `${user.username} opened AURA`);
})();

function getDeviceName() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "Android (" + (ua.match(/;\s*([^;)]+)\s*Build/)?.[1] || "Phone") + ")";
  if (/iPhone|iPad/i.test(ua)) return "iPhone/iOS";
  return "Desktop/PC";
}

// Track Stats + Save to Separate Google Drive .txt Files + Ping Owner on Telegram
function trackEvent(type, detail, targetTxtFile = "stats.txt") {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const device = getDeviceName();
  const fullLine = `${type} | User: ${user.fullname} (${user.username}) | ${detail} | Where: ${visitorGeo} | Device: ${device}`;

  if (type === "VIEW") analytics.views++;
  if (type === "SIGNUP") analytics.signups++;
  if (type === "MESSAGE") analytics.messages++;
  if (type === "LIKE") analytics.likes++;
  analytics.logs.unshift(`[${timeStr}] ${fullLine}`);
  if (analytics.logs.length > 50) analytics.logs.pop();
  saveAll();

  // 1. Save to Separate .txt file in Google Drive (users.txt, chats.txt, comments.txt, stats.txt)
  if (ownerConfig.driveScriptUrl) {
    fetch(ownerConfig.driveScriptUrl, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({ file: targetTxtFile, entry: fullLine })
    }).catch(() => {});
  }

  // 2. Send Private Live Alert to Owner's Telegram
  if (ownerConfig.tgBotToken && ownerConfig.tgChatId && type !== "VIEW") {
    const tgUrl = proto + "api." + "telegram" + `.org/bot${ownerConfig.tgBotToken}/sendMessage`;
    fetch(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: ownerConfig.tgChatId,
        text: `🔔 AURA ALERT (${type})\n👤 Who: ${user.fullname} (${user.username})\n📝 What: ${detail}\n📍 Where: ${visitorGeo}\n📱 Device: ${device}\n⏰ When: ${timeStr}`
      })
    }).catch(() => {});
  }
}

// User In-App Toast & Notification Bell System
function pushUserNotif(text) {
  notifications.unshift({ id: "n" + Date.now(), text, time: "Just now", unread: true });
  if (notifications.length > 30) notifications.pop();
  saveAll();
  updateNotifDot();

  const box = document.getElementById("toast-box");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.innerText = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function updateNotifDot() {
  const dot = document.getElementById("notif-dot");
  if (!dot) return;
  const hasUnread = notifications.some(n => n.unread);
  dot.classList.toggle("show", hasUnread);
}
