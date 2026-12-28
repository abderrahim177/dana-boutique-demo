import { cn } from '../lib/cn.js'

export default function AddToBag({ onClick, busy, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        'bag-button h-[54px] w-full rounded-full text-[15px] font-medium text-cream-50 shadow-[0_20px_36px_-18px_rgba(0,0,0,0.95)] transition-all duration-200 active:scale-[0.992] disabled:opacity-80 md:h-[60px] md:text-[16px]',
        className,
      )}
    >
      {busy ? 'Adding…' : 'Add to bag'}
    </button>
  )
}
