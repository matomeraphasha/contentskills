import {C, stage, chip, span, snap, glide, spring, presence} from '../../kit.js';
import {mascot} from '../../brand.js';

// The CBG AI Agency mascot as a small corner bug over footage or faceless scenes: it pops up in a frosted round badge,
// bobs gently while it is on screen and leaves before its time ends (`life`). `say` adds a speech pill that pops in at
// `sayAt` seconds for `sayFor` seconds. `corner`: top-left, top-right (default), bottom-left, bottom-right; the badge
// stays inside the app safe zone and clear of the caption. `mascot` is a picture address; left out, the theme's
// art/mascot.png, and without it a drawn stand-in.
export const meta = {duration: 4, live: true, loop: true};
export const defaults = {corner: 'top-right', size: 190, say: '', sayAt: .6, sayFor: 2.2, mascot: null};

export async function mount(el, props = defaults) {
  const p = {...defaults, ...props}, st = stage(el, {mode: 'overlay'}), s = Math.max(120, Math.min(320, p.size));
  const right = !/left/.test(p.corner), bottom = /bottom/.test(p.corner);
  const cx = right ? 1000 - s / 2 : 80 + s / 2, cy = bottom ? 1440 - s / 2 : 260 + s / 2;
  const g = st.root.append('g');
  g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', s * .52).attr('fill', C.accent).attr('opacity', .22).attr('filter', st.url('blur'));
  g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', s * .5).attr('fill', C.ink).attr('fill-opacity', .72);
  g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', s * .5).attr('fill', '#ffffff').attr('fill-opacity', .06).attr('stroke', C.accent).attr('stroke-width', 3).attr('stroke-opacity', .8);
  const mg = g.append('g'), m = await mascot(mg, {x: cx - s * .4, y: cy - s * .4, w: s * .8, h: s * .8, image: p.mascot ?? undefined});
  const bubble = p.say ? chip(st, st.root, p.say, {x: right ? cx - s * .58 : cx + s * .58, y: cy - 30, size: 26, align: right ? 'end' : 'start', dot: 'accent'}) : null;
  return {seek(t) {
    const life = p.life, q = spring(span(t, 0, .6)), out = life ? glide(span(t, life - .4, .4)) : 0, k = Math.max(.001, q * (1 - out * .4));
    g.attr('opacity', Math.min(1, q * 2) * (1 - out)).attr('transform', `translate(${cx} ${cy + Math.sin(t * 2.2) * 5}) scale(${k.toFixed(4)}) translate(${-cx} ${-cy})`);
    m.pose({wave: span(t, .5, 1.2), blink: (t % 3.1) > 3 ? 1 : 0});
    if (bubble) {
      const a = span(t, p.sayAt, .5), b = span(t, p.sayAt + p.sayFor, .3);
      bubble.set(a); bubble.g.attr('opacity', Math.min(1, a * 2.2) * (1 - snap(b)) * presence(t, life));
    }
  }};
}
