import { cn } from '../lib/cn.js'

export default function Rail({ className }) {
  return (
    <div className={cn('pointer-events-none absolute inset-x-0 z-[5]', className)}>
      <div className="h-[5px] w-full bg-[linear-gradient(180deg,#f0dda6_0%,#c9a961_34%,#8a6d2c_68%,#e2cc90_100%)] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.7)] md:h-[6px]" />
      <div className="h-[2px] w-full bg-black/25 blur-[1px]" />
    </div>
  )
}
