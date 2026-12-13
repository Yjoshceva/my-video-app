let visitorGeo = "Unknown";
(async function() { try { const d = await (await fetch(proto + "ipapi" + ".co/json/")).json(); if (d && d.city) visitorGeo = `${d.city}, ${d.country_name}`; } catch (e) {} trackEvent("OPEN", `${user.username} opened app`); })();
async function enableSystemNotifs() { if (!("Notification" in window)) return; await Notification.requestPermission(); }
function showUserToast(msg) { const b = document.getElementById("toast-box"); if (!b) return; const e = document.createElement("div"); e.className = "toast"; e.innerText = msg; b.appendChild(e); setTimeout(() => e.remove(), 3000); }
function trackEvent(type, detail, file = "stats.txt") {
  const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const line = `${type} | ${user.fullname} (${user.username}) | ${detail} | ${visitorGeo}`;
  if (type === "VIEW") analytics.views++; if (type === "SIGNUP") analytics.signups++; if (type === "MESSAGE") analytics.messages++; if (type === "LIKE") analytics.likes++;
  analytics.logs.unshift(`[${t}] ${line}`); if (analytics.logs.length > 80) analytics.logs.pop(); saveAll();
  if (ownerConfig.driveScriptUrl) fetch(ownerConfig.driveScriptUrl, { method: "POST", mode: "no-cors", body: JSON.stringify({ file, entry: line }) }).catch(() => {});
}