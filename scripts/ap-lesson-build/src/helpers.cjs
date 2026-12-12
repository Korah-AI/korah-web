// Element builders for lesson sources. Board is 1200 x 800; y grows downward.
// text/formula/label x,y is the top-left corner unless anchor: 'middle'.
const text = (x, y, t, o = {}) => ({ type: 'text', x, y, text: t, ...o });
const math = (x, y, latex, o = {}) => ({ type: 'formula', x, y, latex, ...o });
const label = (x, y, t, o = {}) => ({ type: 'label', x, y, text: t, ...o });
const line = (x1, y1, x2, y2, o = {}) => ({ type: 'line', x1, y1, x2, y2, ...o });
const arrow = (x1, y1, x2, y2, o = {}) => ({ type: 'arrow', x1, y1, x2, y2, ...o });
const rect = (x, y, w, h, o = {}) => ({ type: 'rect', x, y, w, h, ...o });
const ellipse = (cx, cy, rx, ry, o = {}) => ({ type: 'ellipse', cx, cy, rx, ry, ...o });
const path = (d, o = {}) => ({ type: 'path', d, ...o });
const axes = (x, y, w, h, xr, yr, o = {}) => ({ type: 'axes', x, y, w, h, xr, yr, ...o });
const curve = (on, f, o = {}) => ({ type: 'curve', on, f, color: 'blue', ...o });
const area = (on, f, from, to, o = {}) => ({ type: 'area', on, f, from, to, ...o });
const dot = (x, y, o = {}) => ({ type: 'dot', x, y, ...o });

module.exports = { text, math, label, line, arrow, rect, ellipse, path, axes, curve, area, dot };
