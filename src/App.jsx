import { CartProvider } from './store/CartContext.jsx'
import ShopPage from './pages/ShopPage.jsx'

export default function App() {
  return (
    <CartProvider>
      <ShopPage />
    </CartProvider>
  )
}
