import { AnimatePresence, motion } from 'framer-motion'
import { useCart } from '../store/CartContext.jsx'
import BagIcon from './BagIcon.jsx'

export default function Header() {
  const { count, open } = useCart()

  return (
    <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 pt-6 md:px-10 md:pt-8">
      <div className="flex items-baseline gap-2.5 md:gap-4">
        <span className="text-[19px] font-semibold leading-none tracking-[0.15em] text-cream-50 md:text-[24px]">
          DANA
        </span>
        <span className="font-arabic text-[17px] font-bold leading-none text-cream-50 md:text-[22px]">
          دانة
        </span>
      </div>

      <button
        type="button"
        onClick={open}
        className="flex items-center gap-2 text-[13px] font-medium text-cream-50 md:text-[15px]"
        aria-label="Open bag"
      >
        <BagIcon className="h-[18px] w-[18px] md:h-[20px] md:w-[20px]" />
        <span className="opacity-95">Bag</span>
        <span className="relative inline-flex h-[18px] min-w-[10px] justify-start overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={count}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="block tabular-nums"
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    </header>
  )
}
