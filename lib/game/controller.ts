import * as THREE from 'three'
import { Stage, PI } from './stage'
import { Fx, sleep, Y } from './fx'
import { SKINS, applySkin, makePiece } from './skins'
import { KILLS } from './kills'
import { init, legal, inChk, ap, kSq } from '../engine/chess'
import { pick } from '../engine/bot'
import { au, SFX, setMute } from './audio'
import { loadWood, WOOD } from './wood'
import { Gfx, PARTICLE_Q } from './gfx'

export type Cb = { turn: (t: string) => void; toast: (t: string) => void; over: (t: string) => void; caption: (t: string) => void; busy: (b: boolean) => void; fps: (n: number) => void }
const sp = (i: number) => new THREE.Vector3((i & 7) - 3.5, 0, (i >> 3) - 3.5)
const rotTo = (st: Stage, g: THREE.Object3D, a: number) => { const c = g.rotation.y, d = ((a - c) % (2 * PI) + 3 * PI) % (2 * PI) - PI; return st.tw(.2, k => g.rotation.y = c + d * (k * k * (3 - 2 * k))) }

export class Game {
  st: Stage; fx: Fx; S: any; pcs = new Map<number, any>(); lm: any[] = []; sel: number | null = null
  busy = false; over = false; mode = 1; side = 'w'; sk = 0; bg = 0; pend: number | null = null; worker: Worker | null = null
  rc = new THREE.Raycaster(); ptr = new Map<number, number[]>(); moved = 0; pd = 0
  constructor(public cv: HTMLCanvasElement, public cb: Cb, gfx: Gfx) {
    this.st = new Stage(cv, gfx); this.fx = new Fx(this.st); this.st.onFps = n => cb.fps(n); this.setGfx(gfx)
    this.setSkin(0); this.setBg(0); this.S = init(); this.build(); this.st.start()
    try { this.worker = new Worker(new URL('../engine/bot.worker.ts', import.meta.url)) } catch { this.worker = null }
    cv.addEventListener('pointerdown', this.pd_); cv.addEventListener('pointermove', this.pm_); cv.addEventListener('pointerup', this.pu_); cv.addEventListener('pointercancel', this.pc_); cv.addEventListener('wheel', this.wh_)
    addEventListener('resize', this.rs_)
  }
  dispose() { const c = this.cv; c.removeEventListener('pointerdown', this.pd_); c.removeEventListener('pointermove', this.pm_); c.removeEventListener('pointerup', this.pu_); c.removeEventListener('pointercancel', this.pc_); c.removeEventListener('wheel', this.wh_); removeEventListener('resize', this.rs_); this.worker?.terminate(); this.st.stop() }
  /* ---------- pengaturan ---------- */
  setGfx(g: Gfx) { this.st.applyGfx(g); this.fx.q = PARTICLE_Q[g.particles] }
  async setSkin(i: number) {
    if (this.busy && this.S) { this.pend = i; return }
    const s = SKINS[i]
    if (s.wood) { this.cb.caption('Memuat model kayu…'); try { await loadWood() } catch { this.cb.toast('Gagal memuat model'); return } this.cb.caption('') }
    this.sk = i; applySkin(this.st, s); this.st.setWood(s.wood ? WOOD.board : null, s.drop || 0); this.fx.cols = { w: s.w, b: s.b, ac: s.ac }
    if (this.S) { this.build(); this.drawHL() }
  }
  setBg(i: number) { this.bg = i; this.st.setBg(i) }
  mute(m: boolean) { au(); setMute(m) }
  build() {
    const { PG } = this.st; PG.clear(); this.pcs.clear(); const st = SKINS[this.sk].st
    for (let i = 0; i < 64; i++) { const ch = this.S.b[i]; if (!ch) continue; const w = ch === ch.toUpperCase(), t = ch.toLowerCase(), g = makePiece(st, t, w); g.position.copy(sp(i)); g.rotation.y = w ? PI : 0; g.userData.sq = i; PG.add(g); this.pcs.set(i, { g, t, w }) }
    this.st.applyEnv()
  }
  start(mode: number, side: string) { au(); this.mode = mode; this.side = side; this.S = init(); this.build(); this.lm = legal(this.S); this.over = false; this.sel = null; this.st.lobby = false; this.st.setAz(side === 'w' ? 0 : PI); this.st.tPol = .95; this.st.fit(); this.nextTurn() }
  toLobby() { this.st.lobby = true; this.over = false; this.busy = false; this.S = init(); this.build(); this.st.HL.clear(); this.st.tPol = .8; this.st.fit(); this.cb.busy(false) }
  botTurn() { return this.mode < 3 && this.S.t !== this.side }
  /* ---------- giliran ---------- */
  nextTurn() {
    this.busy = false; this.cb.busy(false); if (this.pend != null) { const p = this.pend; this.pend = null; this.setSkin(p) }
    this.drawHL(); this.cb.turn(this.mode === 3 ? 'Giliran ' + (this.S.t === 'w' ? 'Putih' : 'Hitam') : this.botTurn() ? 'Bot berpikir…' : 'Giliranmu')
    if (this.mode === 3) this.st.setAz(this.S.t === 'w' ? 0 : PI)
    if (this.botTurn()) this.think()
  }
  think() {
    this.busy = true; this.cb.busy(true); const s = this.S, lv = this.mode, t0 = Date.now(), go = (m: any) => setTimeout(() => this.doMove(m), Math.max(0, 450 - (Date.now() - t0)))
    if (this.worker) { this.worker.onmessage = e => go(e.data); this.worker.onerror = () => go(pick(s, lv)); this.worker.postMessage({ s, lv }) } else go(pick(s, lv))
  }
  async doMove(m: any) {
    this.busy = true; this.cb.busy(true); this.sel = null; this.drawHL(true); const { st, fx } = this
    const p = this.pcs.get(m.f), A = sp(m.f), V = sp(m.t), vp = this.pcs.get(m.t), g = p.g, d = V.clone().sub(A), ang = Math.atan2(d.x, d.z); let done = false
    if (vp || p.t === 'n') await rotTo(st, g, ang)
    if (vp) {
      const list = KILLS[p.t], k = list[Math.random() * list.length | 0], d0 = st.tDist; this.cb.caption(k.n); st.tDist = d0 * .75
      try { done = await k.f({ g, A, V, D: d.clone().normalize(), hit: (big?: boolean) => { if (vp.g.parent) fx.impact(V, vp, big) }, fx }) } catch (e) { console.error(e) }
      if (vp.g.parent) fx.impact(V, vp); st.tDist = d0; g.rotation.x = 0; g.scale.y = 1; this.pcs.delete(m.t)
    }
    if (!done) { const n = A.distanceTo(V), h = p.t === 'n' ? 1.1 : .3; await st.tw(.3 + .06 * n, k => { g.position.lerpVectors(A, V, k * k * (3 - 2 * k)); g.position.y = Math.sin(PI * k) * h }); g.position.copy(V); SFX.move() }
    this.pcs.delete(m.f); this.pcs.set(m.t, p); g.userData.sq = m.t
    if (m.cas) { const [rf, rt] = m.t > m.f ? [m.f + 3, m.f + 1] : [m.f - 4, m.f - 1], rp = this.pcs.get(rf), a = sp(rf), b = sp(rt); await st.tw(.35, k => { rp.g.position.lerpVectors(a, b, k); rp.g.position.y = Math.sin(PI * k) * .3 }); rp.g.position.copy(b); this.pcs.delete(rf); this.pcs.set(rt, rp); rp.g.userData.sq = rt }
    this.S = ap(this.S, m)
    if (p.t === 'p' && this.S.b[m.t].toLowerCase() === 'q') { st.PG.remove(g); const ng = makePiece(SKINS[this.sk].st, 'q', p.w); ng.position.copy(V); ng.rotation.y = p.w ? PI : 0; ng.userData.sq = m.t; st.PG.add(ng); this.pcs.set(m.t, { g: ng, t: 'q', w: p.w }); fx.ring(V, SKINS[this.sk].ac, 5, .7); fx.burst(Y(V, .5), 30, SKINS[this.sk].ac, 4, .07, .9, 2); SFX.charge() }
    this.lm = legal(this.S); const chk = inChk(this.S)
    if (!this.lm.length) { this.over = true; this.busy = false; this.cb.busy(false); this.drawHL(); if (chk) SFX.win(); await sleep(900); this.cb.over(chk ? 'Skakmat — ' + (this.S.t === 'w' ? 'Hitam' : 'Putih') + ' menang' : 'Remis — stalemate'); return }
    if (chk) { this.cb.toast('Skak!'); SFX.check() }
    this.nextTurn()
  }
  drawHL(clear?: boolean) {
    const { HL } = this.st; HL.clear(); if (this.over || this.st.lobby) return; const ac = SKINS[this.sk].ac
    const mark = (i: number, c: number, o: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.94, .94), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -PI / 2; m.position.copy(sp(i)).y = .015; HL.add(m) }
    if (inChk(this.S)) mark(kSq(this.S.b, this.S.t === 'w'), 0xff2a2a, .55)
    if (clear || this.sel == null) return; mark(this.sel, ac, .5)
    for (const m of this.lm.filter(m => m.f === this.sel)) { if (m.x) mark(m.t, 0xff3b3b, .5); else { const d = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .04, 20), new THREE.MeshBasicMaterial({ color: ac, transparent: true, opacity: .85 })); d.position.copy(sp(m.t)).y = .03; HL.add(d) } }
  }
  /* ---------- input ---------- */
  pdist() { const v = [...this.ptr.values()]; return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) || 1 }
  pd_ = (e: PointerEvent) => { au(); this.ptr.set(e.pointerId, [e.clientX, e.clientY]); this.moved = 0; if (this.ptr.size === 2) this.pd = this.pdist(); this.cv.setPointerCapture(e.pointerId) }
  pm_ = (e: PointerEvent) => {
    const o = this.ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1], st = this.st; this.ptr.set(e.pointerId, [e.clientX, e.clientY]); this.moved += Math.abs(dx) + Math.abs(dy)
    if (this.ptr.size === 1) { st.tAz -= dx * .006; st.az -= dx * .006; st.tPol = Math.max(.25, Math.min(1.45, st.tPol - dy * .005)) } else if (this.ptr.size === 2) { const d = this.pdist(); st.tDist = Math.max(7, Math.min(22, st.tDist * this.pd / d)); this.pd = d }
  }
  pu_ = (e: PointerEvent) => { if (this.ptr.size === 1 && this.moved < 8) this.tap(e); this.ptr.delete(e.pointerId) }
  pc_ = (e: PointerEvent) => { this.ptr.delete(e.pointerId) }
  wh_ = (e: WheelEvent) => { this.st.tDist = Math.max(7, Math.min(22, this.st.tDist + e.deltaY * .01)) }
  rs_ = () => this.st.resize()
  tap(e: PointerEvent) {
    if (this.st.lobby || this.busy || this.over || this.botTurn()) return; const r = this.cv.getBoundingClientRect()
    this.rc.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.st.camera)
    const h = this.rc.intersectObjects([...this.st.PG.children, this.st.BG], true)[0]; if (!h) return
    let o: any = h.object; while (o && o.userData.sq === undefined) o = o.parent; if (!o) return
    const q = o.userData.sq, pc = this.pcs.get(q)
    if (pc && pc.w === (this.S.t === 'w')) { this.sel = q; this.drawHL(); SFX.ui(); return }
    const m = this.sel != null && this.lm.find(m => m.f === this.sel && m.t === q); if (m) this.doMove(m); else { this.sel = null; this.drawHL() }
  }
}
