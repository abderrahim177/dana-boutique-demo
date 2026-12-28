import * as THREE from 'three'
import { FORM, FRONT, bodyRadiusAt, armCurve, armRadiusAt, tubeAlong } from './mannequin.js'

const TAU = Math.PI * 2
const clamp = THREE.MathUtils.clamp

// a V-neck edge: full depth at the centre front, straight up to the shoulder
const vEdge = (dip, halfWidth) => (theta) =>
  dip * Math.max(0, 1 - Math.abs(theta - FRONT) / halfWidth)
const scoop = (dip, width) => (theta) => dip * Math.pow(Math.max(0, Math.cos(theta - BACK)), width)
const BACK = FRONT + Math.PI

// ------------------------------------------------------------ fabric from photo

// Every piece carries the cloth of its own product photo: a patch of the real
// image is tiled over the surface and re-balanced so its average is exactly the
// swatch colour. The colour the customer picked is the colour they see.
const PATCH = {
  'flared-midi-dress': [0.45, 0.28, 0.55, 0.36],
  'satin-flared-skirt': [0.44, 0.54, 0.56, 0.62],
  'relaxed-button-shirt': [0.3, 0.46, 0.4, 0.54],
  'zip-front-jacket': [0.34, 0.5, 0.46, 0.6],
  'slip-dress': [0.4, 0.56, 0.6, 0.66],
  'satin-v-neck-top': [0.4, 0.56, 0.6, 0.66],
}

const textureCache = new Map()

function hexToRgb(hex) {
  const c = new THREE.Color(hex)
  const srgb = c.clone().convertLinearToSRGB()
  return [srgb.r * 255, srgb.g * 255, srgb.b * 255]
}

function makeFabricTexture(image, hex, rect) {
  const w = image.width
  const h = image.height
  const sx = Math.round(rect[0] * w)
  const sy = Math.round(rect[1] * h)
  const sw = Math.max(8, Math.round((rect[2] - rect[0]) * w))
  const sh = Math.max(8, Math.round((rect[3] - rect[1]) * h))

  // the crop carries the real cloth, softened so the tile never reads as a
  // grid; the weave itself comes from the bump map
  const small = document.createElement('canvas')
  small.width = 16
  small.height = 16
  const sctx = small.getContext('2d')
  sctx.drawImage(image, sx, sy, sw, sh, 0, 0, 16, 16)

  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, 128, 128)

  const pixels = ctx.getImageData(0, 0, 128, 128)
  const data = pixels.data
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 200) {
      r += data[i]
      g += data[i + 1]
      b += data[i + 2]
      n += 1
    }
  }
  if (n > 0) {
    const [tr, tg, tb] = hexToRgb(hex)
    const kr = tr / Math.max(1, r / n)
    const kg = tg / Math.max(1, g / n)
    const kb = tb / Math.max(1, b / n)
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clamp(tr + (data[i] * kr - tr) * 0.4, 0, 255)
      data[i + 1] = clamp(tg + (data[i + 1] * kg - tg) * 0.4, 0, 255)
      data[i + 2] = clamp(tb + (data[i + 2] * kb - tb) * 0.4, 0, 255)
      data[i + 3] = 255
    }
    ctx.putImageData(pixels, 0, 0)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function loadFabric(imageUrl, hex, rect) {
  const key = `${imageUrl}|${hex}`
  if (textureCache.has(key)) return textureCache.get(key)
  const promise = new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      try {
        resolve(makeFabricTexture(image, hex, rect))
      } catch (error) {
        resolve(null)
      }
    }
    image.onerror = () => resolve(null)
    image.src = imageUrl
  })
  textureCache.set(key, promise)
  return promise
}

const FABRICS = {
  satin: { roughness: 0.34, clearcoat: 0.24, clearcoatRoughness: 0.3, sheen: 0.3, bumpScale: 0.0022 },
  crepe: { roughness: 0.5, clearcoat: 0.1, clearcoatRoughness: 0.4, sheen: 0.28, bumpScale: 0.006 },
  cotton: { roughness: 0.82, clearcoat: 0.0, clearcoatRoughness: 0.6, sheen: 0.12, bumpScale: 0.006 },
}

let weave = null
function weaveMap() {
  if (weave) return weave
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(size, size)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4
      const v = 128 + Math.sin(x * 1.7) * 22 + Math.sin(y * 1.7) * 22 + (Math.random() - 0.5) * 40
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
  weave.repeat.set(5, 5)
  return weave
}

