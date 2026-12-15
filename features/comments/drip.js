const POOL = [
  { user: '@sam_k', text: 'wait that transition was clean' },
  { user: '@rachel.m', text: 'song name??' },
  { user: '@devon99', text: 'lighting looks crazy good' },
  { user: '@hannah_b', text: 'came back to rewatch this' }
];
export function startCommentDrip(videoObj, onNew) {
  let i = 0;
  return setInterval(() => {
    if (i >= POOL.length) return;
    videoObj.comments.push(POOL[i++]);
    onNew();
  }, 18000);
}