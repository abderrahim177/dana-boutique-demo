import { useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import { ZoomIn } from 'lucide-react'
import { products } from '../data/products.js'
import { money } from '../lib/format.js'
import { cn } from '../lib/cn.js'
import Wall from './Wall.jsx'
import ColourSwatches from './ColourSwatches.jsx'
import SizePicker from './SizePicker.jsx'
import FabricZoom from './FabricZoom.jsx'
import { flatImage, inkImage } from '../lib/flat.js'

// The fitting room: the piece on a headless full-body boutique mannequin, one
// image per colourway, each generated from that colourway's own product
// photograph. The images are cut out, so the page's green wall is the backdrop
// for every one of them and the colour switch never shifts the background. The
// fabric tile still magnifies the real garment photograph.
export default function TryOnPhoto({
  onAdd,
  activeId,
  colourIndex,
  size,
  onSelectProduct,
  onColourChange,
  onSizeChange,
  busy,
}) {
  const addRef = useRef(null)
  const pieceRef = useRef(null)
  const setPieceNode = (node) => {
    if (node) pieceRef.current = node
  }

  const product = useMemo(
    () => products.find((item) => item.id === activeId) || products[0],
    [activeId],
  )
  const colour = product.colours[Math.min(colourIndex, product.colours.length - 1)]

  return (
    <section className="relative overflow-hidden border-t border-cream-50/10">
      <Wall variant="collection" />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 pb-16 pt-14 md:px-10 md:pb-24 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold-300/80 md:text-[11px]">
              The fitting room
            </span>
            <h2 className="mt-3 flex items-baseline gap-3 text-[34px] font-semibold leading-none tracking-[-0.01em] md:text-[54px]">
              See it close
              <span className="font-arabic text-[22px] font-bold text-cream-50/80 md:text-[30px]">جربها</span>
            </h2>
          </div>
          <p className="max-w-[330px] text-[12px] leading-relaxed text-cream-50/60 md:text-[13px]">
            Each piece is shown on the mannequin in its own colourway, matched to the photograph of
            the real garment. Pick a colour, then move over the fabric tile to look at the cloth up
            close.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:mt-12 md:grid-cols-[minmax(0,1fr)_320px] md:gap-10">
          <div className="relative min-w-0 overflow-hidden rounded-[26px] border border-cream-50/12 bg-[radial-gradient(120%_90%_at_50%_0%,rgba(53,99,63,0.55)_0%,rgba(13,32,21,0.9)_62%,rgba(7,19,11,0.96)_100%)] shadow-[inset_0_1px_0_rgba(247,245,232,0.08)]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(226,204,144,0.5),transparent)]" />
            <div className="relative flex h-[62svh] min-h-[380px] w-full items-center justify-center md:h-[76vh]">
              {product.colours.map((item, index) => (
                <motion.img
                  key={item.id}
                  ref={index === colourIndex ? setPieceNode : undefined}
                  src={item.mannequin || item.image}
                  alt={`${product.name} in ${item.name}, shown on the mannequin`}
                  draggable={false}
                  initial={false}
                  animate={{ opacity: index === colourIndex ? 1 : 0 }}
                  transition={{ duration: 0.38, ease: 'easeInOut' }}
                  className="absolute inset-0 m-auto h-[88%] w-auto max-w-[92%] object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
                />
              ))}
            </div>

            <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-cream-50/15 bg-forest-950/45 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-cream-50/70 backdrop-blur-sm md:bottom-5 md:left-5">
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.6} />
              Mannequin preview
            </div>

            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute right-4 top-4 text-right md:right-6 md:top-6"
            >
              <p className="text-[12px] font-medium text-cream-50 md:text-[14px]">{product.name}</p>
              <p className="mt-0.5 text-[11px] tabular-nums text-cream-50/60 md:text-[12px]">{money(product.price)}</p>
            </motion.div>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.34em] text-cream-50/55 md:text-[11px]">
                The rail
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-cream-50/35">
                {products.length} pieces
              </span>
            </div>

            <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:max-h-[38vh] md:flex-col md:gap-2 md:overflow-y-auto md:px-0 md:pb-0">
              {products.map((item) => {
                const isActive = item.id === activeId
                const thumb = isActive ? colour : item.colours[0]
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item.id)}
                    className={cn(
                      'group flex shrink-0 items-center gap-3 rounded-2xl border p-2 pr-3 text-left transition-colors duration-300',
                      isActive
                        ? 'border-cream-50/45 bg-cream-50/10'
                        : 'border-cream-50/10 bg-forest-950/25 hover:border-cream-50/30',
                    )}
                  >
                    <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-forest-900/60 md:h-[68px] md:w-16">
                      <img
                        src={thumb.image}
                        alt=""
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain p-1"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-medium text-cream-50 md:text-[13px]">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-[11px] tabular-nums text-cream-50/55">
                        {money(item.price)}
                      </span>
                    </span>
                    <span
                      style={isActive ? { '--flat-image': `url("${flatImage('#f7f5e8')}")` } : undefined}
                      className={cn(
                        'ml-auto shrink-0 rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] transition-colors md:text-[10px]',
                        isActive
                          ? 'flat-surface border-cream-50 bg-cream-50 text-forest-900'
                          : 'border-cream-50/35 text-cream-50/80 group-hover:border-cream-50/70',
                      )}
                    >
                      <span
                        className={isActive ? 'ink-on-flat' : undefined}
                        style={isActive ? { '--ink-image': `url("${inkImage('On')}")` } : undefined}
                      >
                        {isActive ? 'On' : 'Shop'}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-1 rounded-2xl border border-cream-50/12 bg-forest-950/30 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] uppercase tracking-[0.3em] text-cream-50/50">Colour</span>
                <span className="text-[11px] text-cream-50/70">{colour.name}</span>
              </div>
              <ColourSwatches
                colours={product.colours}
                activeId={colour.id}
                onChange={onColourChange}
                className="mt-3 flex-row"
              />

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[10px] uppercase tracking-[0.3em] text-cream-50/50">Size</span>
                <SizePicker value={size} onChange={onSizeChange} />
              </div>

              <div className="mt-4 flex items-start gap-3">
                <FabricZoom
                  src={colour.image}
                  alt={`${product.name} in ${colour.name}, fabric detail`}
                  className="w-[86px] shrink-0"
                />
                <p className="text-[10px] leading-relaxed text-cream-50/45">
                  Move over the tile to read the cloth: weave, sheen and the true colour of this
                  colourway, taken from the garment photograph itself.
                </p>
              </div>

              <button
                ref={addRef}
                type="button"
                onClick={() => onAdd(product, colour, size, pieceRef.current, addRef.current)}
                disabled={busy}
                className="bag-button mt-4 h-[50px] w-full rounded-full text-[14px] font-medium text-cream-50 shadow-[0_20px_36px_-18px_rgba(0,0,0,0.95)] transition-transform duration-200 active:scale-[0.99] disabled:opacity-80"
              >
                {busy ? 'Adding…' : 'Add to bag'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