function fabricMaterial(texture, kind, hex) {
  const spec = FABRICS[kind] || FABRICS.satin

  const material = new THREE.MeshPhysicalMaterial({
    color: texture ? 0xffffff : new THREE.Color(hex),
    map: texture || null,
    roughness: spec.roughness,
    metalness: 0.0,
    clearcoat: spec.clearcoat,
    clearcoatRoughness: spec.clearcoatRoughness,
    sheen: spec.sheen,
    sheenColor: new THREE.Color('#ffffff'),
    sheenRoughness: 0.6,
    side: THREE.DoubleSide,
    transparent: false,
    opacity: 1,
    depthWrite: true,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    bumpMap: weaveMap(),
    bumpScale: spec.bumpScale,
  })
  return material
}

// ---------------------------------------------------------------- primitives

// Panel wrapped around the body. radius(y, theta) returns the body radius the
// cloth sits at; the cross-section keeps the form's oval depth.
function shell({
  from,
  to,
  radius,
  segments = 168,
  rows = 96,
  thetaStart = 0,
  thetaLength = TAU,
  curl = 0,
  repeatU = 4,
  repeatV = 3,
}) {
  const positions = []
  const uvs = []
  const indices = []
  const totalRows = rows + (curl > 0 ? 6 : 0)
  const yOf = (v, theta) => (typeof v === 'function' ? v(theta) : v)

  for (let i = 0; i <= totalRows; i += 1) {
    const t = Math.min(1, i / rows)
    const curlT = i > rows ? (i - rows) / 6 : 0
    for (let j = 0; j <= segments; j += 1) {
      const theta = thetaStart + (j / segments) * thetaLength
      const y0 = yOf(from, theta)
      const y1 = yOf(to, theta)
      const y = y0 + (y1 - y0) * t
      let r = radius(y, theta)
      if (curlT > 0) {
        r *= 1 - 0.02 * Math.sin(curlT * Math.PI)
        r -= 0.004 * curlT
      }
      const yy = i > rows ? y - curlT * 0.012 : y
      positions.push(r * Math.cos(theta), yy, r * FORM.depth * Math.sin(theta))
      uvs.push((theta / TAU) * repeatU, yy * repeatV)
    }
  }
  for (let i = 0; i < totalRows; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      const a = i * (segments + 1) + j
      const b = a + segments + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const fitted = (offset = 0.019) => (y, theta) => bodyRadiusAt(y, theta) + offset

// below the hips the body radius is the legs; a skirt falls from the hip width
const hipR = (theta) => bodyRadiusAt(FORM.hipY, theta)

function fall({ waistY, hemY, hemExtra, pleatAmp = 0, pleatCount = 12, offset = 0.014 }) {
  return (y, theta) => {
    const base = y >= FORM.hipY ? bodyRadiusAt(y, theta) : hipR(theta)
    const t = clamp((waistY - y) / (waistY - hemY), 0, 1)
    const flare = hemExtra * Math.pow(t, 1.3)
    const pleat = pleatAmp * Math.sin(theta * pleatCount + 0.4) * Math.pow(t, 0.85)
    return base + offset + flare + pleat
  }
}

function ring(y, radiusFn, tube, material, scaleZ = 1) {
  const r = radiusFn(y, FRONT)
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 128), material)
  mesh.rotation.x = Math.PI / 2
  mesh.position.y = y
  mesh.scale.z = FORM.depth * scaleZ
  return mesh
}

function strapTube(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return new THREE.Mesh(tubeAlong(curve, () => radius, { tubular: 40, radial: 14 }), material)
}

function sleeve(material, side, { offset = 0.018, taper = 0.006, end = 0.985, radial = 28 } = {}) {
  // the sleeve starts inside the torso and runs down the arm, so the shoulder
  // has no seam, no cap ball and no open end to see into
  const arm = armCurve(side)
  const points = [new THREE.Vector3(0.05 * side, 1.437, 0)]
  for (let i = 0; i <= 10; i += 1) points.push(arm.getPointAt(0.05 + (i / 10) * 0.95))
  const curve = new THREE.CatmullRomCurve3(points)
  const radius = (t) => {
    const shoulder = Math.min(1, t / 0.18)
    const ease = shoulder * shoulder * (3 - 2 * shoulder)
    const base = armRadiusAt(Math.min(1, Math.max(0, (t - 0.02) / 0.96))) + offset - taper * t
    return base * (0.94 + 0.06 * ease) + 0.012 * (1 - ease)
  }
  const mesh = new THREE.Mesh(tubeAlong(curve, radius, { tubular: 56, radial, t0: 0, t1: end, caps: true }), material)
  mesh.castShadow = true
  return mesh
}

