import { canvasTex } from './engine.js';
// clock face texture; h,m,s drawn as hands. noon = both hands up
export function clockTex(S) {
  const t = canvasTex(S, S, () => { }); let last = '';
  return { t, set(h, m, s) {
    const k = [h, m, s.toFixed(2)].join(); if (k === last) return; last = k; const x = t.x; x.save(); x.scale(S / 2, S / 2); x.translate(1, 1); x.fillStyle = '#fff'; x.fillRect(-1, -1, 2, 2); x.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.28318, b = i % 5 === 0; x.strokeStyle = i === 0 ? '#e01226' : '#26222e'; x.lineWidth = i === 0 ? .1 : b ? .05 : .018; x.beginPath(); x.moveTo(Math.sin(a) * .92, -Math.cos(a) * .92); x.lineTo(Math.sin(a) * (b ? .76 : .86), -Math.cos(a) * (b ? .76 : .86)); x.stroke(); }
    x.fillStyle = '#e01226'; x.save(); x.scale(.01, .01); x.font = '36px LG'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('12', 0, -52); x.fillStyle = '#26222e'; x.font = '30px LG'; x.fillText(h === 12 ? '12:00' : h + ':' + m, 0, 40); x.restore();
    const H = (a, l, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(-Math.sin(a) * .1, Math.cos(a) * .1); x.lineTo(Math.sin(a) * l, -Math.cos(a) * l); x.stroke(); };
    H((h % 12 + m / 60) / 12 * 6.28318, .46, .11, '#26222e'); H((m + s / 60) / 60 * 6.28318, .74, .075, '#26222e'); H(s / 60 * 6.28318, .82, .035, '#ff1a24'); x.fillStyle = '#26222e'; x.beginPath(); x.arc(0, 0, .08, 0, 7); x.fill(); x.restore(); t.needsUpdate = true;
  } };
}
