import { useDragControls, AnimatePresence, motion } from 'framer-motion'
import ColourSwatches from './ColourSwatches.jsx'

export default function ProductStage({
  product,
  colourIndex,
  onColourChange,
  direction,
  onDragEnd,
  imageRef,
}) {
  const dragControls = useDragControls()

  return (
    <div className="absolute inset-x-0 top-[15%] z-10 pt-2 md:top-[17%] md:pt-3">
      <div className="relative flex justify-center">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={product.id}
            custom={direction}
            initial={{ x: direction > 0 ? '58%' : '-58%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? '-58%' : '58%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 110, damping: 19, mass: 0.9 }}
            drag="x"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={onDragEnd}
            className="relative flex cursor-grab touch-pan-y items-center gap-3 active:cursor-grabbing md:gap-0"
          >
            <div
              className="relative grid place-items-center"
              onPointerDown={(event) => dragControls.start(event)}
            >
              {product.colours.map((colour, index) => (
                <motion.img
                  key={colour.id}
                  ref={index === colourIndex ? imageRef : undefined}
                  src={colour.image}
                  alt={`${product.name} in ${colour.name}`}
                  draggable={false}
                  initial={false}
                  animate={{ opacity: index === colourIndex ? 1 : 0 }}
                  transition={{ duration: 0.42, ease: 'easeInOut' }}
                  className="col-start-1 row-start-1 h-[45svh] w-auto max-w-[74vw] object-contain drop-shadow-[0_36px_54px_rgba(0,0,0,0.55)] md:h-[52vh] md:max-w-none"
                />
              ))}
            </div>

            <ColourSwatches
              colours={product.colours}
              activeId={product.colours[colourIndex].id}
              onChange={onColourChange}
              className="shrink-0 md:absolute md:left-full md:top-1/2 md:ml-7 md:-translate-y-1/2"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
