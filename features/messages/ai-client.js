const HF_CALL = 'https://yjoshceva-triangle-rockers-brain.hf' + '.space/gradio_api/call/reply';
const FEW_SHOT = [
  'Them: hey', 'You: hey whats up',
  'Them: are you single', 'You: yeah i am, why do you ask haha',
  'Them: i like you', 'You: okay thats actually really sweet'
].join('\n');
export async function fetchNaturalReply(persona, history, msg) {
  const prompt = FEW_SHOT + '\n' + history;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(HF_CALL, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [persona, prompt, msg] })
    });
    const { event_id } = await r.json();
    if (!event_id) return '';
    const raw = await (await fetch(`${HF_CALL}/${event_id}`, { signal: ctrl.signal })).text();
    for (const line of raw.split('\n')) {
      if (!line.startsWith('data:')) continue;
      const arr = JSON.parse(line.slice(5).trim());
      if (Array.isArray(arr) && arr[0]) return arr[0].trim();
    }
  } catch (e) {} finally { clearTimeout(timer); }
  return '';
}