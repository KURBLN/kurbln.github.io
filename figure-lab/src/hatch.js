// Pen hatching and brush shading laid on the form. Every block carries a wrapped coordinate (distance round it,
// distance along it), so strokes run on from plane to plane like a sleeve and foreshorten with the body,
// while their spacing on the page stays even at any zoom.
import * as THREE from 'three';

export const MODES = { tone: 0, hatch: 1, both: 2, brush: 3 };
export const hatch = { hMode: { value: 0 }, hGap: { value: 6 }, hWide: { value: 1 }, hInk: { value: new THREE.Color(0x1d1916) }, hPaper: { value: new THREE.Color(0xfffaf0) } };

const STROKES = `
uniform float hMode, hGap, hWide; uniform vec3 hInk, hPaper; varying vec2 vHatch;
float hRand(float n){ return fract(sin(n*91.17+4.1)*4371.3); }
float hSoft(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hRand(i),hRand(i+1.),f); }
vec2 hTurn(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(p.x*c+p.y*s,-p.x*s+p.y*c); }
/* index, distance in pixels, gap in pixels, how much every second line is faded as spacing doubles */
vec4 hFind(vec2 p, float want, float sway){
  float px=max(length(vec2(dFdx(p.y),dFdy(p.y))),1e-6), lv=log2(want*px/.05), lo=floor(lv), gap=.05*exp2(lo), c=p.y/gap;
  c+=(hSoft(p.x*2.3+floor(c)*.0)-.5)*sway; float i=floor(c+.5);
  return vec4(i,abs(c-i)*gap/px,gap/px,mod(abs(i),2.)>.5?1.-smoothstep(.4,.95,lv-lo):1.);
}
/* one layer of pen strokes: steady, slightly uneven pressure, lifted now and then */
float hPen(vec2 p, float w, float seed){
  vec4 h=hFind(p,hGap,.3); float r=hRand(h.x+seed), t=fract(p.x*.42+r*7.), lift=smoothstep(0.,.05,t)*(1.-smoothstep(.93,1.,t));
  float half_=w*hWide*(.8+.45*hSoft(p.x*3.7+r*50.))*mix(.35,1.,lift)*h.w;
  return clamp(half_-h.y+.5,0.,1.)*min(1.,half_*2.2)*step(.02,half_);
}
float hStrokes(vec2 q, float dark){
  float a=0.; if(dark>.27) a=hPen(hTurn(q,.5),mix(.16,.6,smoothstep(.27,.72,dark)),0.);
  if(dark>.55) a=max(a,hPen(hTurn(q,-.08)+3.1,mix(.1,.5,smoothstep(.55,.8,dark)),17.));
  if(dark>.8) a=max(a,hPen(hTurn(q,1.05)+7.7,mix(.1,.42,smoothstep(.8,.9,dark)),41.));
  return a;
}
/* loaded brush: strokes of uneven weight land heavy, drag round the form and run out; some are left away.
   Only the deepest shadow closes up towards black */
float hBrush(vec2 q, float dark){
  if(dark<.5) return 0.;
  vec2 p=hTurn(q,.34); vec4 h=hFind(p,hGap*1.25,.9); float r=hRand(h.x+3.7), r2=hRand(h.x+19.), deep=smoothstep(.8,.9,dark), mid=smoothstep(.5,.8,dark);
  if(r2<.2*(1.-deep)) return 0.;
  float t=fract(p.x*.55+r*5.), len=mix(.4,.95,mid)*(.7+.5*r), run=smoothstep(0.,.05,t)*(1.-smoothstep(len*.2,len,t));
  float half_=mix(mix(.3,.62,mid)*hWide+.05*h.z,.24*h.z+.4*hWide,deep)*(.55+.9*r2)*mix(run,1.,deep*.55)*(.8+.4*hSoft(p.x*6.+r*40.))*h.w;
  float dry=(hSoft(p.x*30.+h.x*13.)-.5)*.6*hWide*(1.-run);
  return clamp(half_+dry*step(.6,half_)-h.y+.5,0.,1.)*min(1.,half_*2.5)*step(.12,half_);
}
`;
const VERT = s => { s.vertexShader = 'attribute vec2 hatchUv; varying vec2 vHatch;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHatch = hatchUv;'); };

/** Teach a toon material to hatch its own lighting. */
export function hatchBody(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, hatch); VERT(s);
    s.fragmentShader = STROKES + s.fragmentShader.replace('#include <opaque_fragment>', `
      if(hMode>.5){
        float dark=clamp(1.-dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.3,.59,.11)),0.,1.);
        vec3 base=hMode>1.5&&hMode<2.5?mix(hPaper,outgoingLight,.5):mix(hPaper,vec3(.2,.38,.85),.2*step(.001,dot(totalEmissiveRadiance,vec3(1.))));
        outgoingLight=mix(base,hInk,hMode>2.5?hBrush(vHatch,dark):hStrokes(vHatch,dark)*.94);
      }
      #include <opaque_fragment>`);
  };
  return m;
}
/** The shadow on the floor, drawn the same way. */
export function hatchFloor(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, hatch); VERT(s);
    s.fragmentShader = STROKES + s.fragmentShader.replace('#include <tonemapping_fragment>', 'if(hMode>.5) gl_FragColor=vec4(hInk,(1.-getShadowMask())*(hMode>2.5?hBrush(vHatch*.7,.68):hPen(vHatch,.5,5.)*.85));\n#include <tonemapping_fragment>');
  };
  return m;
}
