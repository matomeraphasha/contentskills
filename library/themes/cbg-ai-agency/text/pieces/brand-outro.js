import {C, F, stage, board, unit, words, label, measure, fit, up, chip, corners, span, snap, glide, spring} from '../../kit.js';
import {mascot, logo} from '../../brand.js';

// The CBG AI Agency outro: the mascot pops up beside a glowing ring and waves goodbye, the closing lines build under it,
// then the call to action as a solid teal button with the handle, the website as a glass pill, and the small logo at the
// foot. `mascot` and `logo` are picture addresses; left out, the theme's art/mascot.png and art/logo.png are used, and
// without those a drawn stand-in and the name in type. Defaults are placeholders: set the real handle and website.
export const meta = {duration: 5, live: true};
export const defaults = {lines: ['FOLLOW', 'FOR MORE'], action: 'Automate your business with AI', handle: '@yourhandle', website: 'yourwebsite.com',
  name: 'CBG AI Agency', mascot: null, logo: null, labels: [], field: 'charcoal'};

export async function mount(el, props = defaults) {
  const p = {...defaults, ...props}, st = stage(el, {mode: 'tall', field: p.field}), b = board(st), cx = 540, my = 470, ms = 400;
  const glow = b.append('circle').attr('cx', cx).attr('cy', my).attr('r', ms * .5).attr('fill', C.accent).attr('filter', st.url('blurBig'));
  const ring = b.append('circle').attr('cx', cx).attr('cy', my).attr('r', ms * .54).attr('fill', 'none').attr('stroke', C.accent).attr('stroke-width', 7).attr('stroke-linecap', 'round').attr('transform', `rotate(-90 ${cx} ${my})`);
  const len = 2 * Math.PI * ms * .54; ring.attr('stroke-dasharray', len);
  const mg = b.append('g'), m = await mascot(mg, {x: cx - ms / 2, y: my - ms / 2, w: ms, h: ms, image: p.mascot ?? undefined});
  const lines = [].concat(p.lines).filter(Boolean).map(up), size = fit(lines, 860, 132, {track: .02});
  const block = words(b, lines, cx, 850, size, {track: .02, color: st.fg, glow: false});
  const act = p.action ? label(b, cx, block.bottom + 80, up(p.action), {size: 30, anchor: 'middle', track: .18, color: C.dim}) : null;
  let btn = null, y = block.bottom + 124;
  if (p.handle) {
    const bw = Math.min(800, measure(p.handle, 46, {font: F.sans, weight: 800, track: .01}) + 130);
    btn = unit(st, b, {x: cx - bw / 2, y, w: bw, h: 116, r: 58, from: [0, 40]});
    btn.g.append('rect').attr('x', cx - bw / 2).attr('y', y).attr('width', bw).attr('height', 116).attr('rx', 58).attr('fill', C.accent);
    label(btn.g, cx, y + 74, p.handle, {size: 46, anchor: 'middle', track: .01, weight: 800, color: C.ink});
    y += 150;
  }
  const site = p.website ? chip(st, b, p.website, {x: cx, y, size: 28, align: 'middle', dot: 'accent'}) : null;
  const lg = b.append('g'); await logo(lg, {cx, y: 1330, w: 360, h: 90, image: p.logo ?? undefined, name: p.name});
  const cl = corners(st, st.root, p.labels);
  return {seek(t) {
    st.tick(t);
    const q = spring(span(t, 0, .7)), s = Math.max(.001, q), bob = Math.sin(t * 2.4) * 7 * glide(span(t, .6, .6));
    glow.attr('opacity', .3 * glide(span(t, 0, .6)));
    ring.attr('stroke-dashoffset', len * (1 - snap(span(t, .3, 1))));
    mg.attr('opacity', Math.min(1, q * 2)).attr('transform', `translate(${cx} ${my + bob}) scale(${s.toFixed(4)}) translate(${-cx} ${-my})`);
    m.pose({wave: span(t, 2.4, 1.4), blink: span(t, 1.2, .08) * (1 - span(t, 1.28, .08))});
    block.seek(t, {at: .5, step: .04}, .2);
    act?.attr('opacity', snap(span(t, 1.4, .4)));
    btn?.set(span(t, 1.7, .6));
    site?.set(span(t, 2.1, .6));
    lg.attr('opacity', .85 * snap(span(t, 2.4, .6)));
    cl(t, .5);
  }};
}
