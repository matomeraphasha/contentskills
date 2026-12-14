import {C, stage, board, chip, rule, span, snap, glide, spring, settle, mix, easeIn} from '../../kit.js';
import {mascot, logo} from '../../brand.js';

// The CBG AI Agency intro sting: the mascot springs up out of a soft teal glow and waves, the logo (or the name as a
// wordmark) builds under it on a drawing rule, then the tagline arrives as a glass pill. Everything eases out together
// before the card ends, so it cuts cleanly into the first scene. `mascot` and `logo` are picture addresses; left out,
// the theme's art/mascot.png and art/logo.png are used, and without those a drawn stand-in and the name in type.
export const meta = {duration: 3};
export const defaults = {name: 'CBG AI Agency', tagline: 'AI agents that work for you', mascot: null, logo: null, field: 'charcoal', wave: true};

export async function mount(el, props = defaults) {
  const p = {...defaults, ...props}, st = stage(el, {mode: 'tall', field: p.field}), b = board(st), cx = 540, my = 620, ms = 520;
  const glow = b.append('circle').attr('cx', cx).attr('cy', my).attr('r', ms * .46).attr('fill', C.accent).attr('filter', st.url('blurBig'));
  const ring = b.append('circle').attr('cx', cx).attr('cy', my).attr('r', ms * .5).attr('fill', 'none').attr('stroke', C.accent).attr('stroke-width', 6).attr('stroke-linecap', 'round').attr('transform', `rotate(-90 ${cx} ${my})`);
  const len = 2 * Math.PI * ms * .5; ring.attr('stroke-dasharray', len);
  const mg = b.append('g'), m = await mascot(mg, {x: cx - ms / 2, y: my - ms / 2, w: ms, h: ms, image: p.mascot ?? undefined});
  const lg = b.append('g'), mark = await logo(lg, {cx, y: 960, w: 780, h: 200, image: p.logo ?? undefined, name: p.name});
  const ry = 960 + mark.h + 50, line = rule(b, cx - 180, ry, cx + 180, ry, {width: 4, color: C.accent});
  const pill = p.tagline ? chip(st, b, p.tagline, {x: cx, y: ry + 46, size: 28, align: 'middle', dot: 'accent'}) : null;
  const out = meta.duration - .45;
  return {seek(t) {
    st.tick(t);
    const q = spring(span(t, 0, .7)), s = Math.max(.001, q), o = 1 - glide(span(t, out, .4)), bob = Math.sin(t * 2.6) * 8 * glide(span(t, .6, .6));
    glow.attr('opacity', .32 * glide(span(t, 0, .6)) * o);
    ring.attr('stroke-dashoffset', len * (1 - snap(span(t, .15, .9)))).attr('opacity', .7 * o);
    mg.attr('opacity', Math.min(1, q * 2) * o).attr('transform', `translate(${cx} ${my + 60 * (1 - Math.min(1, q)) + bob}) scale(${(s * mix(1, .94, easeIn(span(t, out, .4)))).toFixed(4)}) translate(${-cx} ${-my})`);
    m.pose({wave: p.wave ? span(t, .7, 1.3) : 0, blink: span(t, 2.05, .08) * (1 - span(t, 2.13, .08))});
    const a = settle(span(t, .55, .7));
    lg.attr('opacity', glide(span(t, .55, .4)) * o).attr('transform', `translate(0 ${((1 - a) * 40).toFixed(2)})`);
    line.range(.5 - .5 * snap(span(t, .8, .6)), .5 + .5 * snap(span(t, .8, .6))).node.attr('opacity', o);
    pill?.set(span(t, 1.15, .6)); pill?.g.attr('opacity', Math.min(1, span(t, 1.15, .6) * 2.2) * o);
  }};
}
