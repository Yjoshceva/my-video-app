const API=['ht','tps://tr-chat-brain.yjoshceva','.workers.dev'].join('');
export async function fetchNaturalReply(persona,history,message,action=null){
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({persona,history,message,action})});
  const d=await r.json();
  if(!r.ok||d.error) throw new Error(d.error||'Request failed');
  return d;
}
