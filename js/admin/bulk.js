
function bulkGenerateCreators(count) {
  const names = ["Zara","Amaka","Chidinma","Teni","Kemi","Nadia","Maya","Sofia","Aria","Elena","Sade","Simi","Tiwa","Mira","Amina"];
  const tags = ["lux","official","xo","vibes","daily","live","rose","style","glow","chic"];
  const cities = ["Abuja","Lagos","Lekki","London","Port Harcourt","Dubai","Accra"];
  const total = Math.min(Math.max(parseInt(count || "50", 10), 1), 5000);
  for (let i = 0; i < total; i++) {
    const fn = names[i % names.length]; const lt = tags[(i * 7) % tags.length]; const city = cities[i % cities.length];
    const id = "c_auto_" + Date.now() + "_" + i;
    creators[id] = { id, name: `@${fn.toLowerCase()}.${lt}${10 + (i % 89)}`, avatar: realPortraits[i % realPortraits.length], bio: `${20 + (i % 6)} • ${city} | Lifestyle & good energy`, followers: `${12 + (i % 80)}.${i % 9}K`, likes: `${110 + (i % 350)}K`, online: i % 2 === 0, lastSeen: "Last seen 4m ago", brain: `You are ${fn}, a realistic woman in ${city}. Text naturally in 1-2 short sentences.` };
  }
  saveAll(); return total;
}
