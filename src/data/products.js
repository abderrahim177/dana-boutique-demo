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

// Each swatch hex is sampled from its own product photo: the median colour of
// the garment's middle band (centre 60% of its width, middle 40% of its height),
// so the dot and the cloth read as the same colour on screen.
export const SIZES = ['S', 'M', 'L', 'XL']

export const products = [
  {
    id: 'flared-midi-dress',
    name: 'Flared midi dress',
    word: 'DRESS',
    price: 58,
    colours: [
      { id: 'rose', name: 'Dusty rose', swatch: '#b47a78', image: dressRose },
      { id: 'wine', name: 'Burgundy', swatch: '#530d16', image: dressWine },
      { id: 'chocolate', name: 'Chocolate', swatch: '#422b20', image: dressChocolate },
    ],
  },
  {
    id: 'satin-flared-skirt',
    name: 'Satin flared skirt',
    word: 'SKIRT',
    price: 39,
    colours: [
      { id: 'camel', name: 'Camel', swatch: '#a97b58', image: skirtCamel },
      { id: 'fuchsia', name: 'Fuchsia', swatch: '#a50b4c', image: skirtFuchsia },
      { id: 'rust', name: 'Rust', swatch: '#7b2516', image: skirtRust },
    ],
  },
  {
    id: 'relaxed-button-shirt',
    name: 'Relaxed button shirt',
    word: 'SHIRT',
    price: 36,
    colours: [
      { id: 'cream', name: 'Cream', swatch: '#ece8e2', image: shirtCream },
      { id: 'sand', name: 'Sand', swatch: '#cbb293', image: shirtSand },
      { id: 'blush', name: 'Blush', swatch: '#efd1d1', image: shirtBlush },
    ],
  },
  {
    id: 'zip-front-jacket',
    name: 'Zip-front jacket',
    word: 'JACKET',
    price: 42,
    colours: [
      { id: 'taupe', name: 'Taupe', swatch: '#957d77', image: jacketTaupe },
      { id: 'rust', name: 'Rust', swatch: '#a74220', image: jacketRust },
      { id: 'plum', name: 'Plum', swatch: '#462339', image: jacketPlum },
    ],
  },
  {
    id: 'slip-dress',
    name: 'Slip dress',
    word: 'DRESS',
    price: 45,
    colours: [
      { id: 'blush', name: 'Blush', swatch: '#e4c1c0', image: slipBlush },
      { id: 'cream', name: 'Cream', swatch: '#eae1d0', image: slipCream },
      { id: 'chocolate', name: 'Chocolate', swatch: '#513225', image: slipChocolate },
    ],
  },
  {
    id: 'satin-v-neck-top',
    name: 'Satin V-neck top',
    word: 'TOP',
    price: 26,
    colours: [
      { id: 'wine', name: 'Wine', swatch: '#641726', image: topWine },
      { id: 'magenta', name: 'Magenta', swatch: '#cc1b5f', image: topMagenta },
      { id: 'plum', name: 'Plum', swatch: '#462237', image: topPlum },
    ],
  },
]
