import * as THREE from 'three'
import { BGS } from './backgrounds'
import { Gfx, DEF, SHADOW_PX } from './gfx'
export const PI = Math.PI
const G: any = { b: new THREE.BoxGeometry(1, 1, 1), s: new THREE.SphereGeometry(1, 14, 10), c: new THREE.CylinderGeometry(1, 1, 1, 14), k: new THREE.ConeGeometry(1, 1, 12) }
const pm = new Map<string, THREE.MeshStandardMaterial>(), propSet = new WeakSet<object>()
const pmat = (c: number, e = 0) => { const k = c + '_' + e; let m = pm.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, emissive: e ? c : 0, emissiveIntensity: e }); pm.set(k, m); propSet.add(m) } return m }

export class Stage {
  R: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(45, 1, .1, 160)
  sun = new THREE.DirectionalLight(0xfff2dd, 1); L1 = new THREE.PointLight(0xffffff, 1, 30); L2 = new THREE.PointLight(0xffffff, 1, 30)
  fl = new THREE.PointLight(0xffffff, 0, 12); hemi = new THREE.HemisphereLight(0xffffff, 0x222233, .4)
  BG = new THREE.Group(); PG = new THREE.Group(); HL = new THREE.Group(); env = new THREE.Group(); tableGrp = new THREE.Group()
  mL = new THREE.MeshStandardMaterial(); mD = new THREE.MeshStandardMaterial(); mF = new THREE.MeshStandardMaterial(); mT = new THREE.MeshStandardMaterial({ roughness: .6 }); mG = new THREE.MeshStandardMaterial({ roughness: .95 })
  ground: THREE.Mesh; dust: THREE.Points; frameM: THREE.Mesh; fogObj = new THREE.Fog(0, 16, 40); woodB: THREE.Object3D | null = null
  az = 0; tAz = 0; pol = .85; tPol = .85; dist = 14; tDist = 14; shake = 0; lobby = true
  T: any[] = []; upd: ((dt: number) => void)[] = []; raf = 0; acc = 0; nf = 0; last = 0; fa = 0; fc = 0
  gfx: Gfx = DEF; auto = 1; noShadow = false; base = { hemi: .5, sun: 1, l: 1 }; onFps?: (n: number) => void

