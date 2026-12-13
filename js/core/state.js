
const proto = "https" + "://";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const aiChatEndpoint = proto + "text." + "pollinations" + ".ai/openai";
const realPortraits = [
  proto + "images." + "pexels" + ".com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400"
];
const defaultCreators = {
  "c1": { id: "c1", name: "@zara.adebayo", avatar: realPortraits[0], bio: "23 • Abuja | Lifestyle & late night talks", followers: "48.2K", likes: "412K", online: true, lastSeen: "Online", brain: "You are Zara Adebayo, a 23-year-old realistic Nigerian woman in Abuja. Text casually like a real person on WhatsApp/IG DM: warm, natural, witty, 1-2 short sentences, never mention AI or bots." },
  "c2": { id: "c2", name: "@amaka.official", avatar: realPortraits[1], bio: "22 • Lagos | Model & content creator", followers: "63.9K", likes: "589K", online: false, lastSeen: "Last seen 6m ago", brain: "You are Amaka, a 22-year-old model in Lagos. Text like a real woman: charming, playful, concise (1-2 sentences), never robotic." }
};
const defaultVideos = [
  { id: "v1", creatorId: "c1", url: vidBase + "ForBiggerBlazes.mp4", caption: "Abuja evening drives hit different #abuja", likes: 3420, comments: [{ user: "@amaka.official", text: "Always serving looks babe 🔥" }] },
  { id: "v2", creatorId: "c2", url: vidBase + "ForBiggerEscapes.mp4", caption: "Weekend mood in Lagos #lagos", likes: 2890, comments: [{ user: "@zara.adebayo", text: "Obsessed with this 😍" }] }
];
let creators = JSON.parse(localStorage.getItem("tr_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("tr_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("tr_user")) || { registered: false, fullname: "Guest", username: "@guest_" + Math.floor(Math.random()*9000+1000), avatar: realPortraits[2], liked: [], following: [] };
let chats = JSON.parse(localStorage.getItem("tr_chats")) || {};
let ownerConfig = JSON.parse(localStorage.getItem("tr_cfg")) || { adTop: "", adNative: "", driveScriptUrl: "" };
let analytics = JSON.parse(localStorage.getItem("tr_stats")) || { views: 0, signups: 0, messages: 0, likes: 0, logs: [] };
let dataSaver = JSON.parse(localStorage.getItem("tr_saver")) || false;
function saveAll() {
  localStorage.setItem("tr_creators", JSON.stringify(creators));
  localStorage.setItem("tr_videos", JSON.stringify(videos));
  localStorage.setItem("tr_user", JSON.stringify(user));
  localStorage.setItem("tr_chats", JSON.stringify(chats));
  localStorage.setItem("tr_cfg", JSON.stringify(ownerConfig));
  localStorage.setItem("tr_stats", JSON.stringify(analytics));
  localStorage.setItem("tr_saver", JSON.stringify(dataSaver));
}
