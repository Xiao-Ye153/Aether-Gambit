import * as THREE from 'three'
import { PI } from './stage'
import { ez, sleep, Y } from './fx'
const V3 = THREE.Vector3
type C = { g: any; A: THREE.Vector3; V: THREE.Vector3; D: THREE.Vector3; hit: (big?: boolean) => void; fx: any }
// Tiap bidak punya 4 animasi kill sesuai karakternya; satu dipilih acak tiap penangkapan.
// f() mengembalikan true kalau bidak penyerang sudah berakhir di petak korban.
const charge = async ({ g, A, V, D, hit, fx }: C) => {
  fx.sfx('charge'); const L = A.distanceTo(V)
  await fx.st.tw(.25, (k: number) => { g.position.copy(A).addScaledVector(D, -.4 * k); g.rotation.x = -.5 * k })
  await fx.st.tw(.14, (k: number) => { g.position.copy(A).addScaledVector(D, -.4 + (L + .05) * k); g.rotation.x = -.5 * (1 - k) }); g.rotation.x = 0
  fx.ring(V, 0xffffff, 4, .5); fx.burst(Y(V, .1), 20, 0xbbbbbb, 3, .12, .7, 4, false); hit(); await fx.lunge(g, A, D, L, .2); return true
}
const slam = async ({ g, A, V, hit, fx }: C) => {
  fx.sfx('charge'); await fx.st.tw(.2, (k: number) => g.scale.y = 1 - .2 * Math.sin(k * PI)); await fx.leap(g, A, V, 1.8, .45); fx.sfx('slam')
  fx.ring(V, 0xffd27a, 7, .8); fx.ring(V, 0xffffff, 4, .5); fx.burst(Y(V, .1), 40, 0xffd27a, 6, .08, .9, 8); hit(true); return true
}
const spear = (col: number, arc: number, t: number) => async ({ g, A, V, D, hit, fx }: C) => {
  await fx.lunge(g, A, D, -.3, .2); fx.sfx('slash'); await fx.fly('spear', col, Y(A, 1), Y(V, .6), { t, arc }); fx.ring(V, 0xffffff, 2.5, .3); hit(); await fx.lunge(g, A, D, 0, .2); return false
}
export const KILLS: any = {
  p: [
    { n: 'Tusukan Tombak', f: async ({ g, A, V, D, hit, fx }: C) => { await fx.lunge(g, A, D, -.25, .18); fx.sfx('slash'); await Promise.all([fx.lunge(g, A, D, .4, .18), fx.fly('spear', 0xd8d8e0, Y(A, .75), Y(V, .6), { t: .18 })]); hit(); await fx.lunge(g, A, D, 0, .18); return false } },
    { n: 'Tebasan Pedang', f: async ({ g, A, V, D, hit, fx }: C) => {
      fx.sfx('slash'); const s = fx.model('sword', 0xdce8ff), ang = Math.atan2(D.x, D.z); s.rotation.order = 'YXZ'; s.rotation.y = ang; fx.st.scene.add(s); let h = 0
      await fx.st.tw(.5, (k: number) => { g.position.copy(A).addScaledVector(D, .45 * Math.sin(PI * k)); s.position.copy(g.position).add(new V3(0, .75, 0)).addScaledVector(D, .3); s.rotation.x = -1.3 + ez(k) * 2.9; if (k > .55 && !h) { h = 1; fx.slash(V, ang, 0xbfe0ff); hit() } })
      fx.st.scene.remove(s); g.position.copy(A); return false } },
    { n: 'Lempar Tombak', f: spear(0xd8d8e0, 1.2, .5) },
    { n: 'Hantam Perisai', f: async ({ g, A, V, D, hit, fx }: C) => { await fx.lunge(g, A, D, -.4, .25); fx.sfx('charge'); await fx.lunge(g, A, D, A.distanceTo(V) - .4, .14); fx.ring(V, 0xcccccc, 3, .4); fx.burst(Y(V, .1), 14, 0x999999, 3, .1, .6, 4, false); hit(); await fx.lunge(g, A, D, 0, .25); return false } },
  ],
  r: [
    { n: 'Hujan Panah', f: async ({ g, A, V, D, hit, fx }: C) => { fx.sfx('arrow'); await fx.lunge(g, A, D, -.1, .1); await fx.rain('arrow', 0xe8d9b0, V, 18, 9, hit); await fx.lunge(g, A, D, 0, .1); return false } },
    { n: 'Katapel Batu', f: async ({ g, A, V, D, hit, fx }: C) => { await fx.lunge(g, A, D, -.3, .3); fx.sfx('slam'); await fx.lunge(g, A, D, 0, .08); await fx.fly('rock', 0x8a8a8a, Y(A, 1.2), Y(V, .4), { t: .85, arc: 5, spin: 1 }); fx.sfx('rock'); fx.ring(V, 0xcaa070, 5, .6); fx.burst(Y(V, .2), 26, 0x8a7a66, 4, .12, .9, 8, false); hit(true); return false } },
    { n: 'Meriam', f: async ({ g, A, V, D, hit, fx }: C) => { fx.sfx('cannon'); const P = Y(A, .8).addScaledVector(D, .45); fx.burst(P, 20, 0xffb347, 3, .09, .5, 0); fx.st.shake = .15; await fx.lunge(g, A, D, -.25, .12); await fx.fly('orb', 0xffcf6a, P, Y(V, .55), { t: .3, arc: .3, trail: 0xff9a3c }); fx.ring(V, 0xff9a3c, 3, .4); hit(); await fx.lunge(g, A, D, 0, .15); return false } },
    { n: 'Ram Penghancur', f: async ({ g, A, V, D, hit, fx }: C) => { fx.sfx('charge'); await fx.lunge(g, A, D, -.5, .3); await fx.lunge(g, A, D, A.distanceTo(V) - .3, .2); fx.ring(V, 0xcccccc, 4, .5); fx.burst(Y(V, .1), 22, 0x998877, 3, .13, .7, 4, false); hit(); await fx.lunge(g, A, D, A.distanceTo(V), .15); return true } },
  ],
  b: [
    { n: 'Sinar Suci', f: async ({ A, V, hit, fx }: C) => { fx.sfx('beam'); await fx.beam(Y(A, 1), Y(V, .5), fx.cols.ac, hit); return false } },
    { n: 'Pilar Cahaya', f: async ({ V, hit, fx }: C) => { fx.sfx('beam'); await fx.pillar(V, 0xfff2b0, .8, .5, hit); return false } },
    { n: 'Bola Energi', f: async ({ A, V, hit, fx }: C) => { fx.sfx('zap'); await Promise.all([0, 1, 2].map(async i => { await sleep(i * 140); await fx.fly('orb', fx.cols.ac, Y(A, 1.1), Y(V, .5), { t: .3, arc: .4 + i * .2, trail: fx.cols.ac }); fx.ring(V, fx.cols.ac, 2, .3); if (i === 1) hit() })); return false } },
    { n: 'Pusaran Kutukan', f: async ({ V, hit, fx }: C) => { fx.sfx('charge'); await fx.swirl(V, 0x9a5cff, .7); fx.ring(V, 0x9a5cff, 5, .5); hit(true); return false } },
  ],
  n: [
    { n: 'Serbuan Kuda', f: charge },
    { n: 'Lompat Hantam', f: async ({ g, A, V, hit, fx }: C) => { fx.sfx('charge'); await fx.leap(g, A, V, 1.6, .45); fx.sfx('slam'); fx.ring(V, 0xffd27a, 5, .6); fx.burst(Y(V, .1), 24, 0xbbbbbb, 4, .12, .8, 6, false); hit(true); return true } },
    { n: 'Lempar Lance', f: spear(0xffd27a, .3, .25) },
    { n: 'Tebasan Putar', f: async ({ g, A, V, D, hit, fx }: C) => { fx.sfx('slash'); const r0 = g.rotation.y, ang = Math.atan2(D.x, D.z); let h = 0
      await fx.st.tw(.5, (k: number) => { g.position.lerpVectors(A, V, ez(Math.min(k * 1.3, 1))); g.rotation.y = r0 + PI * 4 * ez(k); if (k > .65 && !h) { h = 1; fx.slash(V, ang, 0xffffff); fx.ring(V, 0xffffff, 4, .4); hit() } }); g.position.copy(V); return true } },
  ],
  q: [
    { n: 'Sambaran Petir', f: async ({ A, V, hit, fx }: C) => { fx.sfx('zap'); await fx.st.tw(.25, () => fx.burst(Y(A, 1.2), 2, 0xbfe0ff, 1.5, .05, .4, 0)); hit(); await fx.bolt(Y(A, 1.2), Y(V, .6), 0xbfe0ff, .45); return false } },
    { n: 'Hujan Meteor', f: async ({ V, hit, fx }: C) => { fx.sfx('charge'); await fx.rain('fire', 0xff7a2a, V, 9, 10, () => hit(true), true); return false } },
    { n: 'Badai Pedang', f: async ({ A, V, hit, fx }: C) => {
      fx.sfx('zap'); const bl = Array.from({ length: 6 }, () => fx.model('sword', 0xdce8ff)); bl.forEach((m: any) => fx.st.scene.add(m))
      await fx.st.tw(.6, (k: number) => bl.forEach((m: any, i: number) => { const a = k * 10 + i * PI / 3; m.position.set(A.x + Math.cos(a) * .9, 1 + k * .8, A.z + Math.sin(a) * .9); m.rotation.set(0, 0, PI / 2 + a) })); bl.forEach((m: any) => fx.st.scene.remove(m))
      await Promise.all(bl.map(async (_: any, i: number) => { await sleep(i * 70); await fx.fly('sword', 0xdce8ff, Y(A, 1.8), Y(V, .6), { t: .25 }); if (i === 2) hit() })); return false } },
    { n: 'Murka Langit', f: async ({ A, V, hit, fx }: C) => { fx.sfx('zap'); await Promise.all([fx.pillar(V, 0xbfe0ff, .7, .4, hit), fx.bolt(Y(A, 1.2), Y(V, .6), 0xbfe0ff, .5)]); return false } },
  ],
  k: [
    { n: 'Hantaman Raja', f: slam },
    { n: 'Titah Raja', f: async ({ V, hit, fx }: C) => { fx.sfx('charge'); fx.ring(V, 0xffd27a, 6, .8); await fx.rain('sword', 0xffd27a, V, 14, 10, () => hit(true)); return false } },
    { n: 'Gempa', f: async ({ g, V, hit, fx }: C) => { fx.sfx('slam'); await fx.st.tw(.25, (k: number) => g.position.y = k * .6); for (let i = 0; i < 3; i++) { fx.ring(V, 0xcaa070, 5 + i * 2, .7); fx.st.shake = .35; await sleep(110) } await fx.st.tw(.15, (k: number) => g.position.y = .6 * (1 - k)); fx.burst(Y(V, .1), 40, 0x8a7a66, 6, .14, 1, 9, false); hit(true); return false } },
    { n: 'Pedang Raksasa', f: async ({ V, hit, fx }: C) => {
      fx.sfx('charge'); const m = fx.model('sword', 0xffd27a); m.scale.set(3, 5, 3); m.rotation.x = PI; m.position.set(V.x, 14, V.z); fx.st.scene.add(m)
      await fx.st.tw(.5, (k: number) => m.position.y = 14 - 9 * k * k); fx.sfx('slam'); fx.ring(V, 0xffd27a, 7, .8); fx.burst(Y(V, .2), 36, 0xffd27a, 6, .08, .9, 8); hit(true); await sleep(300); fx.st.scene.remove(m); return false } },
  ],
}
