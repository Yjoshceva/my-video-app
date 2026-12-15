export function setPresence(el, online, lastSeen) {
  el.textContent = online ? 'Online' : (lastSeen || 'Last seen recently');
  el.style.color = online ? '#22c55e' : '#a1a1aa';
}