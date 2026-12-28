import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildMannequin, studioEnvironment } from '../lib/mannequin.js'
import { buildGarment } from '../lib/garments.js'

const SIZE_SCALE = { S: 0.965, M: 1, L: 1.028, XL: 1.052 }

export default function Mannequin3D({ productId, colour, size, onRotateState }) {
  const hostRef = useRef(null)
  const stateRef = useRef(null)

  // scene setup, once
  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearAlpha(0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.92
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'none'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 1.05, 4.15)

    const envTexture = studioEnvironment(renderer)
    scene.environment = envTexture
    scene.environmentIntensity = 0.55

    const hemi = new THREE.HemisphereLight('#dfe8d8', '#0b1a11', 0.38)
    scene.add(hemi)

    const key = new THREE.DirectionalLight('#fff1d8', 1.6)
    key.position.set(2.2, 3.6, 2.4)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.camera.near = 0.5
    key.shadow.camera.far = 12
    key.shadow.camera.left = -2
    key.shadow.camera.right = 2
    key.shadow.camera.top = 3
    key.shadow.camera.bottom = -1
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.03
    key.shadow.radius = 3
    scene.add(key)

    const fill = new THREE.DirectionalLight('#cfe0ff', 0.55)
    fill.position.set(-3, 1.7, 1.8)
    scene.add(fill)

    const rim = new THREE.DirectionalLight('#ffd9a0', 2.3)
    rim.position.set(-1.6, 2.4, -3.2)
    scene.add(rim)

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 64),
      new THREE.ShadowMaterial({ color: '#04120a', opacity: 0.42 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = 0.001
    ground.receiveShadow = true
    scene.add(ground)

    const mannequin = buildMannequin()
    scene.add(mannequin)

    const wear = new THREE.Group()
    scene.add(wear)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0.92, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.enablePan = false
    controls.minDistance = 2.4
    controls.maxDistance = 6
    controls.minPolarAngle = 0.32
    controls.maxPolarAngle = 1.62
    controls.rotateSpeed = 0.85
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.9
    controls.update()

    let resumeTimer = 0
    const pauseSpin = () => {
      controls.autoRotate = false
      window.clearTimeout(resumeTimer)
      resumeTimer = window.setTimeout(() => {
        controls.autoRotate = true
      }, 2600)
    }
    renderer.domElement.addEventListener('pointerdown', pauseSpin)
    renderer.domElement.addEventListener('wheel', pauseSpin, { passive: true })

    const resize = () => {
      const { clientWidth, clientHeight } = host
      if (!clientWidth || !clientHeight) return
      renderer.setSize(clientWidth, clientHeight, true)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)

    let frame = 0
    let visible = false
    const clock = new THREE.Clock()
    const render = () => {
      const delta = Math.min(clock.getDelta(), 0.05)
      const s = stateRef.current
      if (s && s.anim) {
        s.anim.t += delta / s.anim.duration
        const t = Math.min(1, s.anim.t)
        const eased = 1 - Math.pow(1 - t, 3)
        s.group.position.y = THREE.MathUtils.lerp(s.anim.fromY, 0, eased)
        const sc = THREE.MathUtils.lerp(s.anim.fromScale, 1, eased)
        s.group.scale.set(sc, sc, sc)
        s.group.rotation.z = THREE.MathUtils.lerp(s.anim.fromTilt, 0, eased)
        s.materials.forEach((m) => {
          m.opacity = eased
        })
        if (t >= 1) {
          s.anim = null
          s.materials.forEach((m) => {
            m.opacity = 1
            m.transparent = false
            m.depthWrite = true
            m.needsUpdate = true
          })
        }
      }
      controls.update()
      renderer.render(scene, camera)
      if (visible && !document.hidden) frame = requestAnimationFrame(render)
    }

    const start = () => {
      if (frame) return
      clock.getDelta()
      render()
    }
    const visibility = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) start()
        else {
          cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { rootMargin: '120px' },
    )
    visibility.observe(host)
    const onVisibility = () => {
      if (!document.hidden && visible) start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    render()

    stateRef.current = { scene, wear, anim: null, group: null, materials: [] }

    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      observer.disconnect()
      window.clearTimeout(resumeTimer)
      renderer.domElement.removeEventListener('pointerdown', pauseSpin)
      renderer.domElement.removeEventListener('wheel', pauseSpin)
      controls.dispose()
      envTexture.dispose()
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          const list = Array.isArray(obj.material) ? obj.material : [obj.material]
          list.forEach((m) => m.dispose())
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
    }
  }, [])

  // swap the garment when the selection changes
  useEffect(() => {
    const state = stateRef.current
    if (!state || !productId || !colour) return
    const { wear } = state

    const next = buildGarment(productId, colour.swatch)
    const scale = SIZE_SCALE[size] || 1
    next.scale.setScalar(scale)

    const materials = []
    next.traverse((obj) => {
      if (obj.material) materials.push(obj.material)
    })
    materials.forEach((m) => {
      m.opacity = 0
      m.transparent = true
      m.depthWrite = true
      m.needsUpdate = true
    })

    if (state.group) {
      wear.remove(state.group)
      state.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) obj.material.dispose()
      })
    }

    wear.add(next)
    state.group = next
    state.materials = materials
    state.anim = { t: 0, duration: 0.62, fromY: 0.16, fromScale: scale * 0.94, fromTilt: 0.05 }

    if (onRotateState) onRotateState(true)
  }, [productId, colour, size, onRotateState])

  return <div ref={hostRef} className="h-full w-full touch-none" aria-label="3D mannequin" />
}
