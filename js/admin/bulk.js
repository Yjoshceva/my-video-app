
function bulkGenerateCreators(count) {
  const names = ["Chloe","Sophia","Mia","Elena","Harper","Aria","Scarlett","Layla","Maya","Zoe","Claire","Hannah","Stella","Aurora","Savannah"];
  const tags = ["miller","clarke","xo","official","vibes","daily","live","rose","style","glow"];
  const cities = ["Los Angeles","London","New York","Miami","Chicago","Toronto","Manchester"];
  const total = Math.min(Math.max(parseInt(count || "50", 10), 1), 5000);
  for (let i = 0; i < total; i++) {
    const fn = names[i % names.length], lt = tags[(i * 7) % tags.length], city = cities[i % cities.length], id = "c_auto_" + Date.now() + "_" + i;
    creators[id] = { id, name: `@${fn.toLowerCase()}.${lt}${10 + (i % 89)}`, avatar: realPortraits[i % realPortraits.length], bio: `${20 + (i % 6)} • ${city} | Lifestyle & travel`, followers: `${12 + (i % 80)}.${i % 9}K`, likes: `${110 + (i % 350)}K`, online: i % 2 === 0, lastSeen: "Last seen 4m ago", brain: `You are ${fn}, a realistic woman living in ${city}. Text naturally in 1-2 short sentences.` };
  }
  saveAll(); return total;
}
