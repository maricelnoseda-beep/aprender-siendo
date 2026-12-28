// Ayuda de las pruebas del encastre: caja de tinta real de un texto (letra o nombre) y su margen dentro de la pieza (REQ-CLI-ABC-20).
// Caja de tinta real de un texto dentro de un elemento (letra o nombre), en px de pantalla.
module.exports = `window.__tinta = function (el) {
  const cs = getComputedStyle(el), t = el.textContent;
  const mk = document.createElement('span'); mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  el.appendChild(mk); const base = mk.getBoundingClientRect().top; mk.remove();
  const r = document.createRange(); r.selectNodeContents(el); const rr = r.getBoundingClientRect();
  const c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  const m = c.measureText(t);
  const x0 = rr.left + (rr.width - m.width) / 2;
  return { top: base - m.actualBoundingBoxAscent, bottom: base + m.actualBoundingBoxDescent, left: Math.min(rr.left, x0 - m.actualBoundingBoxLeft), right: Math.max(rr.right, x0 + m.actualBoundingBoxRight) };
};
// Solo la tinta, sin sumar la caja de avance (para el subrayado de la inicial, REQ-CLI-ABC-22)
window.__tintaPura = function (el) {
  const cs = getComputedStyle(el), r = el.getBoundingClientRect();
  const c = document.createElement('canvas').getContext('2d'); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  const m = c.measureText(el.textContent), x0 = r.left + (r.width - m.width) / 2;
  return { left: x0 - m.actualBoundingBoxLeft, right: x0 + m.actualBoundingBoxRight };
};
window.__margen = function (el, pieza) {
  const k = window.__tinta(el), p = pieza.getBoundingClientRect(), b = parseFloat(getComputedStyle(pieza).borderTopWidth) || 0;
  return Math.min(k.top - (p.top + b), (p.bottom - b) - k.bottom, k.left - (p.left + b), (p.right - b) - k.right);
};`;
