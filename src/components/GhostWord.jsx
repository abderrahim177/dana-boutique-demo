import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

export default function GhostWord({ word }) {
  const wrapRef = useRef(null)
  const [size, setSize] = useState(0)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    const measure = () => {
      const width = el.clientWidth
      const byWidth = (width * 0.94) / (word.length * 0.68)
      setSize(Math.min(byWidth, window.innerHeight * 0.32))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [word])

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute inset-x-0 top-[27%] z-[6] flex justify-center md:top-[24%]"
    >
      <motion.span
        key={word}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="block whitespace-nowrap font-semibold uppercase leading-none text-cream-50/[0.135]"
        style={{ fontSize: size || 10, letterSpacing: '0.005em' }}
      >
        {word}
      </motion.span>
    </div>
  )
}
