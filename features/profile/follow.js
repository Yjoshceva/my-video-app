export function toggleFollowId(list, cid) {
  return list.includes(cid) ? list.filter((x) => x !== cid) : [...list, cid];
}