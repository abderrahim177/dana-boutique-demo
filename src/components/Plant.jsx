import plant from '../assets/img/plant.webp'
import { cn } from '../lib/cn.js'

export default function Plant({ className }) {
  return (
    <img
      src={plant}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('pointer-events-none absolute select-none', className)}
    />
  )
}
