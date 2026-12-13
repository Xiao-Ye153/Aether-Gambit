export type Gfx = { preset: string; res: number; shadow: number; fps: number; exposure: number; env: number; lights: number; fov: number; fog: boolean; dust: number; particles: number; shake: boolean; tone: boolean; aa: boolean; adaptive: boolean; showFps: boolean }
export const DEF: Gfx = { preset: 'sedang', res: .85, shadow: 1, fps: 60, exposure: .8, env: .4, lights: .85, fov: 45, fog: true, dust: 1, particles: 2, shake: true, tone: true, aa: true, adaptive: true, showFps: false }
// shadow: 0 mati · 1 rendah(512) · 2 sedang(1024) · 3 tinggi(2048) | dust: 0 mati · 1 sedikit · 2 banyak | particles: 0 mati · 1 rendah · 2 normal · 3 tinggi
export const PRESETS: Record<string, Partial<Gfx>> = {
  rendah: { res: .6, shadow: 0, fps: 30, dust: 0, particles: 1, aa: false },
  sedang: { res: .85, shadow: 1, fps: 60, dust: 1, particles: 2, aa: true },
  tinggi: { res: 1, shadow: 2, fps: 60, dust: 2, particles: 3, aa: true },
  ultra: { res: 1.3, shadow: 3, fps: 0, dust: 2, particles: 3, aa: true },
}
export const SHADOW_PX = [0, 512, 1024, 2048]
export const PARTICLE_Q = [0, .4, 1, 1.7]
export const loadGfx = (): Gfx => { try { const s = localStorage.getItem('ag-gfx'); return s ? { ...DEF, ...JSON.parse(s) } : { ...DEF } } catch { return { ...DEF } } }
export const saveGfx = (g: Gfx) => { try { localStorage.setItem('ag-gfx', JSON.stringify(g)) } catch { /* abaikan */ } }
