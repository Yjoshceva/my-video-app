let visitorGeo = "Unknown Location";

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

// Request Real Phone System Notification Permission
async function enableSystemNotifs() {
  if (!("Notification" in window)) {
    pushUserNotif("Alerts enabled inside app.");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    firePhonePush("AURA", "Notifications are active! You will get live alerts for replies & videos.");
  } else {
    pushUserNotif("Please allow notifications in browser settings for lock-screen alerts.");
  }
}

// Fire Real OS-Level Notification on User's Phone Screen
function firePhonePush(title, bodyText, iconUrl) {
  pushUserNotif(`${title}: ${bodyText}`);
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, {
        body: bodyText,
        icon: iconUrl || realPortraits[0],
        badge: iconUrl || realPortraits[0]
      });
    } catch (e) {}
  }
}

function trackEvent(type, detail, targetTxtFile = "stats.txt") {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const device = getDeviceName();
  const fullLine = `${type} | User: ${user.fullname} (${user.username}) | ${detail} | Where: ${visitorGeo} | Device: ${device}`;

  if (type === "VIEW") analytics.views++;
  if (type === "SIGNUP") analytics.signups++;
  if (type === "MESSAGE") analytics.messages++;
  if (type === "LIKE") analytics.likes++;
  analytics.logs.unshift(`[${timeStr}] ${fullLine}`);
  if (analytics.logs.length > 80) analytics.logs.pop();
  saveAll();

  if (ownerConfig.driveScriptUrl) {
    fetch(ownerConfig.driveScriptUrl, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({ file: targetTxtFile, entry: fullLine })
    }).catch(() => {});
  }

  if (ownerConfig.tgBotToken && ownerConfig.tgChatId && type !== "VIEW") {
    const tgUrl = proto + "api." + "telegram" + `.org/bot${ownerConfig.tgBotToken}/sendMessage`;
    fetch(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: ownerConfig.tgChatId,
        text: `AURA LIVE (${type})\nWho: ${user.fullname} (${user.username})\nWhat: ${detail}\nWhere: ${visitorGeo}\nDevice: ${device}\nWhen: ${timeStr}`
      })
    }).catch(() => {});
  }
}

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
  setTimeout(() => el.remove(), 3500);
}

function updateNotifDot() {
  const dot = document.getElementById("notif-dot");
  if (!dot) return;
  dot.classList.toggle("show", notifications.some(n => n.unread));
}
