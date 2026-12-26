// Toon engine: 2 flat tones + ink lines (id/normal edges in a post pass), hard sun shadow, impact frames, speed lines.
import * as T from './three.module.js';
export { T };
const Q_ = new URLSearchParams(location.search); export const VERT = Q_.get('v') !== '0', W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, PX = Number(Q_.get('s') || 1);
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lin = (a, b, x) => clamp((x - a) / (b - a));
export const back = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hx = (h) => { const n = parseInt(h.slice(1), 16); return V((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

export const cv = document.getElementById('c');
export const R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W * PX, H * PX, false); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = true;
T.ColorManagement.enabled = false;
export const scene = new T.Scene();
export const cam = new T.PerspectiveCamera(35, W / H, 0.05, 900);

const SUN = V(-0.55, 0.8, 0.62).normalize();
export const U = {
  uSun: { value: SUN }, uTime: { value: 0 }, uSM: { value: null }, uSMat: { value: new T.Matrix4() }, uSTex: { value: 1 / 2048 },
  uLit: { value: V(1, 1, 1) }, uShd: { value: V(1, 1, 1) }, uSkyM: { value: V(1, 1, 1) }, uHaze: { value: hx('#a9d6ee') },
  uC: { value: V(0, 0, 0) }, uWind: { value: 1 }, uClay: { value: 0 },
};
// shadow map
const SZ = 2048;
const smRT = new T.WebGLRenderTarget(SZ, SZ, { depthTexture: new T.DepthTexture(SZ, SZ, T.UnsignedIntType) });
smRT.depthTexture.minFilter = smRT.depthTexture.magFilter = T.NearestFilter;
const sCam = new T.OrthographicCamera(-10, 10, 10, -10, 1, 200); sCam.layers.set(1);
const depthMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });

const COMMON = `precision highp float;
uniform vec3 uSun,uLit,uShd,uHaze,uC,uSkyM; uniform float uTime,uSTex,uWind,uClay; uniform highp sampler2D uSM; uniform mat4 uSMat;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float shad(vec3 w){vec4 s=uSMat*vec4(w,1.);vec3 q=s.xyz*.5+.5;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))||q.z>1.)return 1.;
 vec2 f=fract(q.xy/uSTex-.5);vec2 b=(floor(q.xy/uSTex-.5)+.5)*uSTex;float z=q.z-.0012;
 float a=step(z,texture(uSM,b).r),c=step(z,texture(uSM,b+vec2(uSTex,0)).r),d=step(z,texture(uSM,b+vec2(0,uSTex)).r),e=step(z,texture(uSM,b+vec2(uSTex)).r);
 return smoothstep(.35,.65,mix(mix(a,c,f.x),mix(d,e,f.x),f.y));}
`;
let idc = 7; export const newId = () => { idc = (idc * 73 + 41) % 251; return (idc + 2) / 255; };
// opts: col, shade, map, flat(ink on facets), id(0=no ink), face, stripe, glow, two(double side), jag, sky, ground, fog, vcol
export function mat(o = {}) {
  const col = hx(o.col || '#ffffff'), shade = o.shade ? hx(o.shade) : col.clone().multiply(V(.62, .62, .74));
  const D = {}; for (const k of ['map', 'flat', 'face', 'stripe', 'glow', 'jag', 'sky', 'ground', 'grass', 'fog', 'vcol', 'cap', 'flower', 'moss', 'soil']) if (o[k]) D['X_' + k.toUpperCase()] = 1;
  return new T.ShaderMaterial({
    glslVersion: T.GLSL3, side: o.two ? T.DoubleSide : (o.back ? T.BackSide : T.FrontSide), defines: D, depthWrite: !o.sky,
    uniforms: { ...U, uCol: { value: col }, uSh: { value: shade },  uId: { value: o.id === undefined ? newId() : o.id }, uMap: { value: o.map || null }, uStr: { value: hx(o.stripe || '#ff1822') }, uSW: { value: o.sw || .045 }, uMossY: { value: o.moss || 0 }, uA: { value: 1 } },
    vertexShader: COMMON + `out vec3 vN,vW,vL,vCol; out vec2 vUv;
#ifdef X_VCOL
in vec3 aCol;
#endif
#if defined(X_GRASS)||defined(X_FLOWER)
in vec4 aI; in vec3 aJ;
#endif
void main(){ vUv=uv; vCol=vec3(1.); vec3 p=position; vL=position; 
#ifdef X_VCOL
 vCol=aCol;
#endif
#if defined(X_GRASS)||defined(X_FLOWER)
 float SZG=aJ.z; vec2 c=mod(aI.xy*SZG-uC.xz+SZG*.5,SZG)-SZG*.5; float r=length(c)/(SZG*.5); vec2 wp=c+uC.xz;
 float s=smoothstep(1.,.65,r)*(.55+.9*vn(wp*.35)); float a=aI.z*6.283; 
 vec3 q=vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));
#ifdef X_GRASS
 q.xz*=.7+.6*s; q.y*=s*aI.w;
 float wv=sin(uTime*1.7+wp.x*.5+wp.y*.35)*.5+sin(uTime*2.9+wp.x*1.3)*.2;
 q.xz+=(vec2(cos(a*3.),sin(a*3.))*.09+vec2(.12,.04)*wv*uWind)*uv.y*uv.y*aI.w*6.;
#else
 q*=step(r,.85); q.y+=aI.w*s;
#endif
 vec4 w=vec4(q.x+wp.x,q.y,q.z+wp.y,1.); vN=vec3(0,1,0); vCol=vec3(vn(wp*.35),aI.z,aJ.x);
#else
 vec4 w=modelMatrix*vec4(p,1.); vN=mat3(modelMatrix)*normal;
#endif
 vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + `in vec3 vN,vW,vL,vCol; in vec2 vUv; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec3 uCol,uSh,uStr; uniform float uId,uSW,uMossY,uA; uniform sampler2D uMap;
void main(){
#ifdef X_FLAT
 vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));
#else
 vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
#endif
#ifdef X_SKY
 o0=vec4(texture(uMap,vUv).rgb*uSkyM,1.); o1=vec4(.5,.5,1.,0.); return;
#endif
 vec3 c=uCol,sh=uSh; float ID=uId;
#ifdef X_VCOL
 c*=vCol; sh*=vCol;
#endif
#ifdef X_MAP
 vec4 tx=texture(uMap,vUv); c*=tx.rgb; sh*=tx.rgb;
#endif
#ifdef X_FACE
 if(vL.z>0.){vec4 f=texture(uMap,vL.xy/.62+.5); c=mix(c,f.rgb/max(f.a,.001),f.a); sh=mix(sh,f.rgb/max(f.a,.001)*vec3(.88,.86,.95),f.a);}
#endif
#ifdef X_CAP
 vec4 f=texture(uMap,vUv); c=f.rgb; sh=f.rgb*vec3(.66,.62,.72);
#endif
#ifdef X_STRIPE
 float d=abs(vUv.x-.5); if(d<uSW){c=uStr;sh=uStr*vec3(.68,.6,.72);}
#endif
#ifdef X_MOSS
 if(N.y>.30+.5*vn(vL.xz*1.7+vL.y)){c=vec3(.50,.80,.25);sh=vec3(.27,.58,.22);}
#endif
 float l=dot(N,uSun);
#ifdef X_JAG
 l+= (vn(vL.xy*7.+vL.z*5.)-.5)*.75;
#endif
#ifdef X_GROUND
 l=.8; float n=vn(vW.xz*.09)*.6+mix(vn(vW.xz*.3),.5,smoothstep(40.,130.,length(vW-cameraPosition)))*.4; float n2=mix(vn(vW.xz*vec2(.9,1.6)),.5,smoothstep(12.,45.,length(vW-cameraPosition))); 
 c=mix(vec3(.45,.76,.26),vec3(.60,.86,.33),smoothstep(.42,.52,n+.10*n2)); c=mix(c,vec3(.36,.68,.25),smoothstep(.62,.70,vn(vW.xz*.13+40.)+.12*n2));
 sh=c*vec3(.55,.68,.62);
#endif
#ifdef X_SOIL
 { float n=vn(vW.xz*.35)*.6+vn(vW.xz*1.1)*.4; c=mix(vec3(.80,.60,.40),vec3(.90,.72,.50),smoothstep(.45,.52,n)); c=mix(c,vec3(.70,.50,.34),smoothstep(.66,.71,vn(vW.xz*.8+30.))); sh=c*vec3(.60,.52,.62); }
#endif
#ifdef X_GRASS
 l=.8; float n=vn(vW.xz*.09)*.6+vn(vW.xz*.3)*.4; c=mix(vec3(.40,.72,.24),vec3(.55,.83,.30),smoothstep(.42,.52,n)); c=mix(c*.84,mix(vec3(.62,.90,.34),vec3(.74,.95,.42),step(.6,vCol.y)),vUv.y*vUv.y); sh=c*vec3(.55,.68,.62);
#endif
#ifdef X_FLOWER
 l=.8; c=vCol.z<.5?vec3(1.):vCol.z<.75?vec3(1.,.86,.35):vec3(1.,.62,.66); sh=c*vec3(.65,.65,.8);
#endif
 float w=max(fwidth(l),.004); float lit=smoothstep(-w,w,l-.12); lit*=shad(vW+N*.03);
 vec3 o=mix(sh*uShd,c*uLit,lit);
#ifdef X_FLAT
 o*=.93+.10*N.y+.05*N.z;
#endif
#ifdef X_GLOW
 o=uCol;
#endif
 float dist=length(vW-cameraPosition);
#if defined(X_FOG)||defined(X_GROUND)||defined(X_GRASS)
 o=mix(o,uHaze*uSkyM,smoothstep(40.,420.,dist)*.55);
#endif
 vec3 vn3=normalize(mat3(viewMatrix)*N);
 o0=vec4(o,1.); 
#if defined(X_GRASS)||defined(X_FLOWER)
 o1=vec4(1.,0.,0.,0.);
#elif defined(X_FLAT)
 o1=vec4(vn3*.5+.5,ID);
#else
 o1=vec4(.5,.5,1.,ID);
#endif
}`,
  });
}
// main target + composite
const rt = new T.WebGLMultipleRenderTargets(W * PX, H * PX, 2, { samples: 4 });
for (const t of rt.texture) { t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; }
export const P = { uInk: { value: 1.6 }, uImpact: { value: 0 }, uCen: { value: new T.Vector2(.5, .5) }, uSpeed: { value: 0 }, uSAng: { value: 0 }, uSeed: { value: 0 }, uFlash: { value: 0 }, uFlashC: { value: V(1, 1, 1) }, uVig: { value: .07 }, uBlur: { value: 0 }, uWhip: { value: 0 }, uDim: { value: 0 } };
const post = new T.ShaderMaterial({
  glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...P, uA: { value: rt.texture[0] }, uB: { value: rt.texture[1] }, uR: { value: new T.Vector2(W * PX, H * PX) }, uK: { value: PX } },
  vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `precision highp float; in vec2 v; out vec4 o; uniform sampler2D uA,uB; uniform vec2 uR,uCen; uniform float uK,uInk,uImpact,uSpeed,uSAng,uSeed,uFlash,uVig,uBlur,uWhip,uDim; uniform vec3 uFlashC;
float h1(float p){return fract(sin(p*127.1+uSeed*3.7)*43758.5453);}
float edge(vec2 q){vec4 c=texture(uB,q);float e=0.,g=0.;vec2 d=uInk*uK/uR; 
 for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 s=texture(uB,q+d*vec2(cos(a),sin(a)));float m=max(s.a,c.a);
  if(m>.01&&!(s.x>.75&&s.y<.35&&s.a<.2)&&!(c.x>.75&&c.y<.35&&c.a<.2)){e=max(e,smoothstep(.002,.007,abs(s.a-c.a)));}
  if(i%2==0&&c.a>.01&&c.a<.995&&abs(s.a-c.a)<.002){vec3 n0=c.xyz*2.-1.,n1=s.xyz*2.-1.;g=max(g,smoothstep(.10,.30,1.-dot(n0,n1)));}}
 return max(e,g*.62);}
