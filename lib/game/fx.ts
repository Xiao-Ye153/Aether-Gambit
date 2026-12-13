import * as THREE from 'three'
import { Stage, PI } from './stage'
import { SFX } from './audio'
export const ez = (k: number) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
export const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
export const Y = (v: THREE.Vector3, y: number) => v.clone().add(new THREE.Vector3(0, y, 0))
const AD = THREE.AdditiveBlending, UP = new THREE.Vector3(0, 1, 0), V3 = THREE.Vector3
const GEO = { box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 12, 10), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), ico: new THREE.IcosahedronGeometry(.28, 0), cone: new THREE.ConeGeometry(1, 1, 6), ring: new THREE.RingGeometry(.25, .4, 40), shaft: new THREE.CylinderGeometry(.02, .02, 1, 5) }
const bc = new Map<string, THREE.MeshBasicMaterial>()
const bmat = (c: number, o = 1, add = true) => { const k = c + '_' + o + add; let m = bc.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: add ? AD : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }); bc.set(k, m) } return m }

// Pool partikel: satu InstancedMesh, tanpa alokasi per partikel
class Pool {
  m: THREE.InstancedMesh; i = 0; any = false; cap: number
  p: Float32Array; v: Float32Array; l: Float32Array; l0: Float32Array; sz: Float32Array; g: Float32Array; d = new THREE.Object3D(); c = new THREE.Color()
  constructor(scene: THREE.Scene, cap: number, add: boolean) {
    this.cap = cap; this.m = new THREE.InstancedMesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: add, blending: add ? AD : THREE.NormalBlending, depthWrite: !add }), cap)
    this.m.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < cap; i++) { this.m.setMatrixAt(i, z); this.m.setColorAt(i, this.c) }
    scene.add(this.m); this.p = new Float32Array(cap * 3); this.v = new Float32Array(cap * 3); this.l = new Float32Array(cap); this.l0 = new Float32Array(cap).fill(1); this.sz = new Float32Array(cap); this.g = new Float32Array(cap)
  }
  spawn(P: THREE.Vector3, v: THREE.Vector3, col: number, sz: number, life: number, g: number) {
    const i = this.i++ % this.cap; this.p.set([P.x, P.y, P.z], i * 3); this.v.set([v.x, v.y, v.z], i * 3); this.l[i] = this.l0[i] = life; this.sz[i] = sz; this.g[i] = g
    this.c.set(col); this.m.setColorAt(i, this.c); this.m.instanceColor!.needsUpdate = true; this.any = true
  }
  update(dt: number) {
    if (!this.any) return; let live = 0, d = this.d
    for (let i = 0; i < this.cap; i++) {
      if (this.l[i] <= 0) continue; this.l[i] -= dt; const j = i * 3
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt; this.v[j + 1] -= this.g[i] * dt
      const s = this.l[i] > 0 ? this.sz[i] * (this.l[i] / this.l0[i]) : 0; d.position.set(this.p[j], this.p[j + 1], this.p[j + 2]); d.rotation.set(this.l[i] * 6, this.l[i] * 4, 0); d.scale.setScalar(s); d.updateMatrix(); this.m.setMatrixAt(i, d.matrix); if (this.l[i] > 0) live++
    }
    this.m.instanceMatrix.needsUpdate = true; this.any = live > 0
  }
}

