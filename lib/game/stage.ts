import * as THREE from 'three'
import { BGS } from './backgrounds'
export const PI = Math.PI
const G: any = { b: new THREE.BoxGeometry(1, 1, 1), s: new THREE.SphereGeometry(1, 14, 10), c: new THREE.CylinderGeometry(1, 1, 1, 14), k: new THREE.ConeGeometry(1, 1, 12) }
const pm = new Map<string, THREE.MeshStandardMaterial>()
const pmat = (c: number, e = 0) => { const k = c + '_' + e; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: .05, emissive: e ? c : 0, emissiveIntensity: e }); pm.set(k, m) } return m }

export class Stage {
  R: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(45, 1, .1, 160)
  sun = new THREE.DirectionalLight(0xfff2dd, 1.3); L1 = new THREE.PointLight(0xffffff, 1.1, 30); L2 = new THREE.PointLight(0xffffff, 1.1, 30)
  fl = new THREE.PointLight(0xffffff, 0, 12); hemi = new THREE.HemisphereLight(0xffffff, 0x222233, .4)
  BG = new THREE.Group(); PG = new THREE.Group(); HL = new THREE.Group(); env = new THREE.Group()
  mL = new THREE.MeshStandardMaterial(); mD = new THREE.MeshStandardMaterial(); mF = new THREE.MeshStandardMaterial(); mT = new THREE.MeshStandardMaterial({ roughness: .6 }); mG = new THREE.MeshStandardMaterial({ roughness: .95 })
  ground: THREE.Mesh; dust: THREE.Points
  az = 0; tAz = 0; pol = .85; tPol = .85; dist = 14; tDist = 14; shake = 0; lobby = true
  T: any[] = []; upd: ((dt: number) => void)[] = []; pr = 1; raf = 0; acc = 0; nf = 0; last = 0

