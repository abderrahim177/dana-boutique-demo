import { cn } from '../lib/cn.js'

export default function Wall({ variant = 'hero' }) {
  const gradient =
    variant === 'collection'
      ? 'radial-gradient(120% 78% at 64% 8%, #3c6045 0%, #2a5136 34%, #1b3a24 66%, #14301d 100%)'
      : 'radial-gradient(118% 76% at 74% 6%, #3d6247 0%, #275034 34%, #16351f 66%, #091810 100%)'

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: gradient }} />
      <div className="absolute -left-[22%] -top-[32%] h-[175%] w-[92%] rotate-[22deg] bg-[linear-gradient(90deg,transparent_0%,rgba(226,204,144,0.05)_46%,rgba(226,204,144,0.085)_52%,transparent_96%)] blur-[3px]" />
      <div className="noise absolute inset-0 opacity-[0.20] mix-blend-soft-light" />
      <div
        className={cn(
          'absolute inset-x-0 bottom-0',
          variant === 'collection'
            ? 'h-[22%] bg-[linear-gradient(180deg,transparent_0%,rgba(6,18,11,0.08)_46%,rgba(6,18,11,0.34)_100%)]'
            : 'h-[32%] bg-[linear-gradient(180deg,transparent_0%,rgba(4,12,7,0.16)_46%,rgba(4,12,7,0.74)_100%)]',
        )}
      />
    </div>
  )
}
