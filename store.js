const proto = "https" + "://";
const vidBase = proto + "commondatastorage." + "googleapis" + ".com/gtv-videos-bucket/sample/";
const aiChatEndpoint = proto + "text." + "pollinations" + ".ai/openai";

// Real Portrait Photography Pool (Zero Cartoons!)
const realPortraits = [
  proto + "images." + "pexels" + ".com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1587009/pexels-photo-1587009.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/1382731/pexels-photo-1382731.jpeg?auto=compress&cs=tinysrgb&w=400",
  proto + "images." + "pexels" + ".com/photos/2726111/pexels-photo-2726111.jpeg?auto=compress&cs=tinysrgb&w=400"
];

const defaultCreators = {
  "c1": {
    id: "c1",
    name: "@zara.adebayo",
    avatar: realPortraits[0],
    cover: "",
    bio: "23 • Abuja | Lifestyle, travel & late night conversations",
    followers: "48.2K",
    likes: "412K",
    brain: "You are Zara Adebayo, a 23-year-old confident, attractive Nigerian lifestyle creator living in Maitama, Abuja. Text naturally like a real woman on Instagram DM: warm, witty, slightly playful, never robotic, 1-2 short sentences."
  },
  "c2": {
    id: "c2",
    name: "@amaka.official",
    avatar: realPortraits[1],
    cover: "",
    bio: "22 • Victoria Island, Lagos | Model & content creator",
    followers: "63.9K",
    likes: "589K",
    brain: "You are Amaka, a 22-year-old model and creator in Lagos. Text like a real person: casual, charming, expressive, concise (1-2 sentences), asking engaging questions back."
  }
};

const defaultVideos = [
  {
    id: "v1",
    creatorId: "c1",
    url: vidBase + "ForBiggerBlazes.mp4",
    caption: "Abuja evening drives hit different #abuja #lifestyle #nightvibes",
    likes: 3420,
    comments: [
      { user: "@amaka.official", text: "Always serving looks babe 🔥" },
      { user: "@david_k", text: "Abuja finest 💯" },
      { user: "@chisom.xo", text: "Need this energy this weekend ✨" }
    ]
  },
  {
    id: "v2",
    creatorId: "c2",
    url: vidBase + "ForBiggerEscapes.mp4",
    caption: "Weekend mood in Lagos. Who is awake? #lagos #weekend #vibes",
    likes: 2890,
    comments: [
      { user: "@zara.adebayo", text: "Obsessed with this 😍" },
      { user: "@tunde_tech", text: "Cleanest feed on here 🔥" },
      { user: "@nina_rose", text: "Gorgeous as always 💕" }
    ]
  }
];

let creators = JSON.parse(localStorage.getItem("aura_creators")) || defaultCreators;
let videos = JSON.parse(localStorage.getItem("aura_videos")) || defaultVideos;
let user = JSON.parse(localStorage.getItem("aura_user")) || {
  registered: false,
  fullname: "Guest",
  username: "@guest_" + Math.floor(Math.random() * 9000 + 1000),
  avatar: realPortraits[2],
  liked: [],
  following: []
};
// Inbox starts 100% empty until user actually messages someone!
let chats = JSON.parse(localStorage.getItem("aura_chats")) || {};
let notifications = JSON.parse(localStorage.getItem("aura_notifs")) || [];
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

// Hands-Free Bulk Generator (Creates up to 5,000 realistic female creators in 1 click!)
function bulkGenerateCreators(count) {
  const firstNames = ["Zara", "Amaka", "Chidinma", "Teni", "Kemi", "Nadia", "Maya", "Sofia", "Aria", "Elena", "Chloe", "Sade", "Bisi", "Simi", "Tiwa", "Ngozi", "Mira", "Amina", "Hauwa", "Zainab", "Rukky", "Tola", "Jade", "Nora", "Lina"];
  const lastTags = ["lux", "official", "xo", "vibes", "daily", "live", "babe", "rose", "queen", "style", "glow", "star", "real", "angel", "chic"];
  const cities = ["Abuja", "Lagos", "Lekki", "London", "Port Harcourt", "Dubai", "Accra", "Toronto"];
  const vibes = [
    "Fashion, fitness & late night talks",
    "Model, traveler & coffee lover",
    "Soft life, beauty & good energy",
    "Dance, lifestyle & spontaneous trips",
    "Entrepreneur, foodie & night owl"
  ];

  const total = Math.min(Math.max(parseInt(count || "50", 10), 1), 5000);
  for (let i = 0; i < total; i++) {
    const fn = firstNames[i % firstNames.length];
    const lt = lastTags[(i * 7) % lastTags.length];
    const num = Math.floor(10 + Math.random() * 89);
    const city = cities[i % cities.length];
    const age = 20 + (i % 7);
    const bioStyle = vibes[i % vibes.length];
    const photo = realPortraits[i % realPortraits.length];
    const id = "c_auto_" + Date.now() + "_" + i;

    creators[id] = {
      id,
      name: `@${fn.toLowerCase()}.${lt}${num}`,
      avatar: photo,
      cover: "",
      bio: `${age} • ${city} | ${bioStyle}`,
      followers: (10 + (i % 85)) + "." + (i % 9) + "K",
      likes: (90 + (i % 400)) + "K",
      brain: `You are ${fn}, a ${age}-year-old realistic, charming woman living in ${city}. Your interests: ${bioStyle}. Text naturally like a real woman on social media DM: warm, witty, casual, 1-2 short sentences, never sound like an AI assistant.`
    };
  }
  saveAll();
  return total;
}
