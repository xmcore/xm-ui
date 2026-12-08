import * as THREE from 'three'
import type { StarMapPresenceNode } from './types'
import { lanOrbitPosition, latLngToVector3, parseBrandColor } from './geoMath'

export interface MarkerHit {
  id: string
  object: THREE.Object3D
}

/**
 * Presence 锚点层：本机脉冲 + 在线点 + 局域网近场环
 */
export class PresenceMarkersLayer {
  readonly group = new THREE.Group()
  private markers = new Map<string, THREE.Mesh>()
  private brand: THREE.Color
  private radius: number

  constructor(radius: number, brandColor?: string) {
    this.radius = radius
    this.brand = parseBrandColor(brandColor)
  }

  setBrandColor(color?: string) {
    this.brand = parseBrandColor(color)
  }

  sync(nodes: StarMapPresenceNode[]) {
    const keep = new Set(nodes.map((n) => n.id))
    for (const [id, mesh] of this.markers) {
      if (!keep.has(id)) {
        this.group.remove(mesh)
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
        this.markers.delete(id)
      }
    }

    const host = nodes.find((n) => n.isCurrent) || nodes[0]
    const hostPos = host
      ? latLngToVector3(host.lat, host.lng, this.radius)
      : latLngToVector3(39.9, 116.4, this.radius)
    const lanNodes = nodes.filter((n) => n.isLan && !n.isCurrent)

    for (const node of nodes) {
      let pos: THREE.Vector3
      if (node.isLan && !node.isCurrent) {
        const idx = lanNodes.findIndex((n) => n.id === node.id)
        pos = lanOrbitPosition(hostPos, Math.max(idx, 0), Math.max(lanNodes.length, 1), this.radius)
      } else {
        pos = latLngToVector3(node.lat, node.lng, this.radius * 1.02)
      }

      let mesh = this.markers.get(node.id)
      if (!mesh) {
        const geo = new THREE.SphereGeometry(node.isCurrent ? 0.055 : 0.04, 16, 16)
        const mat = new THREE.MeshStandardMaterial({
          color: node.isCurrent ? this.brand : node.isOnline === false ? 0x94a3b8 : 0x38bdf8,
          emissive: node.isCurrent ? this.brand : new THREE.Color(0x0284c7),
          emissiveIntensity: node.isCurrent ? 0.55 : 0.25,
          roughness: 0.35,
          metalness: 0.1,
        })
        mesh = new THREE.Mesh(geo, mat)
        mesh.userData.nodeId = node.id
        mesh.userData.label = node.label
        mesh.userData.isCurrent = !!node.isCurrent
        this.group.add(mesh)
        this.markers.set(node.id, mesh)
      } else {
        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.color.set(node.isCurrent ? this.brand : node.isOnline === false ? 0x94a3b8 : 0x38bdf8)
        mat.emissive.copy(node.isCurrent ? this.brand : new THREE.Color(0x0284c7))
        mat.emissiveIntensity = node.isCurrent ? 0.55 : 0.25
        mesh.userData.label = node.label
        mesh.userData.isCurrent = !!node.isCurrent
      }
      mesh.position.copy(pos)
      if (!node.isCurrent) mesh.scale.setScalar(1)
    }
  }

  /** 本机锚点脉冲 */
  tick(timeSec: number) {
    for (const mesh of this.markers.values()) {
      if (!mesh.userData.isCurrent) continue
      const s = 1 + Math.sin(timeSec * 3) * 0.12
      mesh.scale.setScalar(s)
    }
  }

  getPosition(id: string): THREE.Vector3 | null {
    const m = this.markers.get(id)
    return m ? m.position.clone() : null
  }

  pick(raycaster: THREE.Raycaster): string | null {
    const hits = raycaster.intersectObjects([...this.markers.values()], false)
    if (!hits.length) return null
    return (hits[0].object.userData.nodeId as string) || null
  }

  dispose() {
    for (const mesh of this.markers.values()) {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
    }
    this.markers.clear()
    this.group.clear()
  }
}
