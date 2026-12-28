import * as THREE from 'three'

// Full-body boutique mannequin. Scene units are roughly metres: the figure
// stands on a low plinth, feet at y = 0, and ends in a neck at y ≈ 1.57
// (headless, like a shop display form). Garments read these landmarks and the
// body radius function so a piece always sits just outside the skin.

export const FRONT = Math.PI / 2 // theta of the chest, +z toward the camera

export const FORM = {
  baseTopY: 0.024,
  ankleY: 0.10,
  kneeY: 0.50,
  crotchY: 0.86,
  hipY: 0.95,
  waistY: 1.12,
  bustY: 1.3,
  shoulderY: 1.45,
  neckY: 1.51,
  topY: 1.575,
  depth: 0.74, // front-to-back / side-to-side ratio of the cross-section
  legX: 0.068,
  shoulderX: 0.13,
}

const PROFILE = [
  [0.782, 0.006],
  [0.8, 0.05],
  [0.83, 0.1],
  [0.86, 0.14],
  [0.9, 0.16],
  [0.95, 0.169],
  [1.0, 0.158],
  [1.06, 0.134],
  [1.12, 0.121],
  [1.18, 0.13],
  [1.24, 0.141],
  [1.3, 0.15],
  [1.35, 0.149],
  [1.4, 0.14],
  [1.44, 0.126],
  [1.47, 0.1],
  [1.5, 0.072],
  [1.53, 0.061],
  [1.555, 0.052],
  [1.57, 0.03],
  [1.575, 0.004],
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

const gauss = (d, w) => Math.exp(-((d / w) * (d / w)))

// radius at a height and angle: the oval cross-section plus a soft bust and
// a soft seat, so the form reads as a body rather than a turned cylinder
export function bodyRadiusAt(y, theta) {
  const r = bodyRadius(y)
  const bust =
    0.16 *
    gauss(y - FORM.bustY, 0.085) *
    (gauss(theta - (FRONT - 0.42), 0.34) + gauss(theta - (FRONT + 0.42), 0.34))
  const seat = 0.09 * gauss(y - 0.93, 0.07) * Math.pow(Math.max(0, -Math.sin(theta)), 2)
  return r * (1 + bust) + seat * r
}

// ---------------------------------------------------------------- geometry

function surface({ y0, y1, rows = 110, segments = 120, radius, thetaStart = 0, thetaLength = Math.PI * 2 }) {
  const positions = []
  const indices = []
  for (let i = 0; i <= rows; i += 1) {
    const y = y0 + ((y1 - y0) * i) / rows
    for (let j = 0; j <= segments; j += 1) {
      const theta = thetaStart + (j / segments) * thetaLength
      const r = radius(y, theta)
      positions.push(r * Math.cos(theta), y, r * FORM.depth * Math.sin(theta))
    }
  }
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * (segments + 1) + j
      const b = a + segments + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function tubeAlong(curve, radiusFn, { tubular = 48, radial = 24, t0 = 0, t1 = 1, caps = false } = {}) {
  const frames = curve.computeFrenetFrames(tubular, false)
  const positions = []
  const uvs = []
  const indices = []
  for (let i = 0; i <= tubular; i += 1) {
    const u = i / tubular
    const t = t0 + (t1 - t0) * u
    const p = curve.getPointAt(t)
    const r = radiusFn(t)
    const N = frames.normals[i]
    const B = frames.binormals[i]
    for (let j = 0; j <= radial; j += 1) {
      const a = (j / radial) * Math.PI * 2
      const cx = Math.cos(a)
      const cy = Math.sin(a)
      positions.push(
        p.x + r * (cx * N.x + cy * B.x),
        p.y + r * (cx * N.y + cy * B.y),
        p.z + r * (cx * N.z + cy * B.z),
      )
      uvs.push((j / radial) * 2, t * 6)
    }
  }
  for (let i = 0; i < tubular; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  if (caps) {
    const first = curve.getPointAt(t0)
    const last = curve.getPointAt(t1)
    const c0 = positions.length / 3
    positions.push(first.x, first.y, first.z)
    uvs.push(0.5, 0.5)
    const c1 = positions.length / 3
    positions.push(last.x, last.y, last.z)
    uvs.push(0.5, 0.5)
    for (let j = 0; j < radial; j += 1) {
      indices.push(c0, j + 1, j)
      const base = tubular * (radial + 1)
      indices.push(c1, base + j, base + j + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function ramp(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i += 1) {
      if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1]
        const [t1, v1] = keys[i]
        return v0 + (v1 - v0) * ((t - t0) / (t1 - t0))
      }
    }
    return keys[keys.length - 1][1]
  }
}

// ------------------------------------------------------------------- limbs

const ARM_POINTS = (s) => [
  [0.124 * s, 1.4, 0.0],
  [0.172 * s, 1.345, 0.01],
  [0.21 * s, 1.27, 0.022],
  [0.232 * s, 1.17, 0.032],
  [0.244 * s, 1.07, 0.038],
  [0.25 * s, 0.98, 0.038],
  [0.253 * s, 0.915, 0.035],
]

const armRadiusAt = ramp([
  [0, 0.048],
  [0.18, 0.048],
  [0.42, 0.042],
  [0.55, 0.038],
  [0.8, 0.034],
  [1, 0.025],
])

const armCurves = new Map()
export function armCurve(side) {
  const key = side > 0 ? 1 : -1
  if (!armCurves.has(key)) {
    armCurves.set(key, new THREE.CatmullRomCurve3(ARM_POINTS(key).map((p) => new THREE.Vector3(...p))))
  }
  return armCurves.get(key)
}
export { armRadiusAt }

const LEG_POINTS = (s) => [
  [0.07 * s, 0.93, 0.0],
  [0.08 * s, 0.8, 0.004],
  [0.086 * s, 0.66, 0.008],
  [0.082 * s, 0.56, 0.01],
  [0.078 * s, 0.5, 0.012],
  [0.074 * s, 0.42, 0.006],
  [0.072 * s, 0.33, -0.002],
  [0.07 * s, 0.22, 0.0],
  [0.069 * s, 0.14, 0.006],
  [0.068 * s, 0.1, 0.008],
]

const legRadiusAt = ramp([
  [0, 0.098],
  [0.12, 0.094],
  [0.3, 0.078],
  [0.45, 0.06],
  [0.52, 0.053],
  [0.62, 0.06],
  [0.78, 0.046],
  [0.9, 0.034],
  [1, 0.028],
])

// ------------------------------------------------------------------- build

export function buildMannequin() {
  const group = new THREE.Group()

  const linen = new THREE.MeshPhysicalMaterial({
    color: '#ded5bf',
    roughness: 0.8,
    metalness: 0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.7,
    sheen: 0.25,
    sheenColor: new THREE.Color('#fff6e2'),
  })

  const torso = new THREE.Mesh(
    surface({
      y0: PROFILE[0][0],
      y1: PROFILE[PROFILE.length - 1][0],
      rows: 150,
      segments: 128,
      radius: bodyRadiusAt,
    }),
    linen,
  )
  torso.castShadow = true
  torso.receiveShadow = true
  group.add(torso)

  for (const side of [1, -1]) {
    const arm = new THREE.Mesh(
      tubeAlong(armCurve(side), armRadiusAt, { tubular: 60, radial: 26 }),
      linen,
    )
    arm.castShadow = true
    arm.receiveShadow = true
    group.add(arm)

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.042, 28, 20), linen)
    deltoid.position.set(0.12 * side, 1.393, 0.004)
    deltoid.castShadow = true
    group.add(deltoid)

    const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), linen)
    wrist.position.set(0.253 * side, 0.915, 0.035)
    wrist.castShadow = true
    group.add(wrist)

    const hand = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), linen)
    hand.position.set(0.255 * side, 0.862, 0.037)
    hand.scale.set(0.02, 0.056, 0.036)
    hand.rotation.z = -0.06 * side
    hand.castShadow = true
    group.add(hand)

    const legCurve = new THREE.CatmullRomCurve3(LEG_POINTS(side).map((p) => new THREE.Vector3(...p)))
    const leg = new THREE.Mesh(tubeAlong(legCurve, legRadiusAt, { tubular: 64, radial: 26 }), linen)
    leg.castShadow = true
    leg.receiveShadow = true
    group.add(leg)

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.082, 26, 18), linen)
    hipJoint.position.set(0.07 * side, 0.94, 0)
    hipJoint.castShadow = true
    group.add(hipJoint)

    const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), linen)
    foot.position.set(0.068 * side, 0.062, 0.042)
    foot.scale.set(0.042, 0.037, 0.105)
    foot.rotation.x = 0.02
    foot.castShadow = true
    foot.receiveShadow = true
    group.add(foot)

    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.034, 22, 16), linen)
    heel.position.set(0.068 * side, 0.082, -0.012)
    heel.castShadow = true
    group.add(heel)
  }

  // plinth
  const brass = new THREE.MeshStandardMaterial({ color: '#b08d3e', metalness: 0.9, roughness: 0.3 })
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.315, 0.024, 72),
    new THREE.MeshStandardMaterial({ color: '#2b1a12', metalness: 0.15, roughness: 0.42 }),
  )
  base.position.y = 0.012
  base.receiveShadow = true
  base.castShadow = true
  group.add(base)

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.0055, 12, 96), brass)
  baseRing.rotation.x = Math.PI / 2
  baseRing.position.y = 0.025
  group.add(baseRing)

  return group
}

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
