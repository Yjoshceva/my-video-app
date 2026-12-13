
const proto = "https" + "://";
let DRIVE_CLOUD_URL = "";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const realPortraits = [
  proto + "images." + "pexels" + ".com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=400"
];
function makeComments(n = 135) {
  const u = ["@liam.nyc","@noah_la","@emma.rose","@oliver.uk","@ava_miami","@lucas.tx","@mia.brooks","@ethan_chi","@isabella.xo","@mason_sf","@charlotte.ldn","@james_uk","@amelia.ny","@logan_fl","@harper.davis"];
  const m = ["Obsessed with this vibe 🔥","So clean!! 😍","Best video on my feed today 💯","Wait where was this filmed?? 👀","Literally rewatched this 5 times 😂🔥","Gorgeous as always 💕✨","The energy here is unmatched 🙌","Need a part 2 ASAP!!","Looking amazing 🔥🔥","Vibes on 100 💯✨","Can't stop watching this 😍","Love your content so much 💕"];
  return Array.from({length: n}, (_, i) => ({ user: u[i % u.length], text: m[(i * 3) % m.length] }));
}
const defaultCreators = {
  "c1": { id: "c1", name: "@chloe.miller", avatar: realPortraits[0], bio: "23 • Los Angeles, CA | Fashion, travel & late night talks", followers: "48.2K", likes: "412K", online: true, lastSeen: "Online", brain: "You are Chloe Miller, a 23-year-old lifestyle creator in Los Angeles. Text naturally like a real American woman on DM: warm, witty, casual, 1-2 short sentences, never mention AI or bots." },
  "c2": { id: "c2", name: "@sophia.clarke", avatar: realPortraits[1], bio: "22 • London, UK | Model & content creator", followers: "63.9K", likes: "589K", online: false, lastSeen: "Last seen 6m ago", brain: "You are Sophia Clarke, a 22-year-old model in London. Text like a real British woman: charming, playful, concise (1-2 sentences), never robotic." }
};
const defaultVideos = [
  { id: "v1", creatorId: "c1", url: vidBase + "ForBiggerBlazes.mp4", caption: "LA nights hit different #losangeles #nightvibes", likes: 3420, comments: makeComments(138) },
  { id: "v2", creatorId: "c2", url: vidBase + "ForBiggerEscapes.mp4", caption: "Weekend mood in London. Who is up? #london #vibes", likes: 2890, comments: makeComments(124) }
];
let creators = JSON.parse(localStorage.getItem("tr_v4_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("tr_v4_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("tr_v4_user")) || { registered: false, fullname: "Guest", username: "@guest_" + Math.floor(Math.random()*9000+1000), avatar: realPortraits[2], liked: [], following: [] };
let chats = JSON.parse(localStorage.getItem("tr_v4_chats")) || {};
let ownerConfig = JSON.parse(localStorage.getItem("tr_v4_cfg")) || { adTop: "", adNative: "", driveScriptUrl: "" };
let analytics = JSON.parse(localStorage.getItem("tr_v4_stats")) || { views: 0, signups: 0, messages: 0, likes: 0, logs: [] };
let dataSaver = JSON.parse(localStorage.getItem("tr_v4_saver")) || false;
function saveAll() { localStorage.setItem("tr_v4_creators", JSON.stringify(creators)); localStorage.setItem("tr_v4_videos", JSON.stringify(videos)); localStorage.setItem("tr_v4_user", JSON.stringify(user)); localStorage.setItem("tr_v4_chats", JSON.stringify(chats)); localStorage.setItem("tr_v4_cfg", JSON.stringify(ownerConfig)); localStorage.setItem("tr_v4_stats", JSON.stringify(analytics)); localStorage.setItem("tr_v4_saver", JSON.stringify(dataSaver)); }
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
