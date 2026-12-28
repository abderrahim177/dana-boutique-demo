import { products } from '../data/products.js'
import Wall from './Wall.jsx'
import Rail from './Rail.jsx'
import Plant from './Plant.jsx'

function Row({ onSelect }) {
  return (
    <div className="flex shrink-0 items-start gap-[6vw] pr-[6vw] md:gap-[3.4vw] md:pr-[3.4vw]">
      {products.map((product) => (
        <button
          key={product.id}
          type="button"
          onClick={() => onSelect(product.id)}
          className="group relative shrink-0 transition-transform duration-500 ease-out hover:-translate-y-1.5"
        >
          <img
            src={product.colours[0].image}
            alt={product.name}
            draggable={false}
            className="h-[32svh] w-auto max-w-none object-contain drop-shadow-[0_28px_40px_rgba(0,0,0,0.55)] md:h-[36vh]"
          />
          <span className="pointer-events-none absolute -bottom-7 left-0 right-0 text-center text-[10px] uppercase tracking-[0.2em] text-cream-50/0 transition-colors duration-300 group-hover:text-cream-50/70 md:text-[11px]">
            {product.name}
          </span>
        </button>
      ))}
    </div>
  )
}

export default function Collection({ onSelect }) {
  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <Wall variant="collection" />
      <Rail className="top-[31%] md:top-[26%]" />

      <div className="absolute inset-x-0 top-[31%] z-10 overflow-hidden pb-14 md:top-[26%] md:pb-20">
        <div className="marquee flex w-max">
          <Row onSelect={onSelect} />
          <Row onSelect={onSelect} />
        </div>
      </div>

      {/* room floor + skirting board, as in the reference */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15]">
        <div className="relative h-[5.4svh] bg-[linear-gradient(180deg,#1b2c1f_0%,#16241a_58%,#101c14_100%)] md:h-[4.4vh]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,rgba(226,204,144,0.10),rgba(226,204,144,0.34),rgba(226,204,144,0.10))]" />
          <div className="absolute inset-x-0 top-[2px] h-[6px] bg-[linear-gradient(180deg,rgba(0,0,0,0.45),transparent)]" />
        </div>
        <div className="h-[2.6svh] bg-[linear-gradient(180deg,#6d5335_0%,#8a6a45_38%,#5d4529_100%)] md:h-[2.2vh]">
          <div className="h-full w-full bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.22)_0px,rgba(0,0,0,0.22)_1px,transparent_1px,transparent_140px)] opacity-70" />
        </div>
      </div>

      <Plant className="bottom-[7.4svh] -left-[15%] z-20 w-[54%] max-w-none md:bottom-[6%] md:-left-[2%] md:w-[18%]" />

      <h2 className="absolute bottom-[17%] right-5 z-10 text-[13vw] font-extrabold leading-none tracking-[-0.015em] text-cream-50 md:bottom-[14%] md:right-12 md:text-[8.5vw]">
        Collection
      </h2>
    </section>
  )
}
