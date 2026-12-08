/**
 * 星图远景氛围 — 漂浮微粒 / 星座连线 / 远处涟漪（不贴地球赤道的土星环）
 */
import * as THREE from 'three'

export interface StarfieldAuraBuild {
  group: THREE.Group
  tick: (sec: number) => void
  dispose: () => void
}

function hash(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** 浅色科技远景：粒子尘 + 稀疏星座网 + 缓慢扩散涟漪 */
export function buildStarfieldAura(
  brand: THREE.Color,
  opts: { eco?: boolean } = {}
): StarfieldAuraBuild {
  const eco = !!opts.eco
  const group = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []

  // —— 漂浮微粒尘 ——
  const count = eco ? 80 : 160
  const pos = new Float32Array(count * 3)
  const base = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = 2.8 + hash(i) * 4.2
    const theta = hash(i + 3) * Math.PI * 2
    const phi = Math.acos(2 * hash(i + 7) - 1)
    const x = r * Math.sin(phi) * Math.cos(theta)
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.55
    const z = r * Math.cos(phi) - 1.2
    pos[i * 3] = x
    pos[i * 3 + 1] = y
    pos[i * 3 + 2] = z
    base[i * 3] = x
    base[i * 3 + 1] = y
    base[i * 3 + 2] = z
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dustMat = new THREE.PointsMaterial({
    color: brand,
    size: 0.035,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const dust = new THREE.Points(dustGeo, dustMat)
  group.add(dust)
  disposables.push(dustGeo, dustMat)

  // —— 稀疏星座连线（远平面） ——
  const starN = eco ? 12 : 22
  const stars: THREE.Vector3[] = []
  for (let i = 0; i < starN; i++) {
    stars.push(
      new THREE.Vector3(
        (hash(i + 21) - 0.5) * 7.5,
        (hash(i + 41) - 0.5) * 4.8,
        -3.2 - hash(i + 61) * 1.6
      )
    )
  }
  const linkPos: number[] = []
  for (let i = 0; i < stars.length; i++) {
    let best = -1
    let bestD = 2.4
    for (let j = i + 1; j < stars.length; j++) {
      const d = stars[i].distanceTo(stars[j])
      if (d < bestD) {
        bestD = d
        best = j
      }
    }
    if (best >= 0) {
      const a = stars[i]
      const b = stars[best]
      linkPos.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  const linkGeo = new THREE.BufferGeometry()
  linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPos, 3))
  const linkMat = new THREE.LineBasicMaterial({
    color: brand,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  })
  group.add(new THREE.LineSegments(linkGeo, linkMat))
  disposables.push(linkGeo, linkMat)

  const starGeo = new THREE.BufferGeometry().setFromPoints(stars)
  const starMat = new THREE.PointsMaterial({
    color: 0x64748b,
    size: 0.05,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  })
  group.add(new THREE.Points(starGeo, starMat))
  disposables.push(starGeo, starMat)

  // —— 远处竖直面涟漪（像声呐波，不箍在地球上） ——
  const ripples: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = []
  for (let i = 0; i < (eco ? 2 : 3); i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: brand,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 64), mat)
    mesh.position.z = -2.4
    group.add(mesh)
    ripples.push({ mesh, mat, phase: i * 1.7 })
    disposables.push(mesh.geometry, mat)
  }

  // —— 流星短迹 ——
  const streakMat = new THREE.LineBasicMaterial({
    color: brand,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const streakGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, -2.8),
    new THREE.Vector3(0.6, 0.2, -2.8),
  ])
  const streak = new THREE.Line(streakGeo, streakMat)
  group.add(streak)
  disposables.push(streakGeo, streakMat)
  let streakT = 4

  return {
    group,
    tick: (sec: number) => {
      const arr = dustGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < count; i++) {
        const bx = base[i * 3]
        const by = base[i * 3 + 1]
        const bz = base[i * 3 + 2]
        arr.setXYZ(
          i,
          bx + Math.sin(sec * 0.35 + i) * 0.08,
          by + Math.cos(sec * 0.28 + i * 0.7) * 0.06,
          bz
        )
      }
      arr.needsUpdate = true
      dustMat.opacity = 0.32 + Math.sin(sec * 0.8) * 0.08
      linkMat.opacity = 0.1 + Math.sin(sec * 0.45) * 0.05

      for (const r of ripples) {
        const t = ((sec * 0.35 + r.phase) % 3.2) / 3.2
        const s = 0.6 + t * 3.8
        r.mesh.scale.setScalar(s)
        r.mat.opacity = (1 - t) * 0.22
      }

      streakT -= 0.016
      if (streakT <= 0) {
        streakT = 3.5 + hash(Math.floor(sec * 10)) * 4
        const y = (hash(Math.floor(sec) + 9) - 0.5) * 3.2
        const x0 = -4 + hash(Math.floor(sec) + 2) * 1.5
        const pts = [
          new THREE.Vector3(x0, y, -2.9),
          new THREE.Vector3(x0 + 1.4, y + 0.35, -2.9),
        ]
        streak.geometry.setFromPoints(pts)
        streakMat.opacity = 0.55
      } else {
        streakMat.opacity = Math.max(0, streakMat.opacity - 0.012)
      }
    },
    dispose: () => {
      for (const d of disposables) d.dispose?.()
    },
  }
}
