const proto = "https" + "://";
let DRIVE_CLOUD_URL = "";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const realPortraits = [
  proto + "images." + "pexels" + ".com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400"
];
function makeComments(n = 135) {
  const u = ["@liam.nyc","@noah_la","@emma.rose","@oliver.uk","@ava_miami","@lucas.tx","@mia.brooks","@ethan_chi"];
  const m = ["Obsessed with this vibe 🔥","So clean!! 😍","Best video on my feed today 💯","Wait where was this filmed?? 👀","Literally rewatched this 5 times 😂🔥","Gorgeous as always 💕✨","The energy here is unmatched 🙌","Need a part 2 ASAP!!"];
  return Array.from({length: n}, (_, i) => ({ user: u[i % u.length], text: m[(i * 3) % m.length] }));
}
const defaultCreators = {
  "c1": { id: "c1", name: "@chloe.miller", avatar: realPortraits[0], bio: "23 • Los Angeles, CA | Fashion & late night talks", followers: "48.2K", likes: "412K", online: true, lastSeen: "Online", brain: "You are Chloe Miller, a 23-year-old lifestyle creator in Los Angeles." },
  "c2": { id: "c2", name: "@sophia.clarke", avatar: realPortraits[1], bio: "22 • London, UK | Model & content creator", followers: "63.9K", likes: "589K", online: false, lastSeen: "Last seen 6m ago", brain: "You are Sophia Clarke, a 22-year-old model in London." }
};
const defaultVideos = [
  { id: "v1", creatorId: "c1", url: vidBase + "ForBiggerBlazes.mp4", caption: "LA nights hit different #losangeles", likes: 3420, comments: makeComments(138) },
  { id: "v2", creatorId: "c2", url: vidBase + "ForBiggerEscapes.mp4", caption: "Weekend mood in London #london", likes: 2890, comments: makeComments(124) }
];
let creators = JSON.parse(localStorage.getItem("tr_v5_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("tr_v5_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("tr_v5_user")) || { registered: false, fullname: "Guest", username: "@guest_" + Math.floor(Math.random()*9000+1000), avatar: realPortraits[2], liked: [], following: [] };
let chats = JSON.parse(localStorage.getItem("tr_v5_chats")) || {};
let ownerConfig = JSON.parse(localStorage.getItem("tr_v5_cfg")) || { adTop: "", adNative: "", driveScriptUrl: "", pin: "1234" };
let analytics = JSON.parse(localStorage.getItem("tr_v5_stats")) || { views: 0, signups: 0, messages: 0, likes: 0, logs: [] };
let dataSaver = JSON.parse(localStorage.getItem("tr_v5_saver")) || false;
function saveAll() {
  localStorage.setItem("tr_v5_creators", JSON.stringify(creators)); localStorage.setItem("tr_v5_videos", JSON.stringify(videos));
  localStorage.setItem("tr_v5_user", JSON.stringify(user)); localStorage.setItem("tr_v5_chats", JSON.stringify(chats));
  localStorage.setItem("tr_v5_cfg", JSON.stringify(ownerConfig)); localStorage.setItem("tr_v5_stats", JSON.stringify(analytics));
  localStorage.setItem("tr_v5_saver", JSON.stringify(dataSaver));
}
function pushGlobalConfig(file, obj) { if (!DRIVE_CLOUD_URL) return; fetch(DRIVE_CLOUD_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ mode: "SAVE_CONFIG", file, content: typeof obj === "string" ? obj : JSON.stringify(obj) }) }).catch(() => {}); }
async function pullGlobalConfig() {
  try {
    if (!DRIVE_CLOUD_URL) DRIVE_CLOUD_URL = (await (await fetch("cloud.txt?t=" + Date.now())).text()).trim();
    ownerConfig.driveScriptUrl = DRIVE_CLOUD_URL; saveAll();
    const d = await (await fetch(DRIVE_CLOUD_URL + "?t=" + Date.now())).json();
    if (d.creators && d.creators !== "{}") creators = JSON.parse(d.creators);
    if (d.videos && d.videos !== "[]") { const v = JSON.parse(d.videos); if (v.length) videos = v; }
    if (d.ads) { const p = d.ads.split("|||"); ownerConfig.adTop = p[0] || ""; ownerConfig.adNative = p[1] || ""; }
    saveAll(); if (typeof renderFeed === "function") renderFeed(); if (typeof applyAds === "function") applyAds();
  } catch (e) {}
}