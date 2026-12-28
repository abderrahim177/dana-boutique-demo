import * as THREE from 'three'
import { FORM, bodyRadius } from './mannequin.js'

const FRONT = Math.PI / 2

let weave = null
function weaveMap() {
  if (weave) return weave
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(size, size)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4
      const warp = Math.sin(x * 1.9) * 0.5 + Math.sin(y * 1.9) * 0.5
      const noise = (Math.random() - 0.5) * 0.5
      const v = 128 + (warp * 26 + noise * 34)
      image.data[i] = v
      image.data[i + 1] = v
      image.data[i + 2] = v
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  weave = new THREE.CanvasTexture(canvas)
  weave.wrapS = THREE.RepeatWrapping
  weave.wrapT = THREE.RepeatWrapping
  weave.repeat.set(1, 1)
  return weave
}

function fabric(color) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: 0.37,
    metalness: 0.06,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
    sheen: 0.7,
    sheenColor: new THREE.Color('#ffffff'),
    sheenRoughness: 0.55,
    side: THREE.DoubleSide,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    bumpMap: weaveMap(),
    bumpScale: 0.05,
  })
}

// Parametric panel wrapped around the form.
// radius(y, theta) returns the radius; the cross-section keeps the form's oval depth.
function shell({
  from,
  to,
  radius,
  segments = 128,
  rows = 64,
  thetaStart = 0,
  thetaLength = Math.PI * 2,
  curl = 0,
}) {
  const geometry = new THREE.BufferGeometry()
  const positions = []
  const uvs = []
  const indices = []
  const totalRows = rows + (curl > 0 ? 6 : 0)

  for (let i = 0; i <= totalRows; i += 1) {
    const t = Math.min(1, i / rows)
    const curlT = i > rows ? (i - rows) / 6 : 0
    for (let j = 0; j <= segments; j += 1) {
      const theta = thetaStart + (j / segments) * thetaLength
      const y0 = typeof from === 'function' ? from(theta) : from
      const y1 = typeof to === 'function' ? to(theta) : to
      const y = y0 + (y1 - y0) * t
      let r = radius(y, theta)
      if (curlT > 0) {
        r *= 1 - 0.022 * Math.sin(curlT * Math.PI)
        r -= 0.004 * curlT
      }
      const yy = i > rows ? y - curlT * 0.012 : y
      positions.push(r * Math.cos(theta), yy, r * FORM.depth * Math.sin(theta))
      uvs.push((j / segments) * thetaLength * 0.35, t * (to - from) * 1.6)
    }
  }
  for (let i = 0; i < totalRows; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * (segments + 1) + j
      const b = a + segments + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function skirtRadius(waistY, hemY, hemExtra, waveAmp = 0.012, waveCount = 9, waistOffset = 0.006) {
  const waistR = bodyRadius(waistY) * 1.03 + waistOffset
  return (y, theta) => {
    const t = THREE.MathUtils.clamp((waistY - y) / (waistY - hemY), 0, 1)
    const flare = hemExtra * Math.pow(t, 1.4)
    const wave =
      (waveAmp * Math.sin(theta * waveCount + 0.4) +
        waveAmp * 0.55 * Math.sin(theta * (waveCount * 2 + 1) + 1.1)) *
      Math.pow(t, 1.5)
    return (waistR + flare + wave) * (1 + 0.008 * Math.sin(theta * 3))
  }
}

function fittedRadius(offset = 0.014, grow = 1) {
  return (y) => bodyRadius(y) * grow + offset
}

function ring(y, radiusFn, tubeRadius, material, scale = 1) {
  const r = radiusFn(y) * scale
  const geo = new THREE.TorusGeometry(r, tubeRadius, 10, 96)
  const mesh = new THREE.Mesh(geo, material)
  mesh.rotation.x = Math.PI / 2
  mesh.position.y = y
  mesh.scale.z = FORM.depth
  return mesh
}

function tube(points, radius, material, radial = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, radial, false), material)
}

function strap(material, side) {
  const s = side
  const y0 = FORM.bustY - 0.06
  const front = [0.115 * s, y0, bodyRadius(y0) * FORM.depth * 0.96 + 0.012]
  const over = [0.145 * s, FORM.shoulderY + 0.035, 0.02]
  const back = [0.1 * s, FORM.bustY - 0.02, -(bodyRadius(y0) * FORM.depth * 0.96 + 0.012)]
  return tube([front, [front[0], y0 + 0.1, front[2] * 0.9], over, [back[0], y0 + 0.08, back[2] * 0.9], back], 0.011, material)
}

