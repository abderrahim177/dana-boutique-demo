// Each swatch hex is sampled from its own product photo: the median colour of
// the garment's middle band (centre 60% of its width, middle 40% of its height),
// so the dot and the cloth read as the same colour on screen.
//
// Each colourway carries two images: the hanger photograph of the real garment
// (used in the hero and the rail) and the mannequin image generated from that
// same photograph, used only in the fitting room. The mannequin images are cut
// out, so the page's own green wall is the background for all of them and the
// colour switch never moves the wall.

import dressRosePhoto from '../assets/products/dress-rose.webp'
import dressRoseMannequin from '../assets/mannequins/dress-rose.webp'
import dressWinePhoto from '../assets/products/dress-wine.webp'
import dressWineMannequin from '../assets/mannequins/dress-wine.webp'
import dressChocolatePhoto from '../assets/products/dress-chocolate.webp'
import dressChocolateMannequin from '../assets/mannequins/dress-chocolate.webp'
import skirtCamelPhoto from '../assets/products/skirt-camel.webp'
import skirtCamelMannequin from '../assets/mannequins/skirt-camel.webp'
import skirtFuchsiaPhoto from '../assets/products/skirt-fuchsia.webp'
import skirtFuchsiaMannequin from '../assets/mannequins/skirt-fuchsia.webp'
import skirtRustPhoto from '../assets/products/skirt-rust.webp'
import skirtRustMannequin from '../assets/mannequins/skirt-rust.webp'
import shirtCreamPhoto from '../assets/products/shirt-cream.webp'
import shirtCreamMannequin from '../assets/mannequins/shirt-cream.webp'
import shirtSandPhoto from '../assets/products/shirt-sand.webp'
import shirtSandMannequin from '../assets/mannequins/shirt-sand.webp'
import shirtBlushPhoto from '../assets/products/shirt-blush.webp'
import shirtBlushMannequin from '../assets/mannequins/shirt-blush.webp'
import jacketTaupePhoto from '../assets/products/jacket-taupe.webp'
import jacketTaupeMannequin from '../assets/mannequins/jacket-taupe.webp'
import jacketRustPhoto from '../assets/products/jacket-rust.webp'
import jacketRustMannequin from '../assets/mannequins/jacket-rust.webp'
import jacketPlumPhoto from '../assets/products/jacket-plum.webp'
import jacketPlumMannequin from '../assets/mannequins/jacket-plum.webp'
import slipBlushPhoto from '../assets/products/slip-blush.webp'
import slipBlushMannequin from '../assets/mannequins/slip-blush.webp'
import slipCreamPhoto from '../assets/products/slip-cream.webp'
import slipCreamMannequin from '../assets/mannequins/slip-cream.webp'
import slipChocolatePhoto from '../assets/products/slip-chocolate.webp'
import slipChocolateMannequin from '../assets/mannequins/slip-chocolate.webp'
import topWinePhoto from '../assets/products/top-wine.webp'
import topWineMannequin from '../assets/mannequins/top-wine.webp'
import topMagentaPhoto from '../assets/products/top-magenta.webp'
import topMagentaMannequin from '../assets/mannequins/top-magenta.webp'
import topPlumPhoto from '../assets/products/top-plum.webp'
import topPlumMannequin from '../assets/mannequins/top-plum.webp'

export const SIZES = ['S', 'M', 'L', 'XL']

export const products = [
  {
    id: 'flared-midi-dress',
    name: 'Flared midi dress',
    word: 'DRESS',
    price: 58,
    colours: [
      { id: 'rose', name: 'Dusty rose', swatch: '#b47a78', image: dressRosePhoto, mannequin: dressRoseMannequin },
      { id: 'wine', name: 'Burgundy', swatch: '#530d16', image: dressWinePhoto, mannequin: dressWineMannequin },
      { id: 'chocolate', name: 'Chocolate', swatch: '#422b20', image: dressChocolatePhoto, mannequin: dressChocolateMannequin },
    ],
  },
  {
    id: 'satin-flared-skirt',
    name: 'Satin flared skirt',
    word: 'SKIRT',
    price: 39,
    colours: [
      { id: 'camel', name: 'Camel', swatch: '#a97b58', image: skirtCamelPhoto, mannequin: skirtCamelMannequin },
      { id: 'fuchsia', name: 'Fuchsia', swatch: '#a50b4c', image: skirtFuchsiaPhoto, mannequin: skirtFuchsiaMannequin },
      { id: 'rust', name: 'Rust', swatch: '#7b2516', image: skirtRustPhoto, mannequin: skirtRustMannequin },
    ],
  },
  {
    id: 'relaxed-button-shirt',
    name: 'Relaxed button shirt',
    word: 'SHIRT',
    price: 36,
    colours: [
      { id: 'cream', name: 'Cream', swatch: '#ece8e2', image: shirtCreamPhoto, mannequin: shirtCreamMannequin },
      { id: 'sand', name: 'Sand', swatch: '#cbb293', image: shirtSandPhoto, mannequin: shirtSandMannequin },
      { id: 'blush', name: 'Blush', swatch: '#efd1d1', image: shirtBlushPhoto, mannequin: shirtBlushMannequin },
    ],
  },
  {
    id: 'zip-front-jacket',
    name: 'Zip-front jacket',
    word: 'JACKET',
    price: 42,
    colours: [
      { id: 'taupe', name: 'Taupe', swatch: '#957d77', image: jacketTaupePhoto, mannequin: jacketTaupeMannequin },
      { id: 'rust', name: 'Rust', swatch: '#a74220', image: jacketRustPhoto, mannequin: jacketRustMannequin },
      { id: 'plum', name: 'Plum', swatch: '#462339', image: jacketPlumPhoto, mannequin: jacketPlumMannequin },
    ],
  },
  {
    id: 'slip-dress',
    name: 'Slip dress',
    word: 'DRESS',
    price: 45,
    colours: [
      { id: 'blush', name: 'Blush', swatch: '#e4c1c0', image: slipBlushPhoto, mannequin: slipBlushMannequin },
      { id: 'cream', name: 'Cream', swatch: '#eae1d0', image: slipCreamPhoto, mannequin: slipCreamMannequin },
      { id: 'chocolate', name: 'Chocolate', swatch: '#513225', image: slipChocolatePhoto, mannequin: slipChocolateMannequin },
    ],
  },
  {
    id: 'satin-v-neck-top',
    name: 'Satin V-neck top',
    word: 'TOP',
    price: 26,
    colours: [
      { id: 'wine', name: 'Wine', swatch: '#641726', image: topWinePhoto, mannequin: topWineMannequin },
      { id: 'magenta', name: 'Magenta', swatch: '#cc1b5f', image: topMagentaPhoto, mannequin: topMagentaMannequin },
      { id: 'plum', name: 'Plum', swatch: '#462237', image: topPlumPhoto, mannequin: topPlumMannequin },
    ],
  },
]
