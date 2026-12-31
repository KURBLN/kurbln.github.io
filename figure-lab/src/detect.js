// Finds the body in a photo. The model runs in this browser; the picture is never sent anywhere.
const FILES = { 'pose_solution_packed_assets.data': 'packed_assets.bin', 'pose_landmark_full.tflite': 'landmark_full.bin', 'pose_web.binarypb': 'graph.bin' };
let ready = null, last = null;

const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('The pose reader could not be loaded. Check your connection and try again.')); document.head.append(s); });
const limit = (p, ms, msg) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(msg)), ms); })]).finally(() => clearTimeout(t)); };

async function load() {
  await script('pose/pose.js');
  const pose = new window.Pose({ locateFile: f => 'pose/' + (FILES[f] || f) });
  pose.setOptions({ modelComplexity: 1, smoothLandmarks: false, minDetectionConfidence: 0.4, minTrackingConfidence: 0.4 });
  pose.onResults(r => { last = r; });
  await pose.initialize();
  return pose;
}

/** Opens an image file as a canvas no larger than 1280 px. */
export async function openImage(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error('That is not an image file. Use a JPG, PNG or WebP photo.');
  if (file.size > 40e6) throw new Error('That photo is over 40 MB. Save a smaller copy and try again.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    await img.decode().catch(() => { throw new Error('This browser cannot open that image format. Save it as JPG or PNG and try again.'); });
    const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

/** Returns { image, world } landmark lists, or null when nobody was found. */
export async function detect(canvas) {
  ready ??= load().catch(e => { ready = null; throw e; });
  const pose = await limit(ready, 90000, 'The pose reader is taking too long to load. Try again on a faster connection.');
  pose.reset(); last = null;
  await limit(pose.send({ image: canvas }), 60000, 'Reading the pose took too long on this device.');
  return last?.poseLandmarks && last?.poseWorldLandmarks ? { image: last.poseLandmarks.map(l => ({ ...l })), world: last.poseWorldLandmarks.map(l => ({ ...l })) } : null;
}
