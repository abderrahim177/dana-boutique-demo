import { AnimatePresence, motion } from 'framer-motion'
import { useMemo } from 'react'
import bagImage from '../assets/img/bag.webp'

// The bag image is 808 x 1200; its paper lip (the mouth) sits at 30.5% of the height.
const MOUTH = 0.305

function bagBox() {
  const vw = typeof window === 'undefined' ? 1200 : window.innerWidth
  const vh = typeof window === 'undefined' ? 800 : window.innerHeight
  const width = Math.min(vw * 0.52, 310)
  const height = width * (1200 / 808)
  const left = (vw - width) / 2
  const top = Math.max(60, vh * 0.5 - height * 0.46)
  return { width, height, left, top }
}

export default function BagBurst({ burst }) {
  const box = useMemo(() => (burst ? bagBox() : null), [burst])

  const flight = useMemo(() => {
    if (!burst || !box) return null
    const { rect } = burst
    const mouthX = box.left + box.width / 2
    const mouthY = box.top + box.height * MOUTH
    const scale = Math.min((box.width * 0.56) / rect.width, (box.height * 0.5) / rect.height)
    const dx = mouthX - (rect.left + rect.width / 2)
    const dy = mouthY - (rect.top + rect.height / 2)
    const sink = (rect.height * scale) / 2 + box.height * 0.045
    return { dx, dy, scale, sink }
  }, [burst, box])

  return (
    <AnimatePresence>
      {burst && box && flight && (
        <motion.div key={burst.id} className="pointer-events-none fixed inset-0 z-[60]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_52%,rgba(4,12,7,0.42)_0%,rgba(4,12,7,0.16)_60%,transparent_100%)]"
          />

          {/* the bag: back wall (tissue + handles), the garment flies between the two layers, front panel on top */}
          <div
            className="absolute"
            style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
          >
            <motion.div
              initial={{ y: 180, scale: 0.4, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 140, scale: 0.6, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 150, damping: 20, mass: 0.9 }}
              className="absolute inset-0"
            >
              <img
                src={bagImage}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.65)]"
              />
            </motion.div>
          </div>

          {/* the garment, whole, lifted off the hanger and carried down into the bag */}
          <img
            src={burst.src}
            alt=""
            draggable={false}
            className="bag-fly absolute object-contain drop-shadow-[0_24px_44px_rgba(0,0,0,0.5)]"
            style={{
              left: burst.rect.left,
              top: burst.rect.top,
              width: burst.rect.width,
              height: burst.rect.height,
              '--dx': `${flight.dx}px`,
              '--dy': `${flight.dy}px`,
              '--sink': `${flight.sink}px`,
              '--s': flight.scale,
            }}
          />

          {/* front panel of the bag, clipped at the lip so the garment disappears inside it */}
          <div
            className="absolute overflow-hidden"
            style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
          >
            <motion.div
              initial={{ y: 180, scale: 0.4, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 140, scale: 0.6, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 150, damping: 20, mass: 0.9 }}
              className="absolute inset-0"
            >
              <img
                src={bagImage}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain"
                style={{ clipPath: `inset(${MOUTH * 100}% 0 0 0)` }}
              />
            </motion.div>

            <div className="absolute inset-x-0 top-[36%] flex flex-col items-center">
              <span className="font-arabic text-[clamp(30px,9vw,62px)] font-bold leading-none text-cream-100">
                دانة
              </span>
              <span className="mt-[3%] text-[clamp(9px,2.4vw,14px)] font-medium tracking-[0.42em] text-cream-100/95">
                DANA
              </span>
            </div>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.02, type: 'spring', stiffness: 380, damping: 15 }}
              className="absolute -right-[2%] top-[34%] grid h-[clamp(38px,11vw,58px)] w-[clamp(38px,11vw,58px)] place-items-center rounded-full bg-cream-100 text-[clamp(18px,5vw,26px)] font-semibold text-wine-600"
            >
              {burst.count}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
