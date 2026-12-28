import dressRose from '../assets/products/dress-rose.webp'
import dressWine from '../assets/products/dress-wine.webp'
import dressChocolate from '../assets/products/dress-chocolate.webp'
import skirtCamel from '../assets/products/skirt-camel.webp'
import skirtFuchsia from '../assets/products/skirt-fuchsia.webp'
import skirtRust from '../assets/products/skirt-rust.webp'
import shirtCream from '../assets/products/shirt-cream.webp'
import shirtSand from '../assets/products/shirt-sand.webp'
import shirtBlush from '../assets/products/shirt-blush.webp'
import jacketTaupe from '../assets/products/jacket-taupe.webp'
import jacketRust from '../assets/products/jacket-rust.webp'
import jacketPlum from '../assets/products/jacket-plum.webp'
import slipBlush from '../assets/products/slip-blush.webp'
import slipCream from '../assets/products/slip-cream.webp'
import slipChocolate from '../assets/products/slip-chocolate.webp'
import topWine from '../assets/products/top-wine.webp'
import topMagenta from '../assets/products/top-magenta.webp'
import topPlum from '../assets/products/top-plum.webp'

export const SIZES = ['S', 'M', 'L', 'XL']

export const products = [
  {
    id: 'flared-midi-dress',
    name: 'Flared midi dress',
    word: 'DRESS',
    price: 58,
    colours: [
      { id: 'rose', name: 'Dusty rose', swatch: '#c08a82', image: dressRose },
      { id: 'wine', name: 'Burgundy', swatch: '#6e1f2b', image: dressWine },
      { id: 'chocolate', name: 'Chocolate', swatch: '#5a3a2e', image: dressChocolate },
    ],
  },
  {
    id: 'satin-flared-skirt',
    name: 'Satin flared skirt',
    word: 'SKIRT',
    price: 39,
    colours: [
      { id: 'camel', name: 'Camel', swatch: '#c39a6b', image: skirtCamel },
      { id: 'fuchsia', name: 'Fuchsia', swatch: '#a81e63', image: skirtFuchsia },
      { id: 'rust', name: 'Rust', swatch: '#9b4931', image: skirtRust },
    ],
  },
  {
    id: 'relaxed-button-shirt',
    name: 'Relaxed button shirt',
    word: 'SHIRT',
    price: 36,
    colours: [
      { id: 'cream', name: 'Cream', swatch: '#ede6d6', image: shirtCream },
      { id: 'sand', name: 'Sand', swatch: '#c2a278', image: shirtSand },
      { id: 'blush', name: 'Blush', swatch: '#d9a6a0', image: shirtBlush },
    ],
  },
  {
    id: 'zip-front-jacket',
    name: 'Zip-front jacket',
    word: 'JACKET',
    price: 42,
    colours: [
      { id: 'taupe', name: 'Taupe', swatch: '#8a6e63', image: jacketTaupe },
      { id: 'rust', name: 'Rust', swatch: '#a54a2a', image: jacketRust },
      { id: 'plum', name: 'Plum', swatch: '#5e2e4a', image: jacketPlum },
    ],
  },
  {
    id: 'slip-dress',
    name: 'Slip dress',
    word: 'DRESS',
    price: 45,
    colours: [
      { id: 'blush', name: 'Blush', swatch: '#e3b7ae', image: slipBlush },
      { id: 'cream', name: 'Cream', swatch: '#efe7d6', image: slipCream },
      { id: 'chocolate', name: 'Chocolate', swatch: '#4a3226', image: slipChocolate },
    ],
  },
  {
    id: 'satin-v-neck-top',
    name: 'Satin V-neck top',
    word: 'TOP',
    price: 26,
    colours: [
      { id: 'wine', name: 'Wine', swatch: '#7a1f30', image: topWine },
      { id: 'magenta', name: 'Magenta', swatch: '#a81e63', image: topMagenta },
      { id: 'plum', name: 'Plum', swatch: '#4a1b33', image: topPlum },
    ],
  },
]
