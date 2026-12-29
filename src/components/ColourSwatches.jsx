import { cn } from '../lib/cn.js'
import { flatImage } from '../lib/flat.js'

export default function ColourSwatches({ colours, activeId, onChange, className }) {
  return (
    <div className={cn('flex flex-col items-center gap-2.5 md:gap-3.5', className)}>
      {colours.map((colour, index) => {
        const isActive = colour.id === activeId
        return (
          <button
            key={colour.id}
            type="button"
            onClick={() => onChange(index)}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={colour.name}
            aria-pressed={isActive}
            data-swatch={colour.swatch}
            title={colour.name}
            className="group relative grid place-items-center rounded-full p-0"
          >
            <span
              className={cn(
                'flat-surface block rounded-full ring-1 ring-cream-50/60 transition-all duration-300 ease-out',
                isActive
                  ? 'h-[46px] w-[46px] ring-2 md:h-[56px] md:w-[56px]'
                  : 'h-[34px] w-[34px] group-hover:scale-110 md:h-[40px] md:w-[40px]',
              )}
              data-dot={colour.id}
              style={{
                backgroundColor: colour.swatch,
                '--flat': colour.swatch,
                '--flat-image': `url("${flatImage(colour.swatch)}")`,
              }}
            />
            <span
              className={cn(
                'pointer-events-none absolute rounded-full border border-cream-50/85 transition-all duration-300',
                isActive ? '-inset-[5px] opacity-100 md:-inset-[6px]' : '-inset-[5px] opacity-0',
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
