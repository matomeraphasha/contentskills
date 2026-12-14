// CBG AI Agency brand slots: the mascot and the logo that the brand pieces (text/brand-intro, text/brand-outro,
// overlays/mascot-bug) draw. Drop the agency's own files into this theme's art/ folder and every brand piece uses them:
//
//   art/mascot.png   the mascot, a PNG with a transparent background, roughly square (1024x1024 is plenty)
//   art/logo.png     the logo or wordmark, a PNG with a transparent background, wide (for example 1600x400)
//
// A storyboard can also point one piece at another picture with the `mascot` / `logo` prop (a server path, such as
// "/projects/<name>/assets/mascot-wave.png"). When neither the prop nor the art file exists, the mascot is a simple robot
// drawn in code (an original stand-in, not the agency's character) and the logo is the `name` set in type, so a video
// never shows a broken picture.
import {C, F, fx, label, measure, up} from './kit.js';

export const ART = {mascot: '/library/themes/cbg-ai-agency/art/mascot.png', logo: '/library/themes/cbg-ai-agency/art/logo.png'};

const cache = new Map();
/** Loads a picture once; resolves to the decoded Image, or null when it is missing or broken. */
export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (!cache.has(src)) cache.set(src, (async () => {
    const im = new Image(); im.src = src;
    try { await im.decode(); return im.naturalWidth ? im : null; } catch { return null; }
  })());
  return cache.get(src);
}

/** The picture a slot shows: the prop when it loads, else the theme's art file, else null. */
export async function slotImage(prop, fallback) {
  return (await loadImage(prop)) ?? (prop === fallback ? null : await loadImage(fallback));
}

/** Draws `im` contained (never cropped) in the box, as a data URL so the first rendered frame already has it. */
function contain(parent, im, {x, y, w, h}) {
  const s = Math.min(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  const c = document.createElement('canvas'); c.width = Math.round(dw * 1.5); c.height = Math.round(dh * 1.5);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return parent.append('image').attr('href', c.toDataURL('image/png')).attr('x', x + (w - dw) / 2).attr('y', y + (h - dh) / 2).attr('width', dw).attr('height', dh);
}

/** The stand-in robot, centred on (cx, cy), `size` tall: white rounded head with a teal visor, two glowing eyes, an antenna
 *  with a teal bulb, a small body and two arms. Returns the parts the pieces animate (arm for a wave, eyes for a blink). */
function robot(parent, cx, cy, size) {
  const k = size / 100, g = parent.append('g').attr('transform', `translate(${cx} ${cy}) scale(${k})`);
  const white = C.white, teal = C.accent, shade = C.bone, dark = C.ink;
  const ant = g.append('g');
  ant.append('line').attr('x1', 0).attr('y1', -38).attr('x2', 0).attr('y2', -48).attr('stroke', shade).attr('stroke-width', 2.6).attr('stroke-linecap', 'round');
  ant.append('circle').attr('cx', 0).attr('cy', -50).attr('r', 3.6).attr('fill', teal).attr('filter', fx('glow'));
  const body = g.append('g');
  body.append('rect').attr('x', -17).attr('y', 14).attr('width', 34).attr('height', 30).attr('rx', 11).attr('fill', white);
  body.append('rect').attr('x', -8).attr('y', 22).attr('width', 16).attr('height', 9).attr('rx', 4.5).attr('fill', teal).attr('opacity', .9);
  const armL = g.append('g').attr('transform', 'translate(-17 19)');
  armL.append('rect').attr('x', -6).attr('y', -2).attr('width', 6).attr('height', 20).attr('rx', 3).attr('fill', shade);
  const armR = g.append('g');
  armR.append('rect').attr('x', 0).attr('y', -2).attr('width', 6).attr('height', 20).attr('rx', 3).attr('fill', shade);
  const head = g.append('g');
  head.append('rect').attr('x', -32).attr('y', -38).attr('width', 64).attr('height', 50).attr('rx', 20).attr('fill', white);
  head.append('rect').attr('x', -25).attr('y', -29).attr('width', 50).attr('height', 30).attr('rx', 14).attr('fill', dark);
  head.append('rect').attr('x', -25).attr('y', -29).attr('width', 50).attr('height', 30).attr('rx', 14).attr('fill', 'none').attr('stroke', teal).attr('stroke-width', 1.6).attr('opacity', .8);
  const eyes = [-10, 10].map(x => head.append('rect').attr('x', x - 4.5).attr('y', -19).attr('width', 9).attr('height', 10).attr('rx', 4.5).attr('fill', teal).attr('filter', fx('glow')));
  [-34, 34].forEach(x => head.append('rect').attr('x', x - 3).attr('y', -22).attr('width', 6).attr('height', 16).attr('rx', 3).attr('fill', shade));
  return {
    g,
    /** wave 0..1 lifts the right arm and swings it; blink 0..1 closes the eyes. */
    pose({wave = 0, blink = 0} = {}) {
      const lift = Math.min(1, wave * 3), swing = wave > 0 ? Math.sin(wave * Math.PI * 4) * 18 * Math.min(1, wave * 3) : 0;
      armR.attr('transform', `translate(17 19) rotate(${(-150 * lift + swing).toFixed(2)})`);
      eyes.forEach(e => e.attr('height', 10 * (1 - .85 * blink)).attr('y', -19 + 5 * .85 * blink));
    },
  };
}

/** The mascot slot: the picture when there is one, else the stand-in robot. Draw it into `parent` inside a box
 *  (x, y, w, h). Returns {g, real, pose({wave, blink})}; pose only moves the stand-in (a picture has no parts). */
export async function mascot(parent, {x, y, w, h, image = ART.mascot} = {}) {
  const im = await slotImage(image, ART.mascot), g = parent.append('g');
  if (im) { contain(g, im, {x, y, w, h}); return {g, real: true, pose() {}}; }
  const size = Math.min(w, h) * .9, r = robot(g, x + w / 2, y + h / 2 + size * .02, size);
  r.pose();
  return {g, real: false, pose: r.pose};
}

/** The logo slot: the picture when there is one, else `name` as a wordmark (first word heavy, the rest tracked and dim).
 *  Centred on cx with its top at y, at most w wide and h tall. Returns {g, w, h, real}. */
export async function logo(parent, {cx, y, w = 760, h = 190, image = ART.logo, name = 'CBG AI Agency', color = C.white} = {}) {
  const im = await slotImage(image, ART.logo), g = parent.append('g');
  if (im) { const s = Math.min(w / im.naturalWidth, h / im.naturalHeight); contain(g, im, {x: cx - w / 2, y, w, h}); return {g, w: im.naturalWidth * s, h: im.naturalHeight * s, real: true}; }
  const [first, ...rest] = String(name).trim().split(/\s+/), tail = up(rest.join(' '));
  const big = Math.min(h * .62, 100 * w / Math.max(1, measure(up(first), 100, {font: F.head, weight: 900, track: .04})));
  label(g, cx, y + big * .82, up(first), {size: big, anchor: 'middle', weight: 900, track: .04, font: F.head, color, glow: true});
  const small = tail ? Math.min(big * .3, 100 * w / Math.max(1, measure(tail, 100, {track: .42}))) : 0;
  if (tail) label(g, cx, y + big * .82 + small * 1.9, tail, {size: small, anchor: 'middle', weight: 700, track: .42, color: C.accent});
  return {g, w: Math.min(w, measure(up(first), big, {font: F.head, weight: 900, track: .04})), h: big * .82 + (tail ? small * 2.2 : 0), real: false};
}
