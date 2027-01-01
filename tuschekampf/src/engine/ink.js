// The drawing itself, in screen space.
//  1 every plane is painted with its own number  2 edges are found where number or depth changes, and each edge
//  pixel decides how wide the pen is there  3 widths spread outward as a distance field  4 the field becomes ink.
// Because the width travels with the edge, strokes swell and thin smoothly and stay crisp at any size or curve.
import * as THREE from 'three';
import { cover, isPlain, LENS_GLSL } from './lens.js';
import { curl, CURL_GLSL } from './curl.js';

export const BODY = 1, OVER = 2; // render layers: numbered planes, and overlays drawn above the ink
const sunDir = { value: new THREE.Vector3(0, 1, 0) }, lens = { lensA: { value: new THREE.Vector4() }, lensB: { value: new THREE.Vector4() }, lensC: { value: new THREE.Vector4() } };
// jid below 200 is the doll and its scarf, 200 to 249 are props, 250 is the ground
const idMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { sunDir, ...curl },
  vertexShader: `${CURL_GLSL}
attribute float pid; attribute float jid; varying float vP; varying float vJ; varying vec3 vN; void main(){ vP=pid; vJ=jid; mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix; vP+=float(gl_InstanceID)*173.;
#endif
 vN=mat3(m)*normal; vec4 w=m*vec4(position,1.); w.xyz=curlUp(w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: 'uniform vec3 sunDir; varying float vP; varying float vJ; varying vec3 vN; void main(){ float p=floor(vP+.5); gl_FragColor=vec4(mod(p,256.)/255.,floor(p/256.)/255.,floor(vJ+.5)/255.,.8+.2*dot(normalize(vN),sunDir)); }',
});
const vertexShader = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const NOISE = `
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y); }`;
const pass = (uniforms, fragmentShader, more = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader, uniforms, fragmentShader, ...more });
const edgeMat = pass({ ...lens, ids: { value: null }, deep: { value: null }, px: { value: new THREE.Vector2() }, unit: { value: 1 }, near: { value: 1 }, far: { value: 100 }, reach: { value: 10 }, haze: { value: 0 }, weight: { value: 1 }, style: { value: 0 }, soft: { value: 1 } }, `
  uniform sampler2D ids, deep; uniform vec2 px; uniform float unit, near, far, reach, haze, weight, style, soft; varying vec2 vUv;
  ${LENS_GLSL} ${NOISE}
  float dist(vec2 b){ float d=texture2D(deep,b).x; return near*far/(far-d*(far-near)); }
  bool diff(vec4 a, vec4 b){ return any(greaterThan(abs(a.rgb-b.rgb), vec3(.002))); }
  void main(){
    vec2 s=vUv/px/unit; // page position in CSS pixels
    float brush=smoothstep(.5,1.,style);
    vec2 u=vUv+(vec2(noise(s/52.),noise(s/52.+31.))-.5)*px*unit*(1.2*style+2.*brush)*min(weight,1.6);
    vec2 b=bend(u); vec4 c=texture2D(ids,b); gl_FragColor=vec4(900.,900.,0.,0.);
    if(c.a<.5) return;
    float z=dist(b), mist=exp(-z*z*haze*haze); if(mist<.03) return; int kind=0; bool ground=c.b>.97; float fine=c.b<.78?.03:.14;
    for(int i=0;i<4;i++){
      vec2 o=i==0?vec2(1.,0.):i==1?vec2(0.,1.):i==2?vec2(-1.,0.):vec2(0.,-1.);
      vec2 q=bend(u+o*px); vec4 n=texture2D(ids,q); float zn=n.a<.5?1e4:dist(q), gap=zn-z;
      if(ground&&n.b>.97){ float before=z-dist(bend(u-o*px)); if(gap>.5+max(0.,before)*3.+z*.012) kind=3; continue; } // a ridge hides ground behind it
      if(!diff(c,n)) continue; bool other=abs(n.b-c.b)>.002; float lim=other?fine:fine*1.6;
      if(gap>lim) kind=3;                                      // contour, owned by the nearer form
      else if(gap<-lim) continue;
      else if(i<2) kind=max(kind,other?2:1);                   // join, or plane change
    }
    if(kind==0) return;
    float lit=(c.a-.8)*5., size=clamp(pow(reach/max(z,.1),1.05),.5,1.9), press=noise(s/44.+7.)*.7+noise(s/15.+3.)*.3;
    float w=kind==3?1.:kind==2?.62:.4, a=kind==3?1.:(kind==2?.88:.62)*soft;
    float pen=mix(.72,1.3,press)*mix(1.3,.7,smoothstep(-.4,.7,lit));
    float br=size*(kind==3?mix(.55,1.55,press)*mix(1.6,.55,smoothstep(-.45,.6,lit)):kind==2?(press*1.7-.2)*mix(1.5,.75,smoothstep(-.3,.6,lit)):(press*2.4-1.)*mix(1.5,.55,smoothstep(-.5,.3,lit)));
    w*=mix(mix(1.,pen,min(style*2.,1.)),br,brush)*weight*unit; a=mix(a,1.,brush);
    if(brush>.5){ if(w<.3) return; w=max(w,kind==3?.5*unit:.36*unit); }
    else { float m=max(w,.5); a*=min(1.,w/m); w=m; }
    gl_FragColor=vec4(0.,0.,w,a*mist);
  }`);
const spreadMat = pass({ map: { value: null }, px: { value: new THREE.Vector2() }, hop: { value: 1 } }, `
  uniform sampler2D map; uniform vec2 px; uniform float hop; varying vec2 vUv;
  void main(){ vec4 best=vec4(900.,900.,0.,0.); float top=-1e4;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y))*hop; vec4 s=texture2D(map,vUv+o*px); if(s.a<=0.) continue; s.xy+=o; float v=s.z-length(s.xy); if(v>top){ top=v; best=s; } }
    gl_FragColor=best; }`);
const inkMat = pass({ map: { value: null }, px: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2() }, unit: { value: 1 }, style: { value: 0 }, ink: { value: new THREE.Color(0x1d1916) } }, `
  uniform sampler2D map; uniform vec2 px, res; uniform float unit, style; uniform vec3 ink; varying vec2 vUv; ${NOISE}
  void main(){
    vec2 g=vUv*res-.5, i=floor(g); float top=-1e4, a=0., blur=0.;
    for(int k=0;k<4;k++){ vec2 t=i+vec2(mod(float(k),2.),floor(float(k)*.5)); vec4 s=texture2D(map,(t+.5)/res); if(s.a<=0.) continue; float v=s.z-length(s.xy+t-g); blur+=clamp(v+.5,0.,1.)*s.a*.25; if(v>top){ top=v; a=s.a; } }
    float brush=smoothstep(.5,1.,style); vec2 s=vUv*res/unit;
    top+=brush*(noise(s/2.3)-.55)*.7*unit*smoothstep(1.2,3.,(top+1.)/unit+1.);
    float o=mix(clamp(top+.5,0.,1.)*a,blur,.5*(1.-brush)); if(o<.01) discard; gl_FragColor=vec4(ink,o);
    #include <colorspace_fragment>
  }`, { transparent: true });
const copyMat = pass({ ...lens, map: { value: null } }, `uniform sampler2D map; varying vec2 vUv; ${LENS_GLSL}
  void main(){ vec4 c=texture2D(map,bend(vUv)); if(c.a<.002) discard; gl_FragColor=vec4(c.rgb/c.a,c.a);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=gl_FragColor.a; }`, { transparent: true, premultipliedAlpha: true });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), inkMat), quadScene = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quad.frustumCulled = false; quadScene.add(quad);
const size = new THREE.Vector2(), clear = new THREE.Color(), pool = {};
function target(name, w, h, make) { let t = pool[name]; if (!t) t = pool[name] = make(w, h); else if (t.width !== w || t.height !== h) t.setSize(w, h); return t; }
const NEAREST = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
const idTarget = (w, h) => { const t = new THREE.WebGLRenderTarget(w, h, NEAREST); t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); return t; };
const field = (w, h) => new THREE.WebGLRenderTarget(w, h, { ...NEAREST, type: THREE.HalfFloatType, depthBuffer: false });
const picture = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 2 });
// the bend magnifies the middle of the off-screen picture, so ruled lines are drawn finer to match
const widths = (scene, k) => scene.traverse(o => { const m = o.material; if (m?.isLineMaterial) { if (k === null) { if (m.userData.lw) m.linewidth = m.userData.lw; m.userData.lw = 0; } else if (!m.userData.lw) { m.userData.lw = m.linewidth; m.linewidth *= k; } } });

export const setSun = v => sunDir.value.copy(v).normalize();

/** Shaded scene, then ink, then overlays. style: 0 even line, 0.5 pen, 1 brush. */
export function draw(renderer, scene, camera, L, { weight = 1.5, fade = 1, style = 0, reach = 10, haze = 0, detail = 1.5, edge = 1.2, finest = 6, onScale } = {}) {
  renderer.getDrawingBufferSize(size);
  const bent = !isPlain(L), C = bent ? cover(L) : { x: 0, y: 0, w: L.T * L.a, h: L.T }, G = C.h / L.T, limit = renderer.capabilities.maxTextureSize / Math.max(size.x, size.y), area = size.x * size.y;
  lens.lensA.value.set(L.T, L.a, L.c, L.type); lens.lensB.value.set(L.ex, L.ey, +bent, 0); lens.lensC.value.set(C.x, C.y, C.w, C.h);
  const k = Math.min(bent ? Math.max(1, Math.min(finest, 1.8 * G)) : detail, limit, Math.sqrt((bent ? 6e6 : 1.2e7) / area)), ids = target('ids', Math.round(size.x * k), Math.round(size.y * k), idTarget);
  const r = renderer.getPixelRatio(), auto = renderer.autoClear, alpha = renderer.getClearAlpha(); renderer.getClearColor(clear);
  const layer = (n, to) => { camera.layers.set(n); renderer.setRenderTarget(to); renderer.render(scene, camera); }, stamp = (m, to = null) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(quadScene, flatCam); };
  try {
    if (bent) { const n = camera.near; camera.projectionMatrix.makePerspective((C.x - C.w) * n, (C.x + C.w) * n, (C.y + C.h) * n, (C.y - C.h) * n, n, camera.far); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
    renderer.autoClear = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setClearColor(0, 0);
    scene.overrideMaterial = idMat; layer(BODY, ids); scene.overrideMaterial = null;
    // edges and their spread, at up to twice the screen's own resolution
    const e = Math.min(edge, limit), W = Math.round(size.x * e), H = Math.round(size.y * e), unit = r * e, a = target('a', W, H, field), b = target('b', W, H, field), u = edgeMat.uniforms;
    u.ids.value = ids.texture; u.deep.value = ids.depthTexture; u.px.value.set(1 / W, 1 / H); u.unit.value = unit; u.near.value = camera.near; u.far.value = camera.far; u.reach.value = reach; u.haze.value = haze; u.weight.value = weight; u.style.value = style; u.soft.value = fade;
    stamp(edgeMat, a); let from = a, to = b; spreadMat.uniforms.px.value.set(1 / W, 1 / H);
    for (let hop = 2 ** Math.ceil(Math.log2(Math.min(64, Math.max(2, weight * unit * (style > 0.7 ? 5 : 1.8))))) / 2; hop >= 1; hop /= 2) { spreadMat.uniforms.map.value = from.texture; spreadMat.uniforms.hop.value = hop; stamp(spreadMat, to); [from, to] = [to, from]; }
    let soft;
    if (bent) { // the flat picture is drawn larger, then bent into place
      const s = Math.min(1, 4096 / Math.max(ids.width, ids.height)); soft = target('soft', Math.round(ids.width * s), Math.round(ids.height * s), picture);
      onScale?.(soft.width / size.x / G); widths(scene, 1 / G); renderer.setRenderTarget(null); renderer.clear(); renderer.shadowMap.needsUpdate = true; layer(0, soft); renderer.autoClear = false; copyMat.uniforms.map.value = soft.texture; stamp(copyMat);
    } else { renderer.shadowMap.needsUpdate = true; layer(0, null); }
    const v = inkMat.uniforms; v.map.value = from.texture; v.px.value.set(1 / size.x, 1 / size.y); v.res.value.set(W, H); v.unit.value = unit; v.style.value = style;
    renderer.autoClear = false; stamp(inkMat);
    if (bent) { renderer.autoClear = true; layer(OVER, soft); renderer.autoClear = false; stamp(copyMat); } else layer(OVER, null);
  } finally {
    if (bent) widths(scene, null); camera.updateProjectionMatrix(); camera.layers.set(0); scene.overrideMaterial = null; renderer.setRenderTarget(null); renderer.setClearColor(clear, alpha); renderer.autoClear = auto;
  }
}
