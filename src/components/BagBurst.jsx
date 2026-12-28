import { AnimatePresence, motion } from 'framer-motion'
import bagImage from '../assets/img/bag.webp'

export default function BagBurst({ burst }) {
  return (
    <AnimatePresence>
      {burst && (
        <motion.div key={burst.id} className="pointer-events-none fixed inset-0 z-[60]">
          <motion.img
            src={burst.src}
            alt=""
            className="fixed object-contain drop-shadow-[0_24px_44px_rgba(0,0,0,0.55)]"
            style={{
              left: burst.rect.left,
              top: burst.rect.top,
              width: burst.rect.width,
              height: burst.rect.height,
            }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: burst.dx, y: burst.dy, scale: 0.14, opacity: [1, 1, 0] }}
            transition={{ duration: 0.62, ease: [0.5, 0, 0.75, 0] }}
          />

          <div className="fixed inset-0 grid place-items-center pb-[6vh]">
            <motion.div
              initial={{ scale: 0.34, y: 200, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.55, y: 150, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 165, damping: 21, mass: 0.9 }}
              className="relative w-[52vw] max-w-[310px]"
            >
              <img
                src={bagImage}
                alt=""
                className="w-full drop-shadow-[0_40px_60px_rgba(0,0,0,0.65)]"
              />

              <div className="absolute inset-x-0 top-[36%] flex flex-col items-center">
                <span className="font-arabic text-[clamp(30px,9vw,62px)] font-bold leading-none text-cream-100">
                  دانة
                </span>
                <span className="mt-[4%] text-[clamp(9px,2.4vw,14px)] font-medium tracking-[0.42em] text-cream-100/95">
                  DANA
                </span>
              </div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.42, type: 'spring', stiffness: 380, damping: 15 }}
                className="absolute -right-[2%] top-[34%] grid h-[clamp(38px,11vw,58px)] w-[clamp(38px,11vw,58px)] place-items-center rounded-full bg-cream-100 text-[clamp(18px,5vw,26px)] font-semibold text-wine-600"
              >
                {burst.count}
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
