import { Minus, Plus, X } from 'lucide-react'
import { money } from '../lib/format.js'

export default function CartLine({ line, onInc, onDec, onRemove }) {
  return (
    <div className="flex gap-3 border-b border-forest-900/10 py-4">
      <div className="grid h-[78px] w-[68px] shrink-0 place-items-center rounded-xl bg-forest-800/[0.06]">
        <img src={line.image} alt="" className="h-[66px] w-auto object-contain" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[14px] font-medium leading-snug text-forest-900">{line.name}</p>
          <p className="shrink-0 text-[14px] font-medium tabular-nums text-forest-900">
            {money(line.price * line.qty)}
          </p>
        </div>

        <p className="mt-1 text-[12px] text-forest-900/55">
          {line.colourName} · Size {line.size}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1 rounded-full border border-forest-900/15 px-1 py-1">
            <button
              type="button"
              onClick={onDec}
              aria-label={`Decrease quantity of ${line.name}`}
              className="grid h-6 w-6 place-items-center rounded-full text-forest-900/70 transition hover:bg-forest-900/5"
            >
              <Minus className="h-3 w-3" strokeWidth={2.2} />
            </button>
            <span className="w-6 text-center text-[13px] tabular-nums text-forest-900">{line.qty}</span>
            <button
              type="button"
              onClick={onInc}
              aria-label={`Increase quantity of ${line.name}`}
              className="grid h-6 w-6 place-items-center rounded-full text-forest-900/70 transition hover:bg-forest-900/5"
            >
              <Plus className="h-3 w-3" strokeWidth={2.2} />
            </button>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 text-[11px] text-forest-900/45 transition hover:text-forest-900/80"
          >
            <X className="h-3 w-3" strokeWidth={2} />
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}
