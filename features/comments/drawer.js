export function renderCommentList(box, items) {
  box.innerHTML = items.map((c) =>
    `<div class='cm-row'><b>${c.user}</b> ${c.text}</div>`
  ).join('');
}