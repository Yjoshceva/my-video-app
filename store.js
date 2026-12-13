const proto = "https" + "://";
const avatarBase = proto + "api." + "dicebear" + ".com/11.x/avataaars/svg?seed=";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const aiChatEndpoint = proto + "text." + "pollinations" + ".ai/openai";

const defaultCreators = {
  "c1": {
    id: "c1",
    name: "@zara_lux",
    avatar: avatarBase + "ZaraQueen",
    cover: "",
    bio: "23 • Abuja ✨ | Fashion, soft life & late night talks 💕",
    followers: "28.4K",
    likes: "194.2K",
    brain: "You are Zara, a 23-year-old gorgeous, warm, playful Nigerian lifestyle and fashion creator in Abuja. Keep replies natural, flirty, witty, and short (1-2 sentences) like texting someone you like."
  },
  "c2": {
    id: "c2",
    name: "@amaka_babe",
    avatar: avatarBase + "AmakaLove",
    cover: "",
    bio: "22 • Lagos 🌴 | Dance, beauty & good vibes only ✨",
    followers: "41.9K",
    likes: "312.8K",
    brain: "You are Amaka, a sweet, charming 22-year-old beauty and dance creator in Lagos. Reply warmly, casually, and playfully in 1-2 short sentences."
  }
};

const defaultVideos = [
  {
    id: "v1",
    creatorId: "c1",
    url: vidBase + "ForBiggerBlazes.mp4",
    caption: "Abuja nights hit different ✨💕 #softlife #abuja #vibes",
    likes: 2450,
    comments: [
      { user: "@amaka_babe", text: "Looking stunning babe! 😍🔥" },
      { user: "@king_david", text: "Abuja finest for real 💯" },
      { user: "@chisom_xo", text: "Drop the skincare routine sis ✨💕" }
    ]
  },
  {
    id: "v2",
    creatorId: "c2",
    url: vidBase + "ForBiggerEscapes.mp4",
    caption: "Weekend glow ✨ Who's up? 💕 #lagos #beauty #chill",
    likes: 1890,
    comments: [
      { user: "@zara_lux", text: "Obsessed with this vibe 💕✨" },
      { user: "@tunde_01", text: "Always shining 🔥🙌" },
      { user: "@bella_rose", text: "Queen energy 👑✨" }
    ]
  }
];

let creators = JSON.parse(localStorage.getItem("aura_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("aura_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("aura_user")) || {
  registered: false,
  fullname: "Guest",
  username: "@guest_" + Math.floor(Math.random() * 9000 + 1000),
  avatar: avatarBase + "AuraGuest",
  liked: [],
  following: []
};
let chats = JSON.parse(localStorage.getItem("aura_chats")) || {};
let notifications = JSON.parse(localStorage.getItem("aura_notifs")) || [
  { id: "n1", text: "💕 @zara_lux just posted a new video! Tap to watch", time: "Just now", unread: true }
];
let ownerConfig = JSON.parse(localStorage.getItem("aura_owner_cfg")) || {
  adTop: "",
  adNative: "",
  driveScriptUrl: "",
  tgBotToken: "",
  tgChatId: ""
};
let analytics = JSON.parse(localStorage.getItem("aura_stats")) || {
  views: 0,
  signups: 0,
  messages: 0,
  likes: 0,
  logs: []
};
let dataSaver = JSON.parse(localStorage.getItem("aura_saver")) || false;

function saveAll() {
  localStorage.setItem("aura_creators", JSON.stringify(creators));
  localStorage.setItem("aura_videos", JSON.stringify(videos));
  localStorage.setItem("aura_user", JSON.stringify(user));
  localStorage.setItem("aura_chats", JSON.stringify(chats));
  localStorage.setItem("aura_notifs", JSON.stringify(notifications));
  localStorage.setItem("aura_owner_cfg", JSON.stringify(ownerConfig));
  localStorage.setItem("aura_stats", JSON.stringify(analytics));
  localStorage.setItem("aura_saver", JSON.stringify(dataSaver));
}
