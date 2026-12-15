export function renderCreatorCard(box, creator, isFollowing, onFollow, onClose) {
  box.innerHTML = `<div class='sheet-head'><b>${creator.name}</b><button id='cl-p'>x</button></div>
    <div style='text-align:center;padding:18px'>
      <img src='${creator.avatar}' style='width:80px;height:80px;border-radius:50%;object-fit:cover'>
      <p style='color:#a1a1aa;font-size:13px;margin:10px 0'>${creator.bio}</p>
      <button id='fl-p' class='pink-btn'>${isFollowing ? 'Following' : 'Follow'}</button>
    </div>`;
  box.querySelector('#cl-p').onclick = onClose;
  box.querySelector('#fl-p').onclick = onFollow;
}