import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCart } from '../store/CartContext.jsx'
import { money } from '../lib/format.js'
import CartLine from './CartLine.jsx'

export default function CartDrawer() {
  const { items, count, subtotal, isOpen, close, inc, dec, remove } = useCart()
  const [note, setNote] = useState(false)

  // while the bag is open the page behind it must not move at all
  useEffect(() => {
    if (!isOpen) return undefined
    const { body, documentElement } = document
    const scrollY = window.scrollY
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      htmlOverflow: documentElement.style.overflow,
    }
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overflow = 'hidden'
    documentElement.style.overflow = 'hidden'
    return () => {
      body.style.position = previous.position
      body.style.top = previous.top
      body.style.left = previous.left
      body.style.right = previous.right
      body.style.width = previous.width
      body.style.overflow = previous.overflow
      documentElement.style.overflow = previous.htmlOverflow
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' })
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="scrim"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] bg-forest-950"
          />

          <motion.aside
            key="panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden overscroll-contain bg-cream-50 text-forest-900 shadow-[-20px_0_60px_rgba(0,0,0,0.35)]"
          >
            <div className="flex items-center justify-between border-b border-forest-900/10 px-5 py-5">
              <div>
                <h2 className="text-[16px] font-semibold">Your bag</h2>
                <p className="mt-0.5 text-[12px] text-forest-900/50">
                  {count === 0 ? 'Empty' : `${count} ${count === 1 ? 'item' : 'items'}`}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center rounded-full border border-forest-900/15 text-forest-900/70 transition hover:bg-forest-900/5"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 pb-16 text-center">
                  <p className="text-[14px] text-forest-900/60">Your bag is empty.</p>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full bg-forest-800 px-6 py-3 text-[13px] font-medium text-cream-50"
                  >
                    Continue shopping
                  </button>
                </div>
              ) : (
                items.map((line) => (
                  <CartLine
                    key={line.key}
                    line={line}
                    onInc={() => inc(line.key)}
                    onDec={() => dec(line.key)}
                    onRemove={() => remove(line.key)}
                  />
                ))
              )}
            </div>

            <div className="border-t border-forest-900/10 px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] text-forest-900/60">Subtotal</span>
                <span className="text-[18px] font-semibold tabular-nums">{money(subtotal)}</span>
              </div>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => setNote(true)}
                className="bag-button mt-4 h-[54px] w-full rounded-full text-[15px] font-medium text-cream-50 transition disabled:opacity-40"
              >
                Checkout
              </button>

              <p className="mt-3 text-center text-[11px] text-forest-900/45">
                {note
                  ? 'This is a demo store — checkout is not connected.'
                  : 'Demo store — no payment is taken.'}
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
