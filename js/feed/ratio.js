
function adaptVideoRatio(vid) {
  if (!vid.videoWidth || !vid.videoHeight) return;
  vid.style.objectFit = (vid.videoWidth / vid.videoHeight) < 0.85 ? "cover" : "contain";
}