void main(){ vec2 q=v; vec3 c;
 if(uBlur>.001||abs(uWhip)>.001){c=vec3(0);for(int i=0;i<10;i++){float k=(float(i)/9.-.5);vec2 p=q+(q-uCen)*k*uBlur+vec2(k*uWhip,0.);c+=texture(uA,clamp(p,.001,.999)).rgb;}c/=10.;}
 else {c=texture(uA,q).rgb; c=mix(c,vec3(.075,.055,.10),edge(q));}
 vec2 asp=vec2(uR.x/uR.y,1.);
 if(uImpact>.5){float L=dot(c,vec3(.3,.6,.1)); float e=edge(q); vec4 b=texture(uB,q); vec2 r=(q-uCen)*asp; if(uR.y>uR.x) r*=1.75; float a=atan(r.y,r.x),d=length(r);
  float ln=0.; for(int k=0;k<2;k++){float n=k==0?90.:47.;float s=floor((a/6.2832+.5)*n);float w=h1(s+float(k)*50.);float f=abs(fract((a/6.2832+.5)*n)-.5);ln=max(ln,step(f,.5*w*smoothstep(.12+.5*h1(s+9.),1.3,d)));}
  float ob=step(.5,smoothstep(.0,.02,b.a)); vec3 A,B; if(uImpact<1.5){A=vec3(.93,.12,.16);B=vec3(.10,.02,.08);}else{A=vec3(.94,.90,.82);B=vec3(.09,.09,.18);}
  float dark=max(ob,ln); c=mix(A,B,dark); c=mix(c,A,e*ob*.9*(1.-.0)); c=mix(c,A,step(d,.035+.03*h1(floor(a*7.))));  }
 if(uSpeed>.01){float ca=cos(uSAng),sa=sin(uSAng);vec2 r=(q-.5)*asp;vec2 p=vec2(ca*r.x+sa*r.y,-sa*r.x+ca*r.y);float row=floor(p.y*70.);float hh=h1(row);float x=fract(p.x*.45+h1(row+31.)+uSeed*.37);
  float ln=step(1.-uSpeed*.35,hh)*smoothstep(0.,.25,x)*step(x,.3+.4*h1(row+7.))*step(abs(fract(p.y*70.)-.5),.10+.16*h1(row+3.));c=mix(c,vec3(1.),ln*.9);}
 vec2 z=(q-.5)*1.25; c*=1.-uVig*smoothstep(.25,.95,dot(z,z)*1.6); c=mix(c,uFlashC,uFlash); c*=1.-uDim; o=vec4(c,1.);}`,
});
const pScene = new T.Scene(), pCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); pScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));
export const shadow = { c: V(0, 0, 0), r: 12 };
export function draw() {
  const c = shadow.c, r = shadow.r; sCam.left = sCam.bottom = -r; sCam.right = sCam.top = r; sCam.position.copy(c).addScaledVector(SUN, 90); sCam.lookAt(c); sCam.updateProjectionMatrix(); sCam.updateMatrixWorld();
  U.uSMat.value.multiplyMatrices(sCam.projectionMatrix, sCam.matrixWorldInverse); U.uSM.value = null;
  scene.overrideMaterial = depthMat; R.setRenderTarget(smRT); R.render(scene, sCam); scene.overrideMaterial = null;
  U.uSM.value = smRT.depthTexture; R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); R.render(pScene, pCam);
}
export function mesh(g, m, par, cast = true) { const o = new T.Mesh(g, m); o.frustumCulled = false; if (cast) o.layers.enable(1); if (par) par.add(o); return o; }
export function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; t.x = x; t.premultiplyAlpha = false; return t; }

// convex polytope from random cut planes -> big crisp facets
export function rockGeo(seed, sx, sy, sz, n = 16, jit = .16, front = 0) {
  const r = rng(seed * 977 + 13), pl = [];
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + r() * .9, q = Math.sqrt(1 - y * y); const v = V(Math.cos(a) * q + (r() - .5) * .3, y + (r() - .5) * .3, Math.sin(a) * q + (r() - .5) * .3).normalize(); pl.push([v, 1 - jit * r() * 1.6]); }
  if (front) { pl.push([V(0, 0, 1), front]); n++; }
  const pos = [];
  for (let i = 0; i < n; i++) {
    const [N, d] = pl[i], u = V(Math.abs(N.y) < .9 ? 0 : 1, Math.abs(N.y) < .9 ? 1 : 0, 0).cross(N).normalize(), w = N.clone().cross(u);
    let poly = [[-9, -9], [9, -9], [9, 9], [-9, 9]].map(([a, b]) => N.clone().multiplyScalar(d).addScaledVector(u, a).addScaledVector(w, b));
    for (let j = 0; j < n && poly.length; j++) if (j !== i) { const [M, e] = pl[j], out = []; for (let k = 0; k < poly.length; k++) { const A = poly[k], B = poly[(k + 1) % poly.length], da = M.dot(A) - e, db = M.dot(B) - e; if (da <= 0) out.push(A); if (da * db < 0) out.push(A.clone().lerp(B, da / (da - db))); } poly = out; }
    for (let k = 1; k + 1 < poly.length; k++) for (const p of [poly[0], poly[k], poly[k + 1]]) pos.push(p.x * sx, p.y * sy, p.z * sz);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// superellipsoid (p>2 = boxier)
export function sup(sx, sy, sz, p = 2, seg = 28) { const g = new T.SphereGeometry(1, seg, seg * .7 | 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 / Math.pow(Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p, 1 / p); a.setXYZ(i, x * k * sx, y * k * sy, z * k * sz); } g.computeVertexNormals(); return g; }
export function box(x, y, z) { return new T.BoxGeometry(x, y, z); }
export function ik(a, b, l1, l2, pole) { const d = b.clone().sub(a); let L = d.length(); const m = (l1 + l2) * .999; if (L > m) { d.multiplyScalar(m / L); L = m; } const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); d.normalize(); const q = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return { mid: a.clone().addScaledVector(d, x).addScaledVector(q, h), end: a.clone().addScaledVector(d, L) }; }
