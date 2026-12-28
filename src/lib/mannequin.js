import * as THREE from 'three'

// A boutique dress form: oval cross-section, hip to neck, on a brass stand.
// Everything is in scene units (roughly 1.7 tall). Garments read these landmarks.

export const FORM = {
  baseY: 0,
  hipY: 0.6,
  waistY: 1.09,
  bustY: 1.36,
  shoulderY: 1.53,
  neckY: 1.6,
  topY: 1.74,
  depth: 0.74, // front-to-back / side-to-side ratio
}

const PROFILE = [
  [0.6, 0.252],
  [0.68, 0.286],
  [0.76, 0.289],
  [0.86, 0.273],
  [0.96, 0.251],
  [1.06, 0.233],
  [1.12, 0.231],
  [1.2, 0.245],
  [1.28, 0.261],
  [1.36, 0.271],
  [1.42, 0.267],
  [1.48, 0.25],
  [1.53, 0.208],
  [1.57, 0.15],
  [1.6, 0.104],
]

// body radius at a given height, linear between the profile points
export function bodyRadius(y) {
  if (y <= PROFILE[0][0]) return PROFILE[0][1]
  for (let i = 1; i < PROFILE.length; i += 1) {
    const [y1, r1] = PROFILE[i]
    if (y <= y1) {
      const [y0, r0] = PROFILE[i - 1]
      const t = (y - y0) / (y1 - y0)
      return r0 + (r1 - r0) * t
    }
  }
  return PROFILE[PROFILE.length - 1][1]
}

function formPoint(y, theta, scale = 1) {
  const r = bodyRadius(y) * scale
  return [r * Math.cos(theta), y, r * FORM.depth * Math.sin(theta)]
}

function latheFromProfile(points, segments = 96) {
  const geometry = new THREE.BufferGeometry()
  const positions = []
  const indices = []
  const rows = points.length

  for (let i = 0; i < rows; i += 1) {
    const [y, r] = points[i]
    for (let j = 0; j <= segments; j += 1) {
      const theta = (j / segments) * Math.PI * 2
      positions.push(r * Math.cos(theta), y, r * FORM.depth * Math.sin(theta))
    }
  }
  for (let i = 0; i < rows - 1; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * (segments + 1) + j
      const b = a + segments + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function buildMannequin() {
  const group = new THREE.Group()

  const linen = new THREE.MeshPhysicalMaterial({
    color: '#ded5bf',
    roughness: 0.78,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.6,
    sheen: 0.35,
    sheenColor: new THREE.Color('#fff6e2'),
  })

  // torso
  const torso = new THREE.Mesh(latheFromProfile(PROFILE, 96), linen)
  torso.castShadow = true
  torso.receiveShadow = true
  group.add(torso)

  // shoulder cap + neck stub + finial
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.1, 0.07, 32), linen)
  neck.position.y = FORM.neckY + 0.025
  neck.castShadow = true
  group.add(neck)

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.046, 24, 16), linen)
  knob.position.y = FORM.neckY + 0.085
  knob.castShadow = true
  group.add(knob)

  // brass pole + wooden base
  const brass = new THREE.MeshStandardMaterial({
    color: '#b08d3e',
    metalness: 0.92,
    roughness: 0.28,
  })
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, FORM.hipY + 0.08, 24), brass)
  pole.position.y = (FORM.hipY + 0.06) / 2
  pole.castShadow = true
  group.add(pole)

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.045, 24), brass)
  collar.position.y = FORM.hipY - 0.02
  group.add(collar)

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.285, 0.028, 64),
    new THREE.MeshStandardMaterial({ color: '#2b1a12', metalness: 0.15, roughness: 0.42 }),
  )
  base.position.y = 0.016
  base.receiveShadow = true
  base.castShadow = true
  group.add(base)

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.268, 0.007, 12, 72),
    brass,
  )
  baseRing.rotation.x = Math.PI / 2
  baseRing.position.y = 0.034
  group.add(baseRing)

  return group
}

export { formPoint, latheFromProfile }

// A small studio environment: soft gradient dome with two softboxes, used for
// reflections on satin. Cheaper and cleaner than a generic room probe.
export function studioEnvironment(renderer) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#e8f0e2')
  grad.addColorStop(0.42, '#7d9b84')
  grad.addColorStop(0.62, '#2c4534')
  grad.addColorStop(1, '#0b1a11')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 512)

  const softbox = (x, y, rx, ry, alpha, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry))
    g.addColorStop(0, `rgba(${color},${alpha})`)
    g.addColorStop(1, `rgba(${color},0)`)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, ry / rx)
    ctx.translate(-x, -y)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, rx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  softbox(300, 120, 210, 130, 0.95, '255,247,232')
  softbox(790, 190, 150, 190, 0.55, '255,226,190')
  softbox(560, 400, 260, 90, 0.22, '200,220,255')

  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromEquirectangular(texture)
  pmrem.dispose()
  texture.dispose()
  return target.texture
}
