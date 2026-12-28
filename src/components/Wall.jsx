export default function Wall({ variant = 'hero' }) {
  const gradient =
    variant === 'collection'
      ? 'radial-gradient(120% 78% at 64% 8%, #36593f 0%, #244a30 34%, #15331e 66%, #08170f 100%)'
      : 'radial-gradient(118% 76% at 74% 6%, #3d6247 0%, #275034 34%, #16351f 66%, #091810 100%)'

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: gradient }} />
      <div className="absolute -left-[22%] -top-[32%] h-[175%] w-[92%] rotate-[22deg] bg-[linear-gradient(90deg,transparent_0%,rgba(226,204,144,0.05)_46%,rgba(226,204,144,0.085)_52%,transparent_96%)] blur-[3px]" />
      <div className="noise absolute inset-0 opacity-[0.20] mix-blend-soft-light" />
      <div className="absolute inset-x-0 bottom-0 h-[32%] bg-[linear-gradient(180deg,transparent_0%,rgba(4,12,7,0.16)_46%,rgba(4,12,7,0.74)_100%)]" />
    </div>
  )
}