  constructor(public cv: HTMLCanvasElement) {
    const R = this.R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
    this.pr = Math.min(window.devicePixelRatio || 1, 1.75); R.setPixelRatio(this.pr)
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputEncoding = THREE.sRGBEncoding
    const s = this.scene; s.background = new THREE.Color(0); s.fog = new THREE.Fog(0, 16, 40)
    { const pg = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.background = new THREE.Color(0x181818)
      ;[[0, 8, 0, 8, .2, 8, 3], [-8, 2, 0, .2, 5, 8, 2], [8, 2, 0, .2, 5, 8, 2], [0, 2, -8, 8, 5, .2, 2.5]].forEach(a => { const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(a[6], a[6], a[6]) })); m.position.set(a[0], a[1], a[2]); es.add(m) })
      s.environment = pg.fromScene(es, .04).texture; pg.dispose() }
    const sun = this.sun; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 })
    this.L1.position.set(-8, 4, -8); this.L2.position.set(8, 4, 8)
    s.add(this.hemi, sun, this.L1, this.L2, this.fl, this.BG, this.PG, this.HL, this.env)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9, .5, 9), this.mF); frame.position.y = -.35; frame.receiveShadow = true; s.add(frame)
    const top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .3, 40), this.mT); top.position.y = -.75; top.receiveShadow = true; s.add(top)
    for (const [x, z] of [[4.6, 4.6], [-4.6, 4.6], [4.6, -4.6], [-4.6, -4.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 3.45, 10), this.mT); l.position.set(x, -2.5, z); s.add(l) }
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(60, 40), this.mG); this.ground.rotation.x = -PI / 2; this.ground.position.y = -4.2; this.ground.receiveShadow = true; s.add(this.ground)
    const gq = new THREE.BoxGeometry(1, .2, 1)
    for (let i = 0; i < 64; i++) { const m = new THREE.Mesh(gq, (((i >> 3) + (i & 7)) % 2) ? this.mD : this.mL); m.position.set((i & 7) - 3.5, -.1, (i >> 3) - 3.5); m.receiveShadow = true; m.userData.sq = i; this.BG.add(m) }
    const dg = new THREE.BufferGeometry(), dp: number[] = []; for (let i = 0; i < 220; i++) dp.push((Math.random() - .5) * 26, Math.random() * 9, (Math.random() - .5) * 26)
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3))
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .06, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); s.add(this.dust)
    this.resize()
  }
  tw(d: number, f: (k: number) => void) { return new Promise<void>(r => this.T.push({ t: 0, d, f, r })) }
  setBg(i: number) {
    const d = BGS[i], s = this.scene; this.env.children.slice().forEach(c => this.env.remove(c))
    ;(s.background as THREE.Color).set(d.sky); const f = s.fog as THREE.Fog; f.color.set(d.sky); f.near = d.fog[0]; f.far = d.fog[1]
    this.hemi.color.set(d.hemi[0]); this.hemi.groundColor.set(d.hemi[1]); this.hemi.intensity = d.hemi[2]
    this.sun.color.set(d.sun[0]); this.sun.intensity = d.sun[1]; this.sun.position.set(...(d.sun[2] as [number, number, number]))
    this.L1.color.set(d.acc); this.L2.color.set(d.acc2 || d.acc); (this.dust.material as THREE.PointsMaterial).color.set(d.acc)
    this.mG.color.set(d.ground); this.mT.color.set(d.table); this.ground.visible = !d.noGround
    for (const p of d.props()) {
      const t = p[0]; let o: THREE.Mesh
      if (t === 'b') { o = new THREE.Mesh(G.b, pmat(p[7], p[8] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[6]) }
      else if (t === 'c' || t === 'k') { o = new THREE.Mesh(G[t], pmat(p[6], p[7] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[4]) }
      else { o = new THREE.Mesh(G.s, pmat(p[5], p[6] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[4] * (p[7] || 1), p[4]) }
      o.updateMatrix(); o.matrixAutoUpdate = false; this.env.add(o)
    }
  }
  setAz(b: number) { this.tAz = b + 2 * PI * Math.round((this.az - b) / (2 * PI)) }
  fit() { const a = this.cv.clientWidth / Math.max(1, this.cv.clientHeight); this.tDist = (a < .8 ? 17 : a < 1.3 ? 14 : 11.5) + (this.lobby ? 1.5 : 0) }
  resize() { const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight; this.R.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fit() }
  start() { this.last = performance.now(); const loop = (now: number) => { this.raf = requestAnimationFrame(loop); this.frame(Math.min((now - this.last) / 1000, .05)); this.last = now }; this.raf = requestAnimationFrame(loop) }
  stop() { cancelAnimationFrame(this.raf); this.R.dispose() }
  frame(dt: number) {
    for (const t of this.T.slice()) { t.t += dt; const k = Math.min(t.t / t.d, 1); t.f(k); if (k >= 1) { this.T.splice(this.T.indexOf(t), 1); t.r() } }
    for (const u of this.upd) u(dt)
    this.fl.intensity *= Math.pow(.01, dt); if (this.lobby) this.tAz += dt * .12
    const k = Math.min(1, dt * 4); this.az += (this.tAz - this.az) * k; this.pol += (this.tPol - this.pol) * k; this.dist += (this.tDist - this.dist) * k
    const c = this.camera, d = this.dist, p = this.pol
    c.position.set(d * Math.sin(p) * Math.sin(this.az), d * Math.cos(p), d * Math.sin(p) * Math.cos(this.az))
    if (this.shake > .003) { c.position.x += (Math.random() - .5) * this.shake; c.position.y += (Math.random() - .5) * this.shake; c.position.z += (Math.random() - .5) * this.shake; this.shake *= Math.pow(.01, dt) }
    c.lookAt(0, .3, 0); this.dust.rotation.y += dt * .03; this.R.render(this.scene, c)
    // kualitas adaptif: kalau rata-rata frame lambat, turunkan resolusi lalu matikan bayangan
    this.acc += dt; if (++this.nf === 90) { if (this.acc / 90 > .03) { if (this.pr > .8) { this.pr = Math.max(.8, this.pr - .25); this.R.setPixelRatio(this.pr); this.resize() } else if (this.sun.castShadow) this.sun.castShadow = false } this.acc = 0; this.nf = 0 }
  }
}