function sleeve(material, side) {
  const s = side
  const shoulder = [0.175 * s, FORM.shoulderY - 0.03, 0]
  const mid = [0.25 * s, FORM.shoulderY - 0.15, 0.005]
  const cuff = [0.285 * s, FORM.shoulderY - 0.3, 0.01]
  return tube([shoulder, mid, cuff], 0.072, material, 16)
}

function collar(material) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.021, 14, 48), material)
  ring.rotation.x = Math.PI / 2
  ring.position.y = FORM.shoulderY + 0.012
  ring.scale.z = FORM.depth * 1.02
  return ring
}

function placket(material, from, to, width = 0.05) {
  return new THREE.Mesh(
    shell({
      from,
      to,
      segments: 6,
      rows: 30,
      thetaStart: FRONT - width,
      thetaLength: width * 2,
      radius: (y) => bodyRadius(y) * 1.05 + 0.02,
    }),
    material,
  )
}

const BUILDERS = {
  'flared-midi-dress': (mat) => {
    const skirtHem = 0.46
    return [
      new THREE.Mesh(
        shell({
          from: FORM.waistY - 0.04,
          to: (theta) =>
            FORM.shoulderY - 0.015 - 0.17 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 3) -
            0.05 * Math.pow(Math.max(0, Math.cos(theta - FRONT - Math.PI)), 3),
          radius: fittedRadius(0.011, 1.04),
        }),
        mat,
      ),
      new THREE.Mesh(
        shell({
          from: (theta) => skirtHem + 0.014 * Math.sin(theta * 6 + 0.8),
          to: FORM.waistY + 0.005,
          radius: skirtRadius(FORM.waistY, skirtHem, 0.245, 0.012, 11),
          curl: 1,
        }),
        mat,
      ),
    ]
  },
  'satin-flared-skirt': (mat) => {
    const hem = 0.5
    return [
      new THREE.Mesh(
        shell({ from: FORM.waistY - 0.03, to: FORM.waistY + 0.075, radius: fittedRadius(0.016, 1.05) }),
        mat,
      ),
      new THREE.Mesh(
        shell({
          from: hem,
          to: FORM.waistY - 0.01,
          radius: skirtRadius(FORM.waistY, hem, 0.25, 0.011, 12),
          curl: 1,
        }),
        mat,
      ),
    ]
  },
  'relaxed-button-shirt': (mat) => [
    new THREE.Mesh(
      shell({
        from: 0.86,
        to: (theta) => FORM.shoulderY + 0.005 - 0.075 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 2),
        radius: fittedRadius(0.024, 1.045),
        curl: 1,
      }),
      mat,
    ),
    sleeve(mat, 1),
    sleeve(mat, -1),
    collar(mat),
    placket(mat, 1.02, FORM.shoulderY + 0.01, 0.045),
  ],
  'zip-front-jacket': (mat) => [
    new THREE.Mesh(
      shell({
        from: 0.88,
        to: (theta) => FORM.shoulderY + 0.01 - 0.07 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 2),
        radius: fittedRadius(0.032, 1.055),
        curl: 1,
      }),
      mat,
    ),
    sleeve(mat, 1),
    sleeve(mat, -1),
    collar(mat),
    placket(mat, 1.04, FORM.shoulderY + 0.02, 0.022),
  ],
  'slip-dress': (mat) => {
    const hem = 0.56
    return [
      new THREE.Mesh(
        shell({ from: FORM.waistY - 0.06, to: FORM.bustY + 0.01, radius: fittedRadius(0.007, 1.02) }),
        mat,
      ),
      new THREE.Mesh(
        shell({
          from: hem,
          to: FORM.waistY - 0.02,
          radius: skirtRadius(FORM.waistY, hem, 0.125, 0.007, 8),
          curl: 1,
        }),
        mat,
      ),
      strap(mat, 1),
      strap(mat, -1),
    ]
  },
  'satin-v-neck-top': (mat) => [
    new THREE.Mesh(
      shell({
        from: 1.09,
        to: (theta) => FORM.shoulderY - 0.01 - 0.13 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 2),
        radius: fittedRadius(0.011, 1.03),
        curl: 1,
      }),
      mat,
    ),
    sleeve(mat, 1),
    sleeve(mat, -1),
  ],
}

export function buildGarment(productId, colourHex) {
  const mat = fabric(colourHex)
  const build = BUILDERS[productId] || BUILDERS['flared-midi-dress']
  const group = new THREE.Group()
  build(mat).forEach((mesh) => {
    mesh.castShadow = true
    mesh.receiveShadow = false
    group.add(mesh)
  })
  group.userData.material = mat
  return group
}
