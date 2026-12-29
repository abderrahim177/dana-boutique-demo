import { SIZES } from '../data/products.js'
import { cn } from '../lib/cn.js'
import { flatImage, inkImage } from '../lib/flat.js'

export default function SizePicker({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 md:gap-2.5">
      {SIZES.map((size) => {
        const isActive = size === value
        return (
          <button
            key={size}
            type="button"
            onClick={() => onChange(size)}
            aria-pressed={isActive}
            style={isActive ? { '--flat-image': `url("${flatImage('#f7f5e8')}")` } : undefined}
            className={cn(
              'grid place-items-center rounded-full border text-[11px] transition-all duration-200 md:text-[13px]',
              isActive
                ? 'flat-surface h-[40px] w-[40px] border-cream-50 bg-cream-50 font-medium text-forest-900 md:h-[48px] md:w-[48px]'
                : 'h-[36px] w-[36px] border-cream-50/40 text-cream-50/85 hover:border-cream-50/80 md:h-[44px] md:w-[44px]',
            )}
          >
            <span
              className={isActive ? 'ink-on-flat' : undefined}
              style={isActive ? { '--ink-image': `url("${inkImage(size)}")` } : undefined}
            >
              {size}
            </span>
          </button>
        )
      })}
    </div>
  )
}