function cuff(material, side, t, extra = 0.012) {
  const curve = armCurve(side)
  const p = curve.getPointAt(t)
  const tangent = curve.getTangentAt(t)
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(armRadiusAt(t) + extra, 0.008, 10, 40), material)
  mesh.position.copy(p)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent.clone().normalize())
  return mesh
}

// ------------------------------------------------------------------ garments

const BUILD = {
  // deep V-neck, fitted bodice, pleated flared midi skirt
  'flared-midi-dress': (mat) => {
    const waistY = FORM.waistY + 0.01
    const hemY = 0.42
    const vDip = (theta) => FORM.shoulderY - 0.005 - vEdge(0.28, 0.42)(theta) - scoop(0.085, 2)(theta)
    return [
      new THREE.Mesh(shell({ from: waistY - 0.03, to: vDip, radius: fitted(0.02) }), mat),
      new THREE.Mesh(
        shell({
          from: hemY,
          to: waistY + 0.005,
          radius: fall({ waistY, hemY, hemExtra: 0.2, pleatAmp: 0.009, pleatCount: 15 }),
          curl: 1,
        }),
        mat,
      ),
    ]
  },

  // high waistband and a long pleated flare
  'satin-flared-skirt': (mat) => {
    const bandY = FORM.waistY + 0.06
    const hemY = 0.44
    return [
      new THREE.Mesh(shell({ from: FORM.waistY - 0.02, to: bandY, radius: fitted(0.018) }), mat),
      new THREE.Mesh(
        shell({
          from: hemY,
          to: FORM.waistY + 0.01,
          radius: fall({ waistY: FORM.waistY, hemY, hemExtra: 0.19, pleatAmp: 0.008, pleatCount: 16, offset: 0.015 }),
          curl: 1,
        }),
        mat,
      ),
      ring(FORM.waistY - 0.015, fitted(0.02), 0.01, mat),
    ]
  },

  // oversized shirt: collar, placket with buttons, cuffed sleeves, hem
  'relaxed-button-shirt': (mat) => {
    const hemY = 0.88
    const topY = (theta) => FORM.shoulderY + 0.004 - vEdge(0.085, 0.46)(theta)
    const body = (y, theta) =>
      bodyRadiusAt(y, theta) + 0.036 + 0.004 * Math.sin(theta * 7 + 0.6) * Math.pow(clamp((hemY + 0.22 - y) / 0.22, 0, 1), 1.4)
    const parts = [
      new THREE.Mesh(shell({ from: hemY, to: topY, radius: body, curl: 1 }), mat),
      sleeve(mat, 1, { offset: 0.022, taper: 0.008 }),
      sleeve(mat, -1, { offset: 0.022, taper: 0.008 }),
      new THREE.Mesh(
        shell({
          from: 0.9,
          to: (theta) => FORM.shoulderY + 0.002 - vEdge(0.08, 0.46)(theta),
          radius: (y, theta) => body(y, theta) + 0.006,
          thetaStart: FRONT - 0.055,
          thetaLength: 0.11,
          segments: 8,
          rows: 40,
          repeatU: 0.4,
        }),
        mat,
      ),
      // collar: a band round the neck with the fall lying over the shoulders
      new THREE.Mesh(shell({ from: 1.482, to: 1.53, radius: () => 0.078 }), mat),
      new THREE.Mesh(
        shell({
          from: 1.53,
          to: 1.415,
          radius: (y) => 0.086 + (1.53 - y) * 0.28,
          thetaStart: FRONT + 0.16,
          thetaLength: TAU - 0.32,
          segments: 60,
          rows: 14,
          repeatU: 1.6,
        }),
        mat,
      ),
      ring(hemY + 0.006, (y, theta) => body(y, theta) + 0.004, 0.007, mat),
    ]
    for (let i = 0; i < 6; i += 1) {
      const y = 1.02 + i * 0.072
      const button = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 14, 10), mat)
      const r = body(y, FRONT) + 0.012
      button.position.set(0, y, r * FORM.depth)
      parts.push(button)
    }
    // cuffs
    for (const side of [1, -1]) {
      const curve = armCurve(side)
      const pts = []
      for (let i = 0; i <= 8; i += 1) pts.push(curve.getPointAt(0.9 + (i / 8) * 0.09))
      const cuffCurve = new THREE.CatmullRomCurve3(pts)
      parts.push(
        new THREE.Mesh(
          tubeAlong(cuffCurve, () => armRadiusAt(0.95) + 0.026, { tubular: 12, radial: 24 }),
          mat,
        ),
      )
    }
    return parts
  },

  // cropped zip jacket: crew neck, stand collar, front zip, set-in sleeves
  'zip-front-jacket': (mat) => {
    const hemY = 1.03
    const body = (y, theta) => bodyRadiusAt(y, theta) + 0.034
    return [
      new THREE.Mesh(
        shell({
          from: hemY,
          to: (theta) =>
            FORM.shoulderY + 0.006 - scoop(0.055, 2)(theta) - 0.012 * Math.pow(Math.max(0, Math.cos(theta - BACK)), 2),
          radius: body,
          curl: 1,
        }),
        mat,
      ),
      sleeve(mat, 1, { offset: 0.02, taper: 0.006 }),
      sleeve(mat, -1, { offset: 0.02, taper: 0.006 }),
      // stand collar
      new THREE.Mesh(shell({ from: 1.468, to: 1.528, radius: () => 0.082 }), mat),
      // zip line down the centre front
      new THREE.Mesh(
        shell({
          from: hemY + 0.004,
          to: FORM.shoulderY + 0.008,
          radius: (y, theta) => body(y, theta) + 0.006,
          thetaStart: FRONT - 0.022,
          thetaLength: 0.044,
          segments: 4,
          rows: 46,
          repeatU: 0.2,
        }),
        mat,
      ),
      ring(hemY + 0.006, (y, theta) => body(y, theta) + 0.004, 0.008, mat),
    ]
  },

  // bias-cut slip dress: a real cowl at the bust, straps that sit on the shoulder
  'slip-dress': (mat) => {
    const hemY = 0.4
    const topY = 1.335
    const parts = [
      new THREE.Mesh(
        shell({
          from: hemY,
          to: topY,
          radius: fall({ waistY: topY, hemY, hemExtra: 0.045, offset: 0.017 }),
          curl: 1,
        }),
        mat,
      ),
    ]
    // the cowl: three soft folds that hang and gather at the sides
    for (let k = 0; k < 3; k += 1) {
      const drop = 0.075 + k * 0.035
      parts.push(
        new THREE.Mesh(
          shell({
            from: (theta) =>
              topY + 0.005 - drop * (0.55 + 0.45 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 1.2)) +
              0.012 * Math.sin((theta - FRONT) * 5 + k * 1.1),
            to: (theta) => topY + 0.012 - 0.006 * k,
            radius: (y, theta) =>
              bodyRadiusAt(y, theta) + 0.014 + 0.006 * k + 0.01 * Math.pow(Math.max(0, Math.cos(theta - FRONT)), 2),
            thetaStart: FRONT - 1.05,
            thetaLength: 2.1,
            segments: 64,
            rows: 10,
            repeatU: 1.4,
          }),
          mat,
        ),
      )
    }
    // straps: flat ribbons over each shoulder
    for (const side of [1, -1]) {
      const front = bodyRadiusAt(1.33, FRONT) * FORM.depth + 0.012
      const back = bodyRadiusAt(1.33, BACK) * FORM.depth + 0.012
      const strap = strapTube(
        [
          [0.07 * side, 1.335, front],
          [0.086 * side, 1.4, 0.085],
          [0.098 * side, 1.452, 0.012],
          [0.09 * side, 1.4, -0.082],
          [0.076 * side, 1.33, -back],
        ],
        0.013,
        mat,
      )
      strap.scale.set(1.25, 1, 1)
      parts.push(strap)
    }
    return parts
  },

  // cropped satin V-neck top: deep V, wide straps, sleeveless
  'satin-v-neck-top': (mat) => {
    const hemY = 1.16
    return [
      new THREE.Mesh(
        shell({
          from: hemY,
          to: (theta) => FORM.shoulderY - 0.005 - vEdge(0.24, 0.4)(theta) - scoop(0.05, 2)(theta),
          radius: fitted(0.02),
          curl: 1,
        }),
        mat,
      ),
      ring(hemY + 0.004, fitted(0.022), 0.008, mat),
    ]
  },
}

export async function buildGarment(productId, colour) {
  const def = BUILD[productId] || BUILD['flared-midi-dress']
  const kind = productId === 'relaxed-button-shirt' ? 'cotton' : productId === 'zip-front-jacket' ? 'crepe' : 'satin'
  const texture = await loadFabric(colour.image, colour.swatch, PATCH[productId] || PATCH['flared-midi-dress'])
  const mat = fabricMaterial(texture, kind, colour.swatch)
  const group = new THREE.Group()
  def(mat).forEach((mesh) => {
    mesh.castShadow = true
    mesh.receiveShadow = false
    group.add(mesh)
  })
  group.userData.material = mat
  return group
}