export class Fx {
  pa: Pool; ps: Pool; cols = { w: 0xffffff, b: 0x222222, ac: 0xd9b66a }; q = 1; tmp = new THREE.Vector3()
  constructor(public st: Stage) { this.pa = new Pool(st.scene, 420, true); this.ps = new Pool(st.scene, 320, false); st.upd.push(dt => { this.pa.update(dt); this.ps.update(dt) }) }
  sfx(n: string) { SFX[n]?.() }
  burst(P: THREE.Vector3, n: number, col: number, sp = 3, sz = .07, life = .9, grav = 6, add = true) {
    n = Math.round(n * this.q); if (!n) return; const pool = add ? this.pa : this.ps, v = this.tmp
    for (let i = 0; i < n; i++) { v.set(Math.random() - .5, Math.random() * .9 + .2, Math.random() - .5).normalize().multiplyScalar(sp * (.3 + Math.random())); pool.spawn(P, v, col, sz * (.5 + Math.random()), life * (.6 + Math.random() * .6), grav) }
  }
  ring(P: THREE.Vector3, c: number, s = 5, d = .6) { const m = new THREE.Mesh(GEO.ring, bmat(c, 1).clone()); m.rotation.x = -PI / 2; m.position.set(P.x, .06, P.z); this.st.scene.add(m); this.st.tw(d, k => { m.scale.setScalar(1 + k * s); (m.material as THREE.Material).opacity = 1 - k }).then(() => { this.st.scene.remove(m); (m.material as THREE.Material).dispose() }) }
  impact(V: THREE.Vector3, vp: any, big?: boolean) {
    const c = this.cols; this.burst(Y(V, .5), 30, vp.w ? c.w : c.b, 4, .14, 1.1, 9, false); this.burst(Y(V, .6), 28, c.ac, 5, .06, .8, 5)
    this.st.fl.position.copy(Y(V, 1.2)); this.st.fl.color.set(c.ac); this.st.fl.intensity = big ? 9 : 6; this.st.shake = big ? .5 : .28; this.sfx('shatter'); this.st.PG.remove(vp.g)
  }
  model(kind: string, col: number) {
    const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, y = 0, sc?: number[]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; if (sc) o.scale.set(sc[0], sc[1], sc[2]); g.add(o); return o }
    if (kind === 'orb' || kind === 'fire') add(GEO.sph, bmat(col), 0, kind === 'fire' ? [.3, .3, .3] : [.16, .16, .16])
    else if (kind === 'rock') { const r = add(GEO.ico, new THREE.MeshStandardMaterial({ color: 0x77716a, roughness: 1, flatShading: true })); r.scale.setScalar(.8 + Math.random() * .5) }
    else if (kind === 'sword') { add(GEO.box, new THREE.MeshStandardMaterial({ color: col, metalness: 1, roughness: .15, emissive: col, emissiveIntensity: .5 }), .55, [.08, 1, .02]); add(GEO.box, bmat(0xd9b66a, 1, false), .05, [.34, .07, .08]) }
    else { const L = kind === 'spear' ? 1.1 : .7; add(GEO.shaft, bmat(0x8a6a3a, 1, false), 0, [1, L, 1]); add(GEO.cone, bmat(col, 1, false), L / 2 + .09, [.06, .2, .06]) }
    return g
  }
  async fly(kind: string, col: number, P: THREE.Vector3, E: THREE.Vector3, o: any = {}) {
    const { t = .4, arc = 0, spin = 0, trail = 0 } = o, m = this.model(kind, col), prev = new V3(), d = new V3(), orient = kind !== 'orb' && kind !== 'fire' && kind !== 'rock'
    m.position.copy(P); this.st.scene.add(m)
    await this.st.tw(t, k => { prev.copy(m.position); m.position.lerpVectors(P, E, k); m.position.y += Math.sin(PI * k) * arc; d.subVectors(m.position, prev); if (orient && d.lengthSq() > 1e-8) m.quaternion.setFromUnitVectors(UP, d.normalize()); if (spin) m.rotation.x += spin * .15; if (trail) this.burst(m.position, 1, trail, .6, .07, .4, 0) })
    this.st.scene.remove(m)
  }
  async rain(kind: string, col: number, V: THREE.Vector3, n: number, h: number, hit: () => void, fire = false) {
    let done = false
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      const dx = (Math.random() - .5) * 1.3, dz = (Math.random() - .5) * 1.3; await sleep(i * 45)
      await this.fly(kind, col, new V3(V.x + dx * 2, h, V.z + dz * 2), new V3(V.x + dx * .4, .35, V.z + dz * .4), { t: .28, spin: kind === 'rock' ? 1 : 0, trail: fire ? 0xff8a2a : 0 })
      this.burst(new V3(V.x + dx * .4, .3, V.z + dz * .4), 5, fire ? 0xff8a2a : 0xffffff, 2, .06, .4, 4); if (!done && i >= n * .4) { done = true; hit() }
    }))
  }
  async pillar(V: THREE.Vector3, col: number, t = .7, r = .45, peak?: () => void) {
    const m = new THREE.Mesh(GEO.cyl, bmat(col, .8)); m.scale.set(r, 18, r); m.position.set(V.x, 9, V.z); this.st.scene.add(m); let pk = false
    await this.st.tw(t, k => { const s = r * (k < .2 ? k / .2 : 1 - (k - .2) / .8) * (1 + Math.sin(k * 30) * .15); m.scale.x = m.scale.z = Math.max(s, .001); if (k >= .2 && !pk) { pk = true; this.ring(V, col, 4, .5); this.burst(Y(V, .2), 20, col, 4, .07, .8, 2); peak?.() } })
    this.st.scene.remove(m)
  }
  async beam(P: THREE.Vector3, E: THREE.Vector3, col: number, onStart: () => void) {
    const o = new THREE.Mesh(GEO.sph, bmat(col)); o.position.copy(P); this.st.scene.add(o)
    await this.st.tw(.35, k => { o.scale.setScalar(.06 + k * .24); this.burst(P, 1, col, 1, .05, .5, -2) })
    const L = P.distanceTo(E), b = new THREE.Mesh(GEO.cyl, bmat(0xffffff, .9)); b.position.lerpVectors(P, E, .5); b.quaternion.setFromUnitVectors(UP, E.clone().sub(P).normalize()); this.st.scene.add(b); onStart()
    await this.st.tw(.35, k => { const w = .09 * (1 + Math.sin(k * 30) * .3); b.scale.set(w, L, w); o.scale.setScalar(.3 * (1 - k)) }); this.st.scene.remove(b, o)
  }
  async bolt(P: THREE.Vector3, E: THREE.Vector3, col: number, t = .45) {
    const gp = new THREE.Group(); this.st.scene.add(gp); const lm = new THREE.LineBasicMaterial({ color: col, blending: AD, transparent: true })
    await this.st.tw(t, () => { gp.children.slice().forEach(c => { gp.remove(c); (c as any).geometry.dispose() }); for (let j = 0; j < 6; j++) { const p = [P.clone()]; for (let i = 1; i < 8; i++) { const q = P.clone().lerp(E, i / 8); q.x += (Math.random() - .5) * .5; q.y += (Math.random() - .5) * .5; q.z += (Math.random() - .5) * .5; p.push(q) } p.push(E.clone()); gp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), lm)) } this.burst(E, 1, col, 3, .05, .4, 3) })
    this.st.scene.remove(gp); lm.dispose()
  }
  slash(V: THREE.Vector3, ang: number, col: number) { const a = new THREE.Mesh(new THREE.RingGeometry(.4, .65, 24, 1, 0, PI), bmat(col).clone()); a.position.copy(Y(V, .6)); a.rotation.set(0, ang + PI / 2, .6); this.st.scene.add(a); this.st.tw(.3, q => { a.scale.setScalar(1 + q * .6); (a.material as THREE.Material).opacity = 1 - q }).then(() => { this.st.scene.remove(a); a.geometry.dispose(); (a.material as THREE.Material).dispose() }); this.burst(Y(V, .6), 18, col, 4, .05, .5, 3) }
  async swirl(V: THREE.Vector3, col: number, t = .7) { const p = new V3(); await this.st.tw(t, k => { for (let i = 0; i < 3; i++) { const a = k * 22 + i * 2.1, r = (1 - k) * 1.3 + .1; p.set(V.x + Math.cos(a) * r, .1 + k * 1.2, V.z + Math.sin(a) * r); this.burst(p, 1, col, .4, .08, .4, -1) } }) }
  lunge(g: THREE.Object3D, A: THREE.Vector3, D: THREE.Vector3, amt: number, t: number) { const f = g.position.clone(), to = A.clone().addScaledVector(D, amt); return this.st.tw(t, k => g.position.lerpVectors(f, to, ez(k))) }
  leap(g: THREE.Object3D, A: THREE.Vector3, V: THREE.Vector3, h: number, t: number) { return this.st.tw(t, k => { g.position.lerpVectors(A, V, k); g.position.y = Math.sin(PI * k) * h }).then(() => g.position.copy(V)) }
}
