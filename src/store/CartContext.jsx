import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const CartContext = createContext(null)

function lineKey(product, colour, size) {
  return `${product.id}::${colour.id}::${size}`
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  const add = useCallback((product, colour, size) => {
    const key = lineKey(product, colour, size)
    setItems((current) => {
      const existing = current.find((line) => line.key === key)
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, qty: line.qty + 1 } : line,
        )
      }
      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: colour.image,
          colourName: colour.name,
          size,
          qty: 1,
        },
      ]
    })
  }, [])

  const setQty = useCallback((key, qty) => {
    setItems((current) =>
      qty <= 0
        ? current.filter((line) => line.key !== key)
        : current.map((line) => (line.key === key ? { ...line, qty } : line)),
    )
  }, [])

  const inc = useCallback((key) => {
    setItems((current) =>
      current.map((line) => (line.key === key ? { ...line, qty: line.qty + 1 } : line)),
    )
  }, [])

  const dec = useCallback((key) => {
    setItems((current) =>
      current
        .map((line) => (line.key === key ? { ...line, qty: line.qty - 1 } : line))
        .filter((line) => line.qty > 0),
    )
  }, [])

  const remove = useCallback((key) => {
    setItems((current) => current.filter((line) => line.key !== key))
  }, [])

  const count = useMemo(() => items.reduce((total, line) => total + line.qty, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((total, line) => total + line.price * line.qty, 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      add,
      inc,
      dec,
      remove,
      setQty,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
    }),
    [items, count, subtotal, add, inc, dec, remove, setQty, isOpen],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
