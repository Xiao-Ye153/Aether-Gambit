import * as THREE from 'three'
import type { Stage } from './stage'
import { WOOD } from './wood'
const PI = Math.PI
// Tiap skin = model bidak berbeda (st) + palet warna. Slot model .glb: lihat public/models/README.md
export const SM = { w: new THREE.MeshStandardMaterial(), b: new THREE.MeshStandardMaterial(), a: new THREE.MeshStandardMaterial() }
export const SKINS: any[] = [
  { n: 'Staunton Marmer', st: 0, l: 0xe6dfd0, d: 0x4a423a, w: 0xf2ead8, b: 0x2a2522, we: 0, be: 0, ac: 0xd9b66a, m: .2, r: .28, flat: false },
  { n: 'Samurai Lak', st: 1, l: 0xcdbf86, d: 0x5d6b3a, w: 0xf0e6d0, b: 0xa01c1c, we: 0, be: .1, ac: 0xd4a437, m: .15, r: .35, flat: false },
  { n: 'Cyber Neon', st: 2, l: 0x18264a, d: 0x090e20, w: 0x35f0ff, b: 0xff3d8b, we: .5, be: .5, ac: 0xffffff, m: .4, r: .2, flat: true },
  { n: 'Ksatria Abad Tengah', st: 3, l: 0x8a8a80, d: 0x4d4d48, w: 0xc9ced6, b: 0x3a3f4a, we: 0, be: 0, ac: 0xcfa44a, m: .65, r: .35, flat: false },
  { n: 'Kayu Realistis', st: 5, wood: true, drop: .38, l: 0, d: 0, w: 0xe9d4a8, b: 0x3a2315, we: 0, be: 0, ac: 0xd4a437, m: 0, r: .45, flat: false },
  { n: 'Voxel Blok', st: 4, l: 0x9bd46a, d: 0x5a9a3c, w: 0xfff1c9, b: 0x3f6b9e, we: 0, be: 0, ac: 0xffd23f, m: 0, r: .9, flat: true },
]
export function applySkin(st: Stage, s: any) {
  st.mL.color.set(s.l); st.mD.color.set(s.d); for (const m of [st.mL, st.mD]) { m.emissive.set(s.st === 2 ? s.w : 0); m.emissiveIntensity = s.st === 2 ? .08 : 0; m.roughness = .4; m.metalness = .1; m.flatShading = s.flat; m.needsUpdate = true }
  st.mF.color.set(s.ac).multiplyScalar(.35); st.mF.metalness = .7; st.mF.roughness = .35
  SM.w.color.set(s.w); SM.w.emissive.set(s.w); SM.w.emissiveIntensity = s.we; SM.b.color.set(s.b); SM.b.emissive.set(s.b); SM.b.emissiveIntensity = s.be
  SM.a.color.set(s.ac); SM.a.emissive.set(s.ac); SM.a.emissiveIntensity = 1.4
  for (const m of [SM.w, SM.b]) { m.metalness = s.m; m.roughness = s.r; m.flatShading = s.flat; m.needsUpdate = true }
}
const tpl = new Map<string, THREE.Group>()
const NM: any = { p: 'Pawn', r: 'Rook', n: 'Knight', b: 'Bishop', q: 'Queen', k: 'King' }
function woodPiece(t: string, white: boolean) {
  const src = WOOD.pieces.get((white ? 'White_' : 'Black_') + NM[t]), g = new THREE.Group(); g.rotation.order = 'YXZ'
  if (src) { const m = new THREE.Mesh(src.geometry, white ? SM.w : SM.b); m.castShadow = true; g.add(m) }
  return g
}
export function makePiece(style: number, t: string, white: boolean) {
  if (style === 5) return woodPiece(t, white)
  const key = style + t + (white ? 1 : 0); let g = tpl.get(key)
  if (!g) { g = build(style, t, white ? SM.w : SM.b); tpl.set(key, g) }
  const c = g.clone(); c.rotation.order = 'YXZ'; return c
}
function build(style: number, t: string, mat: THREE.Material) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'
  const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, m: number) => { const o = new THREE.Mesh(geo, m ? SM.a : mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }
  const H = {
    l: (p: number[][], seg = 28) => add(new THREE.LatheGeometry(p.map(v => new THREE.Vector2(v[0], v[1])), seg), 0, 0, 0, 0),
    b: (x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, m = 0) => { const o = add(new THREE.BoxGeometry(w, h, d), x, y, z, m); o.rotation.x = rx; return o },
    s: (x: number, y: number, z: number, r: number, sy = 1, m = 0) => { const o = add(new THREE.SphereGeometry(r, 14, 10), x, y, z, m); o.scale.y = sy; return o },
    k: (x: number, y: number, z: number, r: number, h: number, seg = 14, rz = 0, m = 0) => { const o = add(new THREE.ConeGeometry(r, h, seg), x, y, z, m); o.rotation.z = rz; return o },
    c: (x: number, y: number, z: number, rt: number, rb: number, h: number, seg = 14, rx = 0, m = 0) => { const o = add(new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z, m); o.rotation.x = rx; return o },
  }
  STY[style](t, H); return g
}
const BS = [[0, 0], [.36, 0], [.38, .07], [.3, .14]], BC = [[0, 0], [.38, 0], [.38, .1], [.3, .14]]
const STY: ((t: string, H: any) => void)[] = [
  // 0 — Staunton klasik
  (t, { l, s, b, k }) => { switch (t) {
    case 'p': l([...BS, [.17, .3], [.13, .42], [.2, .48], [0, .48]]); s(0, .6, 0, .17); break
    case 'r': l([...BS, [.24, .3], [.22, .62], [.33, .72], [.33, .9], [0, .9]]); for (let i = 0; i < 4; i++) { const a = i * PI / 2; b(Math.cos(a) * .24, .97, Math.sin(a) * .24, .14, .14, .14) } break
    case 'b': l([...BS, [.15, .35], [.12, .6], [.22, .7], [0, .7]]); s(0, .92, 0, .2, 1.4); s(0, 1.27, 0, .06); break
    case 'n': l([...BS, [.24, .3], [.22, .4], [0, .4]]); b(0, .7, .04, .3, .62, .3, -.25); b(0, .88, .28, .24, .2, .34, .3); k(-.09, 1.08, -.06, .06, .18, 6); k(.09, 1.08, -.06, .06, .18, 6); break
    case 'q': l([...BS, [.2, .4], [.14, .8], [.28, .95], [.3, 1.02], [0, 1.02]]); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s(Math.cos(a) * .26, 1.06, Math.sin(a) * .26, .07) } s(0, 1.14, 0, .1); break
    default: l([...BS, [.22, .4], [.15, .85], [.3, 1], [.3, 1.05], [0, 1.05]]); b(0, 1.3, 0, .1, .4, .1); b(0, 1.32, 0, .3, .1, .1) } },
  // 1 — Samurai: topi jingasa, pagoda, kabuto bertanduk
  (t, { l, s, b, k, c }) => { switch (t) {
    case 'p': c(0, .07, 0, .34, .38, .14, 16); l([[0, .14], [.2, .14], [.12, .45], [0, .45]]); k(0, .6, 0, .42, .22, 16); break
    case 'r': c(0, .05, 0, .42, .42, .1, 8); c(0, .3, 0, .28, .3, .4, 8); k(0, .62, 0, .52, .22, 4); c(0, .85, 0, .2, .22, .3, 8); k(0, 1.1, 0, .42, .2, 4); k(0, 1.35, 0, .07, .3, 8); break
    case 'n': c(0, .07, 0, .38, .4, .14, 12); b(0, .5, 0, .28, .6, .34); b(0, .88, .12, .22, .22, .5, .5); k(0, 1.12, 0, .1, .3, 6); b(0, 1.02, -.12, .3, .14, .2); break
    case 'b': l([[0, 0], [.4, 0], [.32, .3], [.16, .75], [0, .8]]); s(0, .95, 0, .17); c(0, .7, 0, .22, .22, .05, 16); break
    case 'q': l([[0, 0], [.4, 0], [.34, .35], [.14, .85], [.22, .95], [0, 1]]); c(0, 1.12, 0, .34, .34, .04, 20, PI / 2); s(0, 1.1, 0, .09, 1, 1); break
    default: l([[0, 0], [.42, 0], [.36, .4], [.18, .95], [.3, 1], [0, 1.05]]); k(-.2, 1.28, 0, .06, .45, 6, .5); k(.2, 1.28, 0, .06, .45, 6, -.5); s(0, 1.15, 0, .2); s(0, 1.12, .2, .07, 1, 1) } },
  // 2 — Cyber: faset 6 sisi + inti menyala
  (t, { l, s, b, k, c }) => { switch (t) {
    case 'p': l([...BC, [.16, .4], [.2, .5], [0, .5]], 6); s(0, .64, 0, .13, 1, 1); break
    case 'r': l([...BC, [.26, .3], [.26, .8], [.34, .85], [0, .85]], 6); b(0, .95, 0, .5, .14, .5); c(0, 1.2, 0, .03, .03, .5, 6); s(0, 1.46, 0, .06, 1, 1); break
    case 'n': l([...BC, [.26, .3], [0, .3]], 6); b(0, .62, .02, .3, .6, .3, -.3); b(0, .9, .22, .22, .18, .4, .4); b(0, 1.0, -.05, .05, .3, .2); s(0, .92, .38, .05, 1, 1); break
    case 'b': l([...BC, [.16, .4], [.12, .65], [.22, .75], [0, .75]], 6); k(0, 1.05, 0, .2, .5, 6); s(0, .8, 0, .08, 1, 1); break
    case 'q': l([...BC, [.22, .45], [.14, .85], [.3, 1], [0, 1]], 6); for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; k(Math.cos(a) * .26, 1.2, Math.sin(a) * .26, .06, .3, 4) } s(0, 1.08, 0, .1, 1, 1); break
    default: l([...BC, [.24, .45], [.16, .85], [.32, 1], [0, 1]], 6); b(0, 1.3, 0, .1, .5, .1); b(0, 1.32, 0, .35, .1, .1); s(0, 1.1, 0, .1, 1, 1) } },
  // 3 — Abad Tengah: prajurit, menara kastil, penyihir, kuda
  (t, { l, s, b, k, c }) => { switch (t) {
    case 'p': c(0, .07, 0, .32, .36, .14, 12); c(0, .35, 0, .2, .26, .45, 12); s(0, .7, 0, .16); k(0, .9, 0, .17, .2, 12); b(.27, .4, 0, .06, .4, .3); break
    case 'r': c(0, .05, 0, .4, .42, .1, 12); c(0, .5, 0, .3, .34, .9, 12); c(0, 1.02, 0, .4, .36, .15, 12); for (let i = 0; i < 6; i++) { const a = i * PI / 3; b(Math.cos(a) * .33, 1.17, Math.sin(a) * .33, .15, .16, .15) } break
    case 'n': c(0, .07, 0, .36, .4, .14, 12); b(0, .5, 0, .3, .6, .4, .2); b(0, .9, .18, .2, .45, .22, .5); b(0, 1.0, .36, .18, .18, .3, .3); k(-.08, 1.2, .08, .05, .18, 6); k(.08, 1.2, .08, .05, .18, 6); b(0, .62, .22, .34, .08, .08); break
    case 'b': l([[0, 0], [.36, 0], [.28, .3], [.16, .7], [0, .72]]); c(0, .78, 0, .3, .3, .04, 16); k(0, 1.1, 0, .2, .6, 12); s(0, 1.42, 0, .05, 1, 1); break
    case 'q': l([...BS, [.2, .4], [.14, .8], [.26, .95], [0, .95]]); c(0, 1.0, 0, .26, .26, .06, 12); for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; k(Math.cos(a) * .22, 1.15, Math.sin(a) * .22, .05, .2, 6) } s(0, 1.2, 0, .08, 1, 1); break
    default: l([...BS, [.22, .4], [.16, .85], [.3, .98], [0, .98]]); for (let i = 0; i < 4; i++) { const a = i * PI / 2; k(Math.cos(a) * .24, 1.12, Math.sin(a) * .24, .06, .26, 6) } b(0, 1.35, 0, .1, .4, .1, 0, 1); b(0, 1.38, 0, .3, .1, .1, 0, 1) } },
  // 4 — Voxel: tumpukan balok
  (t, { b }) => { b(0, .2, 0, .7, .4, .7); switch (t) {
    case 'p': b(0, .55, 0, .32, .4, .32); b(0, .86, 0, .42, .3, .42); break
    case 'r': b(0, .7, 0, .5, .6, .5); b(0, 1.12, 0, .7, .25, .7); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b(x * .27, 1.32, z * .27, .16, .16, .16); break
    case 'n': b(0, .65, 0, .4, .5, .4); b(0, 1.05, .1, .36, .36, .5); b(0, 1.0, .4, .28, .22, .3); b(-.1, 1.34, -.05, .1, .2, .1); b(.1, 1.34, -.05, .1, .2, .1); break
    case 'b': b(0, .7, 0, .36, .6, .36); b(0, 1.2, 0, .3, .4, .3); b(0, 1.5, 0, .14, .14, .14, 0, 1); break
    case 'q': b(0, .75, 0, .42, .7, .42); b(0, 1.3, 0, .6, .15, .6); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b(x * .25, 1.5, z * .25, .12, .25, .12); b(0, 1.65, 0, .18, .18, .18, 0, 1); break
    default: b(0, .8, 0, .46, .8, .46); b(0, 1.35, 0, .62, .2, .62); b(0, 1.65, 0, .12, .4, .12, 0, 1); b(0, 1.7, 0, .4, .12, .12, 0, 1) } },
]