  constructor(public cv: HTMLCanvasElement, gfx: Gfx) {
    const R = this.R = new THREE.WebGLRenderer({ canvas: cv, antialias: gfx.aa, powerPreference: 'high-performance' })
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.outputEncoding = THREE.sRGBEncoding
    const s = this.scene; s.background = new THREE.Color(0); s.fog = this.fogObj
    { const pg = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.background = new THREE.Color(0x181818)
      ;[[0, 8, 0, 8, .2, 8, 3], [-8, 2, 0, .2, 5, 8, 2], [8, 2, 0, .2, 5, 8, 2], [0, 2, -8, 8, 5, .2, 2.5]].forEach(a => { const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(a[6], a[6], a[6]) })); m.position.set(a[0], a[1], a[2]); es.add(m) })
      s.environment = pg.fromScene(es, .04).texture; pg.dispose() }
    const sun = this.sun; sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 })
    this.L1.position.set(-8, 4, -8); this.L2.position.set(8, 4, 8)
    s.add(this.hemi, sun, this.L1, this.L2, this.fl, this.BG, this.PG, this.HL, this.env, this.tableGrp)
    this.frameM = new THREE.Mesh(new THREE.BoxGeometry(9, .5, 9), this.mF); this.frameM.position.y = -.35; this.frameM.receiveShadow = true; s.add(this.frameM)
    const top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .3, 40), this.mT); top.position.y = -.75; top.receiveShadow = true; this.tableGrp.add(top)
    for (const [x, z] of [[4.6, 4.6], [-4.6, 4.6], [4.6, -4.6], [-4.6, -4.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 3.45, 10), this.mT); l.position.set(x, -2.5, z); this.tableGrp.add(l) }
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(60, 40), this.mG); this.ground.rotation.x = -PI / 2; this.ground.position.y = -4.2; this.ground.receiveShadow = true; s.add(this.ground)
    const gq = new THREE.BoxGeometry(1, .2, 1)
    for (let i = 0; i < 64; i++) { const m = new THREE.Mesh(gq, (((i >> 3) + (i & 7)) % 2) ? this.mD : this.mL); m.position.set((i & 7) - 3.5, -.1, (i >> 3) - 3.5); m.receiveShadow = true; m.userData.sq = i; this.BG.add(m) }
    const dg = new THREE.BufferGeometry(), dp: number[] = []; for (let i = 0; i < 220; i++) dp.push((Math.random() - .5) * 26, Math.random() * 9, (Math.random() - .5) * 26)
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3))
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .045, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); s.add(this.dust)
    this.applyGfx(gfx)
  }
  /* ---------- grafik ---------- */
  applyGfx(g: Gfx) {
    this.gfx = g; const R = this.R, n = SHADOW_PX[g.shadow]
    R.toneMapping = g.tone ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; R.toneMappingExposure = g.exposure
    this.camera.fov = g.fov; this.camera.updateProjectionMatrix()
    if (n && this.sun.shadow.mapSize.x !== n) { (this.sun.shadow.map as any)?.dispose(); (this.sun.shadow as any).map = null; this.sun.shadow.mapSize.set(n, n) }
    this.noShadow = !n; this.sun.castShadow = !!n; this.scene.fog = g.fog ? this.fogObj : null
    this.dust.visible = g.dust > 0; this.dust.geometry.setDrawRange(0, g.dust === 1 ? 70 : 220); (this.dust.material as THREE.PointsMaterial).opacity = g.dust === 1 ? .3 : .45
    this.auto = 1; this.setPR(); this.applyLights(); this.applyEnv()
  }
  setPR() { const base = Math.min(window.devicePixelRatio || 1, 2); this.R.setPixelRatio(Math.max(.5, Math.min(3, base * this.gfx.res * this.auto))); this.resize() }
  applyLights() { const k = this.gfx.lights; this.hemi.intensity = this.base.hemi * k; this.sun.intensity = this.base.sun * k; this.L1.intensity = this.L2.intensity = this.base.l * k }
  applyEnv() { const e = this.gfx.env; this.scene.traverse((o: any) => { const m = o.material; if (m && m.isMeshStandardMaterial) m.envMapIntensity = e * (propSet.has(m) ? .5 : 1) }) }
  /* ---------- latar & papan ---------- */
  tw(d: number, f: (k: number) => void) { return new Promise<void>(r => this.T.push({ t: 0, d, f, r })) }
  setBg(i: number) {
    const d = BGS[i], s = this.scene; this.env.children.slice().forEach(c => this.env.remove(c))
    ;(s.background as THREE.Color).set(d.sky); this.fogObj.color.set(d.sky); this.fogObj.near = d.fog[0]; this.fogObj.far = d.fog[1]
    this.hemi.color.set(d.hemi[0]); this.hemi.groundColor.set(d.hemi[1]); this.sun.color.set(d.sun[0]); this.sun.position.set(...(d.sun[2] as [number, number, number]))
    this.base = { hemi: d.hemi[2] * .75, sun: d.sun[1] * .75, l: .8 }; this.applyLights()
    this.L1.color.set(d.acc); this.L2.color.set(d.acc2 || d.acc); (this.dust.material as THREE.PointsMaterial).color.set(d.acc)
    this.mG.color.set(d.ground); this.mT.color.set(d.table); this.ground.visible = !d.noGround
    for (const p of d.props()) {
      const t = p[0]; let o: THREE.Mesh
      if (t === 'b') { o = new THREE.Mesh(G.b, pmat(p[7], p[8] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[6]) }
      else if (t === 'c' || t === 'k') { o = new THREE.Mesh(G[t], pmat(p[6], p[7] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[5], p[4]) }
      else { o = new THREE.Mesh(G.s, pmat(p[5], p[6] || 0)); o.position.set(p[1], p[2], p[3]); o.scale.set(p[4], p[4] * (p[7] || 1), p[4]) }
      o.updateMatrix(); o.matrixAutoUpdate = false; this.env.add(o)
    }
    this.applyEnv()
  }
  setWood(b: THREE.Object3D | null, drop = 0) {
    if (this.woodB) this.scene.remove(this.woodB); this.woodB = b; if (b) this.scene.add(b)
    this.frameM.visible = !b; this.BG.children.forEach(c => c.visible = !b); this.tableGrp.position.y = -drop; this.applyEnv()
  }
  /* ---------- kamera & loop ---------- */
  setAz(b: number) { this.tAz = b + 2 * PI * Math.round((this.az - b) / (2 * PI)) }
  fit() { const a = this.cv.clientWidth / Math.max(1, this.cv.clientHeight); this.tDist = (a < .8 ? 17 : a < 1.3 ? 14 : 11.5) + (this.lobby ? 1.5 : 0) }
  resize() { const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight; this.R.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fit() }
  start() {
    this.last = performance.now(); const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop); const el = now - this.last; const cap = this.gfx.fps
      if (cap && el < 1000 / cap - 2) return; this.last = now; this.frame(Math.min(el / 1000, .05))
    }; this.raf = requestAnimationFrame(loop)
  }
  stop() { cancelAnimationFrame(this.raf); this.R.dispose() }
  frame(dt: number) {
    for (const t of this.T.slice()) { t.t += dt; const k = Math.min(t.t / t.d, 1); t.f(k); if (k >= 1) { this.T.splice(this.T.indexOf(t), 1); t.r() } }
    for (const u of this.upd) u(dt)
    this.fl.intensity *= Math.pow(.01, dt); if (this.lobby) this.tAz += dt * .12; if (!this.gfx.shake) this.shake = 0
    const k = Math.min(1, dt * 4); this.az += (this.tAz - this.az) * k; this.pol += (this.tPol - this.pol) * k; this.dist += (this.tDist - this.dist) * k
    const c = this.camera, d = this.dist, p = this.pol
    c.position.set(d * Math.sin(p) * Math.sin(this.az), d * Math.cos(p), d * Math.sin(p) * Math.cos(this.az))
    if (this.shake > .003) { c.position.x += (Math.random() - .5) * this.shake; c.position.y += (Math.random() - .5) * this.shake; c.position.z += (Math.random() - .5) * this.shake; this.shake *= Math.pow(.01, dt) }
    c.lookAt(0, .3, 0); this.dust.rotation.y += dt * .03; this.R.render(this.scene, c)
    if (this.gfx.showFps) { this.fa += dt; this.fc++; if (this.fa >= .5) { this.onFps?.(Math.round(this.fc / this.fa)); this.fa = this.fc = 0 } }
    // kualitas adaptif: kalau rata-rata frame lambat, turunkan resolusi lalu matikan bayangan
    this.acc += dt; if (++this.nf === 90) {
      if (this.gfx.adaptive && this.acc / 90 > .034) { if (this.auto > .62) { this.auto = Math.max(.6, this.auto - .12); this.setPR() } else if (this.sun.castShadow) this.sun.castShadow = false }
      this.acc = 0; this.nf = 0
    }
  }
}
