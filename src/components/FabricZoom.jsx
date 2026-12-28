import { useCallback, useRef, useState } from 'react'
import { cn } from '../lib/cn.js'

// A magnifier over the real product photo. It shows nothing that is not in the
// photograph: the same image, scaled up, centred where the pointer is.
export default function FabricZoom({ src, alt, className, zoom = 3.4 }) {
  const frameRef = useRef(null)
  const [point, setPoint] = useState({ x: 50, y: 52 })

  const track = useCallback((event) => {
    const node = frameRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setPoint({ x: Math.min(96, Math.max(4, x)), y: Math.min(96, Math.max(4, y)) })
  }, [])

  return (
    <div className={cn('relative', className)}>
      <div
        ref={frameRef}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => setPoint({ x: 50, y: 52 })}
        className="relative aspect-square overflow-hidden rounded-2xl border border-cream-50/12 bg-forest-900/50"
      >
        <div
          className="absolute inset-0 bg-no-repeat transition-[background-position] duration-75"
          style={{
            backgroundImage: `url(${src})`,
            backgroundSize: `${zoom * 100}%`,
            backgroundPosition: `${point.x}% ${point.y}%`,
          }}
          role="img"
          aria-label={alt}
        />
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-full border border-cream-50/20 bg-forest-950/60 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-cream-50/70">
          Fabric
        </span>
      </div>
    </div>
  )
}
