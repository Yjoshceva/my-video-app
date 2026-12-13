
let visitorGeo = "Unknown";
(async function() {
  try {
    const r = await fetch(proto + "ipapi" + ".co/json/");
    const d = await r.json();
    if (d && d.city) visitorGeo = `${d.city}, ${d.country_name}`;
  } catch (e) {}
  trackEvent("OPEN", `${user.username} opened Triangle Rockers`);
})();

async function enableSystemNotifs() {
  if (!("Notification" in window)) return;
  const p = await Notification.requestPermission();
  if (p === "granted") firePhonePush("Triangle Rockers", "Live alerts enabled!");
}

function firePhonePush(title, body, icon) {
  const box = document.getElementById("toast-box");
  if (box) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerText = `${title}: ${body}`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body, icon: icon || realPortraits[0] }); } catch (e) {}
  }
}

function trackEvent(type, detail, file = "stats.txt") {
  const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const line = `${type} | ${user.fullname} (${user.username}) | ${detail} | ${visitorGeo}`;
  if (type === "VIEW") analytics.views++;
  if (type === "SIGNUP") analytics.signups++;
  if (type === "MESSAGE") analytics.messages++;
  if (type === "LIKE") analytics.likes++;
  analytics.logs.unshift(`[${t}] ${line}`);
  if (analytics.logs.length > 60) analytics.logs.pop();
  saveAll();
  if (ownerConfig.driveScriptUrl) {
    fetch(ownerConfig.driveScriptUrl, { method: "POST", mode: "no-cors", body: JSON.stringify({ file, entry: line }) }).catch(() => {});
  }
}
