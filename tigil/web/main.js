import { R, cv, W, H, PX, draw, V, cam, shadow } from './engine.js';
import { frame, prep, check } from './story.js';
await document.fonts.load('80px LG'); prep();
window.renderFrame = (f) => { frame(f); draw(); }; window.check = check; window.ready = true;
