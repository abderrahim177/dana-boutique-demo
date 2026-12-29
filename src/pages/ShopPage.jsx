import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { products } from '../data/products.js'
import { useCart } from '../store/CartContext.jsx'
import { money } from '../lib/format.js'
import Wall from '../components/Wall.jsx'
import Rail from '../components/Rail.jsx'
import Plant from '../components/Plant.jsx'
import Header from '../components/Header.jsx'
import GhostWord from '../components/GhostWord.jsx'
import ProductStage from '../components/ProductStage.jsx'
import SizePicker from '../components/SizePicker.jsx'
import AddToBag from '../components/AddToBag.jsx'
import BagBurst from '../components/BagBurst.jsx'
import Collection from '../components/Collection.jsx'
import TryOnPhoto from '../components/TryOnPhoto.jsx'
import CartDrawer from '../components/CartDrawer.jsx'
import DemoFooter from '../components/DemoFooter.jsx'

export default function ShopPage() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [colourIndex, setColourIndex] = useState(0)
  const [size, setSize] = useState('M')
  const [burst, setBurst] = useState(null)
  const [busy, setBusy] = useState(false)

  const imageRef = useRef(null)
  const setImageNode = useCallback((node) => {
    if (node) imageRef.current = node
  }, [])
  const timers = useRef([])
  const { add, count } = useCart()

  const product = products[index]
  const colour = product.colours[colourIndex]

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const go = useCallback((step) => {
    setDirection(step)
    setIndex((current) => (current + step + products.length) % products.length)
    setColourIndex(0)
    setSize('M')
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const handleDragEnd = (_event, info) => {
    if (info.offset.x < -70) go(1)
    else if (info.offset.x > 70) go(-1)
  }

  // One add path for the whole page: the hero's Add to bag and the fitting
  // room's both call this, so the flight, the timing and the landing cannot
  // drift apart. The flight starts from the piece the customer is looking at;
  // the rect is clipped to the viewport so a partly scrolled piece still flies
  // from where it can be seen, and the button is the fallback when the piece is
  // off screen entirely.
  const flyToBag = useCallback(
    (item, itemColour, itemSize, pieceElement, fallbackElement) => {
      if (busy) return
      const viewportRect = (element) => {
        if (!element) return null
        const r = element.getBoundingClientRect()
        const vw = window.innerWidth
        const vh = window.innerHeight
        const left = Math.max(r.left, 0)
        const top = Math.max(r.top, 0)
        const right = Math.min(r.right, vw)
        const bottom = Math.min(r.bottom, vh)
        if (right - left < 4 || bottom - top < 4) return null
        return { left, top, width: right - left, height: bottom - top }
      }
      const rect = viewportRect(pieceElement) || viewportRect(fallbackElement)
      if (!rect) return
      setBusy(true)
      setBurst({
        id: Date.now(),
        // whatever the customer was looking at is what flies: the mannequin in
        // the fitting room, the product photograph in the hero
        src: (pieceElement && pieceElement.currentSrc) || itemColour.image,
        rect,
        count: count + 1,
      })

      timers.current.push(setTimeout(() => add(item, itemColour, itemSize), 1000))
      timers.current.push(setTimeout(() => setBurst(null), 1900))
      timers.current.push(setTimeout(() => setBusy(false), 2050))
    },
    [add, busy, count],
  )

  const handleAdd = () => flyToBag(product, colour, size, imageRef.current, null)

  const selectProduct = (id, scroll = true) => {
    const next = products.findIndex((item) => item.id === id)
    if (next >= 0 && next !== index) {
      setDirection(next > index ? 1 : -1)
      setIndex(next)
      setColourIndex(0)
      setSize('M')
    }
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="relative">
      <section className="relative min-h-[100svh] overflow-hidden">
        <Wall />
        <Rail className="top-[15%] md:top-[17%]" />
        <Plant className="bottom-0 -left-[30%] z-[7] w-[36%] max-w-none md:-left-[2%] md:w-[17%]" />

        {/* floor shadow so the buy block reads over the wall and the plant */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[34svh] bg-[linear-gradient(180deg,transparent_0%,rgba(6,16,11,0.55)_46%,rgba(6,16,11,0.92)_100%)] md:h-[30vh]" />

        <Header />
        <GhostWord word={product.word} />

        <ProductStage
          product={product}
          colourIndex={colourIndex}
          onColourChange={setColourIndex}
          direction={direction}
          onDragEnd={handleDragEnd}
          imageRef={setImageNode}
        />

        <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-8 md:px-10 md:pb-10">
          <div className="mx-auto w-full max-w-[520px]">
            <div className="flex items-end justify-between gap-4">
              <motion.h1
                key={product.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="text-[18px] font-medium leading-tight md:text-[26px]"
              >
                {product.name}
              </motion.h1>
              <span className="shrink-0 text-[18px] font-semibold tabular-nums md:text-[26px]">
                {money(product.price)}
              </span>
            </div>

            <div className="mt-3 md:mt-4">
              <SizePicker value={size} onChange={setSize} />
            </div>

            <AddToBag onClick={handleAdd} busy={busy} className="mt-4 md:mt-5" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20 hidden items-center justify-between px-5 md:flex">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous product"
            className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-cream-50/20 bg-forest-950/20 text-cream-50/70 backdrop-blur-sm transition hover:border-cream-50/60 hover:text-cream-50"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next product"
            className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-cream-50/20 bg-forest-950/20 text-cream-50/70 backdrop-blur-sm transition hover:border-cream-50/60 hover:text-cream-50"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>
      </section>

      <TryOnPhoto
        onAdd={flyToBag}
        activeId={product.id}
        colourIndex={colourIndex}
        size={size}
        onSelectProduct={(id) => selectProduct(id, false)}
        onColourChange={setColourIndex}
        onSizeChange={setSize}
      />
      <Collection onSelect={selectProduct} />
      <DemoFooter />

      <CartDrawer />
      <BagBurst burst={burst} />
    </main>
  )
}
