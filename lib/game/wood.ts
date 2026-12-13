import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
// Model "wood chess board" (KillGorack, OpenGameArt, CC0) — sudah didecimate dan diekspor ke public/models/wood.glb
export const WOOD = { pieces: new Map<string, THREE.Mesh>(), board: null as THREE.Group | null, p: null as Promise<void> | null }
export function loadWood(): Promise<void> {
  if (WOOD.board) return Promise.resolve()
  return WOOD.p ??= new Promise<void>((res, rej) => {
    const url = (globalThis as any).__WOOD_URL || '/models/wood.glb'
    new GLTFLoader().load(url, gltf => {
      const rest: THREE.Mesh[] = []
      gltf.scene.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (/^(White|Black)_/.test(m.name)) WOOD.pieces.set(m.name, m); else rest.push(m) })
      const board = new THREE.Group(); rest.forEach(m => { board.add(m); m.receiveShadow = true; m.castShadow = /Trim/.test(m.name) })
      WOOD.board = board; res()
    }, undefined, e => { WOOD.p = null; rej(e) })
  })
}
