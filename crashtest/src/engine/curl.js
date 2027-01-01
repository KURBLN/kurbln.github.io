// The ground itself bends: round a centre it stays flat, further out it follows an arc, down like a small planet or
// up like a picture scroll, and past the end of the arc it goes on straight. Only the picture bends. Physics, shadows
// and everybody's legs know nothing about it.
import * as THREE from 'three';
/** centre x, z | radius that stays flat, curvature 1/m (+ up, - down) | longest turn in radians, height everything is bent around */
export const curl = { curlA: { value: new THREE.Vector4(0, 0, 5, 0) }, curlB: { value: new THREE.Vector2(1, 0) } };
export const CURL_GLSL = `
uniform vec4 curlA; uniform vec2 curlB;
vec3 curlUp(vec3 p){
  vec2 d=p.xz-curlA.xy; float r=length(d), s=r-curlA.z, k=abs(curlA.w); if(s<=0.||k<1e-5) return p;
  float g=sign(curlA.w), y=p.y-curlB.y, t=min(s*k,curlB.x), rest=s-t/k, sn=sin(t), cs=cos(t);
  float along=curlA.z+sn/k+cs*rest-g*sn*y, high=curlB.y+g*((1.-cs)/k+sn*rest)+cs*y; vec2 o=curlA.xy+d/r*along;
  return vec3(o.x,high,o.y);
}`;
export function setCurl({ x = 0, z = 0, y = 0, flat = 5, bend = 0, turn = 1 } = {}) { curl.curlA.value.set(x, z, flat, bend); curl.curlB.value.set(Math.max(0.01, turn), y); }
/** The same in plain numbers, for marks drawn over the picture. Changes and returns v. */
export function curlPoint(v) {
  const a = curl.curlA.value, b = curl.curlB.value, dx = v.x - a.x, dz = v.z - a.y, r = Math.hypot(dx, dz), s = r - a.z, k = Math.abs(a.w); if (s <= 0 || k < 1e-5) return v;
  const g = Math.sign(a.w), t = Math.min(s * k, b.x), y = v.y - b.y, rest = s - t / k, sn = Math.sin(t), cs = Math.cos(t), along = a.z + sn / k + cs * rest - g * sn * y; v.y = b.y + g * ((1 - cs) / k + sn * rest) + cs * y; v.x = a.x + dx / r * along; v.z = a.y + dz / r * along; return v;
}
/** In place of three's own <project_vertex>: world place, bent, then onto the picture. */
export const PROJECT = `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;
#endif
 mvPosition=modelMatrix*mvPosition; mvPosition.xyz=curlUp(mvPosition.xyz); mvPosition=viewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`;
/** Cuts long edges in half until none is longer than most, so that big flat pieces can bend. Neighbours are cut alike. */
export function splinter(data, most) {
  const keys = Object.keys(data), out = Object.fromEntries(keys.map(k => [k, []])), P = data.position[0], n = P.length / 3, size = Object.fromEntries(keys.map(k => [k, data[k][1]]));
  const at = i => Object.fromEntries(keys.map(k => [k, Array.from(data[k][0].slice(i * size[k], (i + 1) * size[k]))])), mid = (a, b) => Object.fromEntries(keys.map(k => [k, a[k].map((v, i) => (v + b[k][i]) / 2)])), long = (a, b) => Math.hypot(a.position[0] - b.position[0], a.position[1] - b.position[1], a.position[2] - b.position[2]);
  const put = (a, b, c) => { const d = [long(a, b), long(b, c), long(c, a)], m = Math.max(...d); if (m <= most) { for (const v of [a, b, c]) for (const k of keys) out[k].push(...v[k]); return; } if (d[0] === m) { const q = mid(a, b); put(a, q, c); put(q, b, c); } else if (d[1] === m) { const q = mid(b, c); put(a, b, q); put(a, q, c); } else { const q = mid(c, a); put(a, b, q); put(q, b, c); } };
  for (let i = 0; i < n; i += 3) put(at(i), at(i + 1), at(i + 2)); return Object.fromEntries(keys.map(k => [k, [out[k], size[k]]]));
}
