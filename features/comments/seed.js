export function starterComments(list) {
  return Array.isArray(list) ? list.slice(0, 3) : [];
}