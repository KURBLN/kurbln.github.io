// Pen hatching and brush shading laid on the form. Every block carries a wrapped coordinate (distance round it,
// distance along it), so strokes run on from plane to plane like a sleeve and foreshorten with the body,
// while their spacing on the page stays even at any zoom.
import * as THREE from 'three';
import { curl, CURL_GLSL, PROJECT } from './curl.js';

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
// bruises, grazes: watercolour washed over the form, the ink lines stay on top
const HURT = `
#ifdef HURT
uniform int hMarks; uniform vec4 hMarkA[8]; uniform vec4 hMarkB[8]; uniform vec3 hMarkN[8]; uniform vec3 hMarkD[8]; varying vec3 vHurt; varying vec3 vSkin;
/* red at first, then blue-violet, green, yellow */
vec3 hBruise(float day, float core){
  vec3 red=mix(vec3(.95,.62,.58),vec3(.78,.3,.32),core), blue=mix(vec3(.66,.55,.77),vec3(.27,.17,.42),core), green=mix(vec3(.8,.83,.52),vec3(.42,.5,.38),core), gold=mix(vec3(.97,.89,.6),vec3(.83,.68,.36),core);
  return mix(mix(mix(red,blue,smoothstep(.15,.9,day)),green,smoothstep(3.,6.,day)),gold,smoothstep(6.5,10.,day));
}
vec3 hHurt(vec3 p){
  vec3 tint=vec3(1.), face=normalize(vSkin);
  for(int i=0;i<8;i++){ if(i>=hMarks) break;
    vec4 A=hMarkA[i], B=hMarkB[i]; vec3 d=p-A.xyz; float turn=smoothstep(-.25,.25,dot(face,hMarkN[i])); if(turn<=0.) continue;
    float q0=hSoft(p.y*9.+B.w)*2.+hSoft(p.z*8.+B.w*2.)*2., q1=hSoft(p.x*9.+B.w*3.+q0)*2., blot=(hSoft(p.x*13.+q0+B.w)+hSoft(p.y*12.+q1+B.w*2.)+hSoft((p.x+p.z)*21.+q0+q1))/3.;
    if(B.x<.5){ float e=length(d)/A.w+(blot-.5)*.75, a=(1.-smoothstep(.8,1.02,e))*(.8+.2*smoothstep(.5,.85,e)), core=(1.-smoothstep(.2,.3,e)*.45)*(1.-smoothstep(.45,.62,e)); tint*=mix(vec3(1.),hBruise(B.z,core),a*turn*B.y); }
    else { vec3 dir=hMarkD[i], side=normalize(cross(hMarkN[i],dir)); float s=dot(d,side)/.02, l=dot(d,dir)/(A.w*1.5), k=floor(s), r=hRand(k+B.w), w=abs(s)*.02/A.w; if(w<1.&&r>.2){ float in_=abs(fract(s)-.5), len=(.45+.55*r)*sqrt(max(0.,1.-w*w)), run=1.-smoothstep(len*.6,len,abs(l+(r-.5)*.5));
      float a=(1.-smoothstep(.16+.2*r,.3+.2*r,in_))*run*step(.25,hSoft(l*9.+k*7.)); tint*=mix(vec3(1.),mix(vec3(.76,.2,.17),vec3(.5,.3,.22),smoothstep(1.,4.,B.z)),a*turn*B.y); } }
  }
  return tint;
}
#endif
`;
const VERT = s => { Object.assign(s.uniforms, curl); s.vertexShader = 'attribute vec2 hatchUv; varying vec2 vHatch;\n' + CURL_GLSL + '\n' + s.vertexShader.replace('#include <project_vertex>', PROJECT).replace('#include <begin_vertex>', '#include <begin_vertex>\nvHatch = hatchUv;\n#ifdef HURT\nvHurt = (hHome * vec4(transformed, 1.)).xyz; vSkin = mat3(hHome) * normal;\n#endif').replace('void main() {', '#ifdef HURT\nuniform mat4 hHome; varying vec3 vHurt; varying vec3 vSkin;\n#endif\nvoid main() {'); };

/** Teach a toon material to hatch its own lighting. */
export function hatchBody(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, hatch, m.userData.hurt || {}); VERT(s);
    s.fragmentShader = STROKES + HURT + s.fragmentShader.replace('#include <opaque_fragment>', `
      if(hMode>.5){
        float dark=clamp(1.-dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.3,.59,.11)),0.,1.);
        vec3 base=hPaper*diffuseColor.rgb;
        outgoingLight=mix(base,hInk,hMode>2.5?hBrush(vHatch,dark):hStrokes(vHatch,dark)*.94);
      }
      #ifdef HURT
      if(hMarks>0) outgoingLight*=hHurt(vHurt);
      #endif
      #include <opaque_fragment>`);
  };
  return m;
}
/** A material that can also carry bruises. Values are set by Figure.wound(). */
export function hurtBody(m) { const v4 = () => Array.from({ length: 8 }, () => new THREE.Vector4()), v3 = () => Array.from({ length: 8 }, () => new THREE.Vector3()); m.userData.hurt = { hMarks: { value: 0 }, hMarkA: { value: v4() }, hMarkB: { value: v4() }, hMarkN: { value: v3() }, hMarkD: { value: v3() }, hHome: { value: new THREE.Matrix4() } }; m.defines = { ...m.defines, HURT: '' }; return hatchBody(m); }
/** The shadow on the floor, drawn the same way. */
export function hatchFloor(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, hatch); VERT(s);
    s.fragmentShader = STROKES + s.fragmentShader.replace('#include <tonemapping_fragment>', 'if(hMode>.5) gl_FragColor=vec4(hInk,(1.-getShadowMask())*(hMode>2.5?hBrush(vHatch*.7,.68):hPen(vHatch,.5,5.)*.85));\n#include <tonemapping_fragment>');
  };
  return m;
}
