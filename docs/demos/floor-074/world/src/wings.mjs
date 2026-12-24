// Gliding from high places: a pair of wings that opens on the back of whoever leaps, and folds on landing.
// Drawn from numbers: three rows of feathers a side, no outside model or texture. The device is this project's own proposal.
// ai_assisted: true, human_reviewed: false
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function feather(len, wide, x, y, z, turn, tone, share) {
  const g = new THREE.PlaneGeometry(wide, len, 2, 5).translate(0, -len / 2, 0), p = g.attributes.position, c = new Float32Array(p.count * 3), w = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const t = -p.getY(i) / len, u = p.getX(i) / (wide / 2); p.setX(i, p.getX(i) * (t < .72 ? .55 + .45 * Math.sin(Math.min(1, t / .5) * Math.PI / 2) : Math.sqrt(Math.max(.01, 1 - ((t - .72) / .28) ** 2)))); p.setZ(i, -.05 * u * u - .10 * t * t * len); const k = tone * (1 - .30 * (1 - t)) * (Math.abs(u) < .01 ? 1.12 : 1); c.set([.80 * k, .93 * k, 1.06 * k], i * 3); w[i] = share; }
  g.rotateZ(turn).translate(x, y, z); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aSpan', new THREE.BufferAttribute(w, 1)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
}
export function createWings(scene) {
  const parts = [], arm = t => [.10 + 2.05 * t, .34 * Math.sin(t * 2.5) + .10 * t];
  for (let i = 0; i < 11; i++) { const t = (i + 1) / 11, [x, y] = arm(t); parts.push(feather(.85 + .85 * t, .27, x, y, 0, .12 + 1.12 * t * t, .92, t)); }
  for (let i = 0; i < 10; i++) { const t = (i + .6) / 10, [x, y] = arm(t); parts.push(feather(.55 + .42 * t, .25, x, y + .02, .03, .10 + .95 * t * t, 1.0, t)); }
  for (let i = 0; i < 12; i++) { const t = (i + .5) / 12, [x, y] = arm(t); parts.push(feather(.30 + .12 * t, .23, x, y + .05, .055, .05 + .8 * t * t, 1.1, t)); }
  const geo = mergeGeometries(parts), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x5f9fd0, emissiveIntensity: .28 }), U = { uOpen: { value: 0 }, uBeat: { value: 0 } };
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSpan; uniform float uOpen, uBeat;').replace('#include <begin_vertex>', `vec3 transformed=position; float fold=1.-uOpen; transformed.x*=mix(1.,.16,fold*fold); transformed.y-=fold*aSpan*.55; transformed.z-=fold*.12*aSpan; float a=uBeat*aSpan+.16*aSpan*uOpen; transformed.z+=sin(a)*transformed.x;`); };
  mat.customProgramCacheKey = () => 'f074-wings'; const root = new THREE.Group(); root.name = 'wings'; for (const s of [-1, 1]) { const m = new THREE.Mesh(geo, mat); m.scale.x = s; m.position.x = s * .05; m.frustumCulled = false; root.add(m); } root.visible = false; scene.add(root);
  let open = 0, t = 0; const up = new THREE.Vector3();
  return {
    root, get open() { return open; },
    /** hero: the root of the body; on: gliding now; pull: 0..1, how hard it is being steered up or round. */
    update(dt, hero, on, pull = 0) { t += dt; open += ((on ? 1 : 0) - open) * Math.min(1, dt * (on ? 7 : 11)); root.visible = open > .03 && hero.visible; if (!root.visible) return; U.uOpen.value = open; U.uBeat.value = Math.sin(t * 2.1) * .07 + pull * .10 + (1 - open) * .5; root.quaternion.copy(hero.quaternion); up.set(0, 1.30, .17).applyQuaternion(hero.quaternion); root.position.copy(hero.position).add(up); },
    dispose() { root.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}
